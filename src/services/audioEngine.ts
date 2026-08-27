import { Song } from '../types/music';

/**
 * Standard Audio Playback Engine for authorized direct audio streams (MP3 / AAC / HLS).
 * Plays real audio files when an authorized stream URL is available.
 * Does not synthesize test tones or fake audio.
 */
class TVAudioEngine {
  private audioElement: HTMLAudioElement | null = null;
  private currentSong: Song | null = null;
  private isPlaying: boolean = false;
  private currentTime: number = 0;
  private duration: number = 0;
  private volume: number = 0.85;
  private isMuted: boolean = false;
  private listeners: ((time: number, isPlaying: boolean, duration: number) => void)[] = [];
  private endListeners: (() => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioElement = new Audio();
      this.audioElement.preload = 'none';

      this.audioElement.addEventListener('timeupdate', () => {
        const audioSource = this.currentSong?.audioUrl || this.currentSong?.streamUrl;
        if (this.audioElement && audioSource) {
          this.currentTime = this.audioElement.currentTime;
          this.duration = this.audioElement.duration || this.currentSong?.duration || 0;
          this.notify();
        }
      });

      this.audioElement.addEventListener('ended', () => {
        this.notifyEnded();
      });

      this.audioElement.addEventListener('play', () => {
        this.isPlaying = true;
        this.notify();
      });

      this.audioElement.addEventListener('pause', () => {
        this.isPlaying = false;
        this.notify();
      });

      this.audioElement.addEventListener('error', (e) => {
        console.warn('[AudioEngine] Playback error or no authorized direct audio source:', e);
        this.isPlaying = false;
        this.notify();
      });
    }
  }

  public subscribe(cb: (time: number, isPlaying: boolean, duration: number) => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  public onEnded(cb: () => void) {
    this.endListeners.push(cb);
    return () => {
      this.endListeners = this.endListeners.filter(l => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.currentTime, this.isPlaying, this.duration));
  }

  private notifyEnded() {
    this.isPlaying = false;
    this.endListeners.forEach(cb => cb());
  }

  public playSong(song: Song, startTime: number = 0) {
    this.currentSong = song;
    this.duration = song.duration;
    this.currentTime = startTime;

    const audioSource = song.audioUrl || song.streamUrl;
    if (audioSource && this.audioElement) {
      this.audioElement.src = audioSource;
      this.audioElement.currentTime = startTime;
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
      this.audioElement.play().then(() => {
        this.isPlaying = true;
        this.notify();
      }).catch((err) => {
        console.warn('[AudioEngine] Playback error on direct audio stream:', err);
        this.isPlaying = false;
        this.notify();
      });
    } else {
      // No direct stream URL present for this song
      if (this.audioElement) {
        this.audioElement.pause();
        this.audioElement.src = '';
      }
      this.isPlaying = false;
      this.notify();
    }
  }

  public resume() {
    if (!this.currentSong) return;

    const audioSource = this.currentSong.audioUrl || this.currentSong.streamUrl;
    if (audioSource && this.audioElement) {
      this.audioElement.play().then(() => {
        this.isPlaying = true;
        this.notify();
      }).catch(() => {
        this.isPlaying = false;
        this.notify();
      });
    }
  }

  public pause() {
    this.isPlaying = false;
    const audioSource = this.currentSong?.audioUrl || this.currentSong?.streamUrl;
    if (this.audioElement && audioSource) {
      this.audioElement.pause();
    }
    this.notify();
  }

  public seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.duration));
    this.currentTime = clamped;

    const audioSource = this.currentSong?.audioUrl || this.currentSong?.streamUrl;
    if (audioSource && this.audioElement) {
      try {
        this.audioElement.currentTime = clamped;
      } catch {
        // ignore seek range errors
      }
    }
    this.notify();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
  }

  public destroy() {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }
  }
}

export const tvAudioEngine = new TVAudioEngine();
