import { Song } from '../types/music';

export interface AndroidMediaCallbacks {
  onPlay?: () => void;
  onPause?: () => void;
  onTogglePlayPause?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onToggleMute?: () => void;
  onSeek?: (positionSeconds: number) => void;
  onAudioFocusLoss?: () => void;
  onAudioFocusDuck?: () => void;
  onAudioFocusGain?: () => void;
  onHeadphonesDisconnected?: () => void;
}

declare global {
  interface Window {
    AndroidMediaBridge?: {
      notifyPlaybackState?: (
        isPlaying: boolean,
        currentTime: number,
        duration: number,
        title: string,
        artist: string,
        album: string,
        artworkUrl: string,
        songId: string,
        isYouTube: boolean
      ) => void;
      updatePlaybackState?: (isPlaying: boolean, currentTime: number, duration: number) => void;
      requestAudioFocus?: () => boolean;
      abandonAudioFocus?: () => void;
      stopService?: () => void;
    };
    AndroidPlaybackService?: any;
    onAndroidMediaAction?: (action: string, param?: any) => void;
  }
}

class AndroidMediaBridgeService {
  private callbacks: AndroidMediaCallbacks = {};
  private isNativeBridgeAvailable: boolean = false;
  private lastDuckedVolume: number | null = null;

  constructor() {
    this.checkBridgeAvailability();
    this.registerGlobalListener();
  }

  private checkBridgeAvailability() {
    if (typeof window !== 'undefined') {
      this.isNativeBridgeAvailable = Boolean(
        window.AndroidMediaBridge || window.AndroidPlaybackService
      );
    }
  }

  private registerGlobalListener() {
    if (typeof window === 'undefined') return;

    // Listen for events sent from native Android Java/Kotlin Foreground Service
    window.onAndroidMediaAction = (action: string, param?: any) => {
      switch (action) {
        case 'play':
          this.callbacks.onPlay?.();
          break;
        case 'pause':
          this.callbacks.onPause?.();
          break;
        case 'toggle':
        case 'playPause':
          this.callbacks.onTogglePlayPause?.();
          break;
        case 'next':
          this.callbacks.onNext?.();
          break;
        case 'prev':
        case 'previous':
          this.callbacks.onPrev?.();
          break;
        case 'toggleMute':
        case 'mute':
          this.callbacks.onToggleMute?.();
          break;
        case 'seek':
          if (typeof param === 'number') {
            this.callbacks.onSeek?.(param);
          }
          break;
        case 'audioFocusLoss':
        case 'focusLoss':
          this.callbacks.onAudioFocusLoss?.();
          break;
        case 'audioFocusDuck':
        case 'focusDuck':
          this.callbacks.onAudioFocusDuck?.();
          break;
        case 'audioFocusGain':
        case 'focusGain':
          this.callbacks.onAudioFocusGain?.();
          break;
        case 'becomingNoisy':
        case 'noisy':
        case 'headsetUnplugged':
        case 'bluetoothDisconnected':
          this.callbacks.onHeadphonesDisconnected?.();
          break;
        default:
          break;
      }
    };
  }

  public setCallbacks(callbacks: AndroidMediaCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  public isAvailable(): boolean {
    this.checkBridgeAvailability();
    return this.isNativeBridgeAvailable;
  }

  /**
   * Syncs the current track metadata and state to Android Native MediaSession & Foreground Notification
   */
  public updateMetadata(song: Song | null, isPlaying: boolean, currentTime: number, duration: number) {
    if (typeof window === 'undefined' || !song) return;

    const isYouTube = song.source === 'youtube';
    const artworkUrl = song.artwork || '';
    const albumName = song.album || (isYouTube ? 'YouTube Stream' : 'NEXA MUSIC');
    const artistName = song.artist || 'NEXA Artist';
    const titleName = song.title || 'Untitled Track';

    // 1. Send to Native Android WebView JavascriptInterface if running in Android APK wrapper
    if (window.AndroidMediaBridge?.notifyPlaybackState) {
      try {
        window.AndroidMediaBridge.notifyPlaybackState(
          isPlaying,
          currentTime,
          duration,
          titleName,
          artistName,
          albumName,
          artworkUrl,
          song.id,
          isYouTube
        );
      } catch (err) {
        console.warn('[NEXA Android Bridge] Failed to notify native bridge:', err);
      }
    }
  }

  /**
   * Fast position / state update without re-sending full metadata
   */
  public updatePlaybackState(isPlaying: boolean, currentTime: number, duration: number) {
    if (typeof window === 'undefined') return;

    if (window.AndroidMediaBridge?.updatePlaybackState) {
      try {
        window.AndroidMediaBridge.updatePlaybackState(isPlaying, currentTime, duration);
      } catch (err) {
        // Ignore transient IPC errors
      }
    }
  }

  public requestAudioFocus(): boolean {
    if (typeof window === 'undefined') return true;
    if (window.AndroidMediaBridge?.requestAudioFocus) {
      try {
        return window.AndroidMediaBridge.requestAudioFocus();
      } catch {
        return true;
      }
    }
    return true;
  }

  public abandonAudioFocus() {
    if (typeof window === 'undefined') return;
    if (window.AndroidMediaBridge?.abandonAudioFocus) {
      try {
        window.AndroidMediaBridge.abandonAudioFocus();
      } catch {
        // Ignore
      }
    }
  }

  public stopForegroundService() {
    if (typeof window === 'undefined') return;
    if (window.AndroidMediaBridge?.stopService) {
      try {
        window.AndroidMediaBridge.stopService();
      } catch {
        // Ignore
      }
    }
  }
}

export const androidMediaBridge = new AndroidMediaBridgeService();
