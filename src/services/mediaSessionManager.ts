import { Song } from '../types/music';
import { androidMediaBridge } from './androidMediaBridge';

export interface MediaSessionCallbacks {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onSeekRelative: (delta: number) => void;
}

class MediaSessionManager {
  private callbacks: MediaSessionCallbacks | null = null;
  private currentSong: Song | null = null;
  private isPlaying: boolean = false;
  private currentTime: number = 0;
  private duration: number = 0;
  private wakeLockSentinel: any = null;

  constructor() {
    this.initMediaSessionHandlers();
    this.initVisibilityAndDeviceListeners();
  }

  public setCallbacks(callbacks: MediaSessionCallbacks) {
    this.callbacks = callbacks;
    this.initMediaSessionHandlers();
  }

  private initMediaSessionHandlers() {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.setActionHandler('play', () => {
        this.callbacks?.onPlay();
      });

      navigator.mediaSession.setActionHandler('pause', () => {
        this.callbacks?.onPause();
      });

      navigator.mediaSession.setActionHandler('previoustrack', () => {
        this.callbacks?.onPrev();
      });

      navigator.mediaSession.setActionHandler('nexttrack', () => {
        this.callbacks?.onNext();
      });

      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          this.callbacks?.onSeek(details.seekTime);
        }
      });

      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        const delta = details.seekOffset || 10;
        this.callbacks?.onSeekRelative(-delta);
      });

      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        const delta = details.seekOffset || 10;
        this.callbacks?.onSeekRelative(delta);
      });

      navigator.mediaSession.setActionHandler('stop', () => {
        this.callbacks?.onPause();
      });
    } catch (err) {
      console.warn('[MediaSession] Handler setup warning:', err);
    }
  }

  private initVisibilityAndDeviceListeners() {
    if (typeof window === 'undefined') return;

    // Listen for screen lock / tab switch / visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // App is backgrounded or screen is turned off
        // Ensure MediaSession state is refreshed so Android lock-screen controls remain responsive
        this.refreshState();
      } else if (document.visibilityState === 'visible') {
        // App restored to foreground
        this.requestWakeLockIfPlaying();
      }
    });

    // Handle page unload / hide
    window.addEventListener('pagehide', () => {
      this.releaseWakeLock();
    });
  }

  private async requestWakeLockIfPlaying() {
    if (typeof window === 'undefined' || !this.isPlaying) return;
    if ('wakeLock' in navigator && (navigator as any).wakeLock) {
      try {
        if (!this.wakeLockSentinel) {
          this.wakeLockSentinel = await (navigator as any).wakeLock.request('screen');
          this.wakeLockSentinel.addEventListener('release', () => {
            this.wakeLockSentinel = null;
          });
        }
      } catch {
        // WakeLock may fail if battery saver is on or user denied; harmless
      }
    }
  }

  private releaseWakeLock() {
    if (this.wakeLockSentinel) {
      try {
        this.wakeLockSentinel.release();
      } catch {
        // Ignore
      }
      this.wakeLockSentinel = null;
    }
  }

  /**
   * Updates standard Android lock-screen & notification metadata
   */
  public updateSong(song: Song | null, isPlaying: boolean, currentTime: number, duration: number) {
    this.currentSong = song;
    this.isPlaying = isPlaying;
    this.currentTime = currentTime;
    this.duration = duration;

    if (!song) {
      if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'none';
      }
      this.releaseWakeLock();
      androidMediaBridge.updateMetadata(null, false, 0, 0);
      return;
    }

    if (isPlaying) {
      this.requestWakeLockIfPlaying();
    } else {
      this.releaseWakeLock();
    }

    // 1. Update W3C Web MediaSession API (native on Android Chrome, WebView, TWA)
    if (typeof window !== 'undefined' && 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      try {
        const artworkUrl = song.artwork || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=512&q=80';
        
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title,
          artist: song.artist,
          album: song.album || 'NEXA MUSIC',
          artwork: [
            { src: artworkUrl, sizes: '96x96', type: 'image/jpeg' },
            { src: artworkUrl, sizes: '128x128', type: 'image/jpeg' },
            { src: artworkUrl, sizes: '192x192', type: 'image/jpeg' },
            { src: artworkUrl, sizes: '256x256', type: 'image/jpeg' },
            { src: artworkUrl, sizes: '384x384', type: 'image/jpeg' },
            { src: artworkUrl, sizes: '512x512', type: 'image/jpeg' },
          ],
        });

        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

        if ('setPositionState' in navigator.mediaSession && duration > 0) {
          navigator.mediaSession.setPositionState({
            duration: Math.max(1, duration),
            playbackRate: 1.0,
            position: Math.max(0, Math.min(currentTime, duration)),
          });
        }
      } catch (err) {
        console.warn('[MediaSession] Metadata update error:', err);
      }
    }

    // 2. Update Android Native Bridge (for Android APK Foreground Service & MediaSessionCompat)
    androidMediaBridge.updateMetadata(song, isPlaying, currentTime, duration);
  }

  /**
   * Updates playback position and state (called on time updates)
   */
  public updateState(isPlaying: boolean, currentTime: number, duration: number) {
    this.isPlaying = isPlaying;
    this.currentTime = currentTime;
    this.duration = duration;

    if (isPlaying) {
      this.requestWakeLockIfPlaying();
    }

    if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

        if ('setPositionState' in navigator.mediaSession && duration > 0) {
          navigator.mediaSession.setPositionState({
            duration: Math.max(1, duration),
            playbackRate: 1.0,
            position: Math.max(0, Math.min(currentTime, duration)),
          });
        }
      } catch {
        // Ignore
      }
    }

    androidMediaBridge.updatePlaybackState(isPlaying, currentTime, duration);
  }

  private refreshState() {
    if (this.currentSong) {
      this.updateSong(this.currentSong, this.isPlaying, this.currentTime, this.duration);
    }
  }

  public destroy() {
    this.releaseWakeLock();
    if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
    }
  }
}

export const mediaSessionManager = new MediaSessionManager();
