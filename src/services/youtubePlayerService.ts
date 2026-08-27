import { YouTubePlayerCallbacks, YouTubePlayerError, YouTubePlayerState } from '../types/youtube';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function sanitizeYouTubeVideoId(id?: string | null): string | null {
  if (!id || typeof id !== 'string') return null;
  const trimmed = id.trim();
  
  // If full URL is passed, extract the v parameter or short ID
  if (trimmed.includes('youtube.com/watch') || trimmed.includes('youtu.be/')) {
    try {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      if (url.searchParams.has('v')) {
        const v = url.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      }
      const pathname = url.pathname.replace(/^\//, '');
      if (/^[a-zA-Z0-9_-]{11}$/.test(pathname)) return pathname;
    } catch {
      // Fallback regex
    }
  }

  const match = trimmed.match(/[a-zA-Z0-9_-]{11}/);
  return match ? match[0] : null;
}

export function getYouTubeErrorMessage(errorCode: number): string {
  switch (errorCode) {
    case 2:
      return 'Invalid video parameter or video ID format.';
    case 5:
      return 'HTML5 player playback error occurred.';
    case 100:
      return 'The requested video was not found or has been marked private/removed.';
    case 101:
    case 150:
      return 'The video owner does not allow embedded playback outside YouTube.';
    case 153:
      return 'Playback restricted due to content or regional licensing policy.';
    default:
      return `YouTube playback error (code ${errorCode}).`;
  }
}

type Listener = (event: {
  state: YouTubePlayerState;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  lastError: YouTubePlayerError | null;
}) => void;

class YouTubePlayerService {
  private player: any = null;
  private isApiReady: boolean = false;
  private apiLoadingPromise: Promise<void> | null = null;
  private callbacks: YouTubePlayerCallbacks = {};
  private listeners: Set<Listener> = new Set();
  private timeUpdateInterval: number | null = null;
  private currentVideoId: string | null = null;
  private currentVolume: number = 80;
  private isMuted: boolean = false;
  private currentState: YouTubePlayerState = 'unstarted';
  private duration: number = 0;
  private currentTime: number = 0;
  private lastError: YouTubePlayerError | null = null;
  private isPlayerReady: boolean = false;
  private pendingPlayVideoId: string | null = null;
  private currentContainerElement: HTMLElement | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.YT && window.YT.Player) {
      this.isApiReady = true;
    }
  }

  /**
   * Loads the official YouTube IFrame Player API script if not already present
   */
  public loadIframeApi(): Promise<void> {
    if (this.isApiReady && window.YT && window.YT.Player) {
      return Promise.resolve();
    }

    if (this.apiLoadingPromise) {
      return this.apiLoadingPromise;
    }

    this.apiLoadingPromise = new Promise<void>((resolve) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }

      if (window.YT && window.YT.Player) {
        this.isApiReady = true;
        resolve();
        return;
      }

      // Chain onto any existing window.onYouTubeIframeAPIReady callback
      const prevOnReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevOnReady === 'function') {
          try {
            prevOnReady();
          } catch {
            // Ignore
          }
        }
        this.isApiReady = true;
        resolve();
      };

      const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = (e) => {
          console.warn('[NEXA MUSIC] YouTube IFrame API script load error:', e);
          resolve();
        };
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
      } else {
        // If script is already in DOM, check if window.YT is ready
        if (window.YT && window.YT.Player) {
          this.isApiReady = true;
          resolve();
          return;
        }
      }

      // Safety timeout: resolve after 7 seconds so app is never blocked on slow TV networks
      setTimeout(() => {
        resolve();
      }, 7000);
    });

    return this.apiLoadingPromise;
  }

  /**
   * Determine safe origin string for playerVars
   */
  private getSafeOrigin(): string | undefined {
    if (typeof window === 'undefined') return undefined;
    try {
      const origin = window.location.origin;
      if (origin && (origin.startsWith('http://') || origin.startsWith('https://'))) {
        return origin;
      }
    } catch {
      // Ignore
    }
    return undefined;
  }

  /**
   * Mounts the official YouTube IFrame player onto a DOM element
   */
  public async mountPlayer(
    target: HTMLElement | string,
    videoId?: string | null,
    callbacks?: YouTubePlayerCallbacks
  ): Promise<void> {
    if (callbacks) {
      this.callbacks = { ...this.callbacks, ...callbacks };
    }

    const sanitizedId = sanitizeYouTubeVideoId(videoId) || this.currentVideoId;
    if (sanitizedId) {
      this.currentVideoId = sanitizedId;
    }

    await this.loadIframeApi();

    return new Promise<void>((resolve) => {
      if (!window.YT || !window.YT.Player) {
        resolve();
        return;
      }

      let hostEl: HTMLElement | null = null;
      if (typeof target === 'string') {
        hostEl = document.getElementById(target);
      } else {
        hostEl = target;
      }

      if (!hostEl) {
        resolve();
        return;
      }

      this.currentContainerElement = hostEl;

      // Check if existing player is healthy and still connected in the DOM
      if (this.player && typeof this.player.getIframe === 'function') {
        try {
          const iframe = this.player.getIframe();
          if (iframe && document.body.contains(iframe)) {
            // Player is alive in DOM! Load new video if provided
            if (this.currentVideoId && this.isPlayerReady) {
              this.lastError = null;
              this.player.loadVideoById({
                videoId: this.currentVideoId,
                startSeconds: 0,
              });
            }
            resolve();
            return;
          }
        } catch {
          // If error accessing iframe, proceed to re-create
        }
      }

      // Clean up previous broken instance
      this.destroyPlayerInstance();

      // Reset state for new player
      this.isPlayerReady = false;
      this.lastError = null;

      const safeOrigin = this.getSafeOrigin();
      const initialVideoId = this.currentVideoId || 'dQw4w9WgXcQ'; // Valid fallback ID so embed never loads empty

      try {
        this.player = new window.YT.Player(hostEl, {
          width: '100%',
          height: '100%',
          videoId: initialVideoId,
          host: 'https://www.youtube.com',
          playerVars: {
            autoplay: 1,
            controls: 1, // Official YouTube player controls
            rel: 0, // Don't show unrelated recommendations
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            fs: 1,
            iv_load_policy: 3,
            ...(safeOrigin ? { origin: safeOrigin } : {}),
            ...(typeof window !== 'undefined' ? { widget_referrer: window.location.href } : {}),
          },
          events: {
            onReady: (event: any) => {
              this.isPlayerReady = true;
              this.setVolume(this.currentVolume);
              if (this.isMuted && typeof this.player.mute === 'function') {
                this.player.mute();
              }

              // Play pending video or current video if requested
              const targetVideo = this.pendingPlayVideoId || this.currentVideoId;
              if (targetVideo && typeof this.player.loadVideoById === 'function') {
                this.player.loadVideoById({
                  videoId: targetVideo,
                  startSeconds: 0,
                });
                this.pendingPlayVideoId = null;
              }

              this.callbacks.onReady?.();
              resolve();
            },
            onStateChange: (event: any) => {
              this.handleStateChange(event.data);
            },
            onError: (event: any) => {
              const code = Number(event.data) || 0;
              const message = getYouTubeErrorMessage(code);
              const isRestricted = [101, 150, 153].includes(code);

              // Requirement 8: Log numeric error code in development mode
              console.error(`[NEXA MUSIC - YouTube Player Error ${code}]:`, {
                code,
                videoId: this.currentVideoId,
                message,
                isRestricted,
              });

              this.lastError = { code, message, isRestricted };
              this.callbacks.onError?.(this.lastError);
              this.notify();
            },
          },
        });
      } catch (err) {
        console.error('[NEXA MUSIC] Failed to instantiate YouTube Player:', err);
        resolve();
      }
    });
  }

  private handleStateChange(stateCode: number) {
    let stateStr: YouTubePlayerState = 'unstarted';
    switch (stateCode) {
      case -1:
        stateStr = 'unstarted';
        this.stopTimeTracking();
        break;
      case 0: // YT.PlayerState.ENDED
        stateStr = 'ended';
        this.stopTimeTracking();
        this.callbacks.onEnded?.();
        break;
      case 1: // YT.PlayerState.PLAYING
        stateStr = 'playing';
        this.lastError = null; // Clear error on successful playback
        this.startTimeTracking();
        break;
      case 2: // YT.PlayerState.PAUSED
        stateStr = 'paused';
        this.stopTimeTracking();
        break;
      case 3: // YT.PlayerState.BUFFERING
        stateStr = 'buffering';
        break;
      case 5: // YT.PlayerState.CUED
        stateStr = 'cued';
        this.stopTimeTracking();
        break;
    }

    this.currentState = stateStr;
    this.callbacks.onStateChange?.(stateStr, stateCode);
    this.notify();
  }

  private startTimeTracking() {
    this.stopTimeTracking();
    this.timeUpdateInterval = window.setInterval(() => {
      if (this.player && typeof this.player.getCurrentTime === 'function') {
        try {
          const t = this.player.getCurrentTime();
          const d = this.player.getDuration();
          if (typeof t === 'number' && !isNaN(t)) {
            this.currentTime = t;
          }
          if (typeof d === 'number' && !isNaN(d) && d > 0) {
            this.duration = d;
          }
          this.callbacks.onTimeUpdate?.(this.currentTime, this.duration);
          this.notify();
        } catch {
          // Ignore transient error
        }
      }
    }, 500);
  }

  private stopTimeTracking() {
    if (this.timeUpdateInterval !== null) {
      clearInterval(this.timeUpdateInterval);
      this.timeUpdateInterval = null;
    }
  }

  /**
   * Load and play a YouTube video by ID (Explicit user action)
   */
  public async playVideo(rawVideoId: string, startSeconds: number = 0) {
    const videoId = sanitizeYouTubeVideoId(rawVideoId);
    if (!videoId) return;

    this.currentVideoId = videoId;
    this.lastError = null;
    this.pendingPlayVideoId = videoId;

    await this.loadIframeApi();

    if (!this.player || !this.isPlayerReady) {
      // If we have a container element available, mount onto it
      if (this.currentContainerElement) {
        await this.mountPlayer(this.currentContainerElement, videoId);
      }
      return;
    }

    if (this.player && typeof this.player.loadVideoById === 'function') {
      try {
        this.player.loadVideoById({
          videoId,
          startSeconds: startSeconds || 0,
        });
        this.pendingPlayVideoId = null;
      } catch (err) {
        console.warn('[NEXA MUSIC] loadVideoById error, falling back:', err);
      }
    }
  }

  /**
   * Pause active video
   */
  public pauseVideo() {
    if (this.player && typeof this.player.pauseVideo === 'function') {
      try {
        this.player.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Resume playback
   */
  public resumeVideo() {
    if (this.player && typeof this.player.playVideo === 'function') {
      try {
        this.player.playVideo();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Stop video
   */
  public stopVideo() {
    this.stopTimeTracking();
    if (this.player && typeof this.player.stopVideo === 'function') {
      try {
        this.player.stopVideo();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Seek to specific seconds
   */
  public seekTo(seconds: number, allowSeekAhead: boolean = true) {
    this.currentTime = Math.max(0, seconds);
    if (this.player && typeof this.player.seekTo === 'function') {
      try {
        this.player.seekTo(this.currentTime, allowSeekAhead);
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  /**
   * Set volume from 0 to 100 (or 0.0 to 1.0)
   */
  public setVolume(volume: number) {
    const vol100 = volume <= 1 ? Math.round(volume * 100) : Math.round(volume);
    this.currentVolume = Math.max(0, Math.min(100, vol100));

    if (this.player && typeof this.player.setVolume === 'function') {
      try {
        this.player.setVolume(this.currentVolume);
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  /**
   * Toggle mute
   */
  public toggleMute(muted?: boolean) {
    const nextMute = muted !== undefined ? muted : !this.isMuted;
    this.isMuted = nextMute;

    if (this.player) {
      try {
        if (nextMute && typeof this.player.mute === 'function') {
          this.player.mute();
        } else if (!nextMute && typeof this.player.unMute === 'function') {
          this.player.unMute();
        }
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  public setCallbacks(callbacks: YouTubePlayerCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    // Notify immediately with current state
    listener({
      state: this.currentState,
      currentTime: this.currentTime,
      duration: this.duration,
      isPlaying: this.currentState === 'playing',
      volume: this.currentVolume / 100,
      isMuted: this.isMuted,
      lastError: this.lastError,
    });
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const isPlaying = this.currentState === 'playing';
    this.listeners.forEach((listener) => {
      listener({
        state: this.currentState,
        currentTime: this.currentTime,
        duration: this.duration,
        isPlaying,
        volume: this.currentVolume / 100,
        isMuted: this.isMuted,
        lastError: this.lastError,
      });
    });
  }

  public getCurrentVideoId(): string | null {
    return this.currentVideoId;
  }

  public getPlayerState(): YouTubePlayerState {
    return this.currentState;
  }

  public getLastError(): YouTubePlayerError | null {
    return this.lastError;
  }

  private destroyPlayerInstance() {
    this.stopTimeTracking();
    if (this.player) {
      try {
        if (typeof this.player.destroy === 'function') {
          this.player.destroy();
        }
      } catch {
        // Ignore
      }
      this.player = null;
    }
    this.isPlayerReady = false;
  }

  public destroy() {
    this.destroyPlayerInstance();
    this.listeners.clear();
    this.currentContainerElement = null;
  }
}

export const youtubePlayerService = new YouTubePlayerService();
