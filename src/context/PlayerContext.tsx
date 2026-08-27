import React, { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { Song, Artist, Album, RepeatMode, NavSection } from '../types/music';
import { tvAudioEngine } from '../services/audioEngine';
import { youtubePlayerService } from '../services/youtubePlayerService';
import { storageService } from '../services/storageService';
import { mediaSessionManager } from '../services/mediaSessionManager';
import { androidMediaBridge } from '../services/androidMediaBridge';

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  queue: Song[];
  queueIndex: number;
  activeSection: NavSection;
  selectedArtist: Artist | null;
  selectedAlbum: Album | null;
  selectedCategory: string;
  isFullscreenPlayer: boolean;
  showRemoteHud: boolean;
  
  // Favorites & Recently Played
  favorites: Song[];
  favoriteIds: Set<string>;
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (song: Song) => void;
  recentlyPlayed: Song[];
  clearRecentlyPlayed: () => void;

  // Actions
  setActiveSection: (sec: NavSection) => void;
  setSelectedArtist: (artist: Artist | null) => void;
  setSelectedAlbum: (album: Album | null) => void;
  setSelectedCategory: (category: string) => void;
  setIsFullscreenPlayer: (show: boolean) => void;
  setShowRemoteHud: (show: boolean | ((prev: boolean) => boolean)) => void;
  
  playSong: (song: Song, newQueue?: Song[]) => void;
  playSongList: (songs: Song[], startIndex?: number) => void;
  togglePlayPause: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (seconds: number) => void;
  seekRelative: (deltaSeconds: number) => void;
  setVolume: (val: number) => void;
  adjustVolume: (delta: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [queue, setQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(-1);
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isFullscreenPlayer, setIsFullscreenPlayer] = useState<boolean>(false);
  const [showRemoteHud, setShowRemoteHud] = useState<boolean>(false);

  // Favorites & Recently Played states loaded from localStorage
  const [favorites, setFavorites] = useState<Song[]>(() => storageService.getFavorites());
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>(() => storageService.getRecentlyPlayed());

  // Ref to track which song was recorded as actually playing in the current session
  const lastRecordedSongIdRef = useRef<string | null>(null);

  // Compute set of favorite IDs for O(1) lookups
  const favoriteIds = useMemo(() => new Set(favorites.map(s => s.id)), [favorites]);

  const isFavorite = useCallback((songId: string) => {
    return favoriteIds.has(songId);
  }, [favoriteIds]);

  const toggleFavorite = useCallback((song: Song) => {
    const { updatedFavorites } = storageService.toggleFavorite(song);
    setFavorites(updatedFavorites);
  }, []);

  const clearRecentlyPlayed = useCallback(() => {
    storageService.clearRecentlyPlayed();
    setRecentlyPlayed([]);
  }, []);

  // Track actual playback start: record in recently played only when audio/video actually starts playing
  useEffect(() => {
    if (isPlaying && currentSong && lastRecordedSongIdRef.current !== currentSong.id) {
      lastRecordedSongIdRef.current = currentSong.id;
      const updated = storageService.addToRecentlyPlayed(currentSong);
      setRecentlyPlayed(updated);
    }
  }, [isPlaying, currentSong]);

  // Helper to trigger playback of target song on respective engine
  const startSongEngine = useCallback((song: Song) => {
    lastRecordedSongIdRef.current = null; // Reset recorded flag for the new song start
    if (song.source === 'youtube' && song.youtubeVideoId) {
      tvAudioEngine.pause();
      youtubePlayerService.playVideo(song.youtubeVideoId, 0);
    } else {
      youtubePlayerService.stopVideo();
      tvAudioEngine.playSong(song, 0);
    }
  }, []);

  const handleSongEnd = useCallback(() => {
    if (repeatMode === 'one' && currentSong) {
      startSongEngine(currentSong);
      return;
    }

    if (queue.length === 0) {
      setIsPlaying(false);
      return;
    }

    if (isShuffle) {
      const nextIdx = Math.floor(Math.random() * queue.length);
      setQueueIndex(nextIdx);
      const nextS = queue[nextIdx];
      setCurrentSong(nextS);
      setDuration(nextS.duration);
      setCurrentTime(0);
      startSongEngine(nextS);
      return;
    }

    if (queueIndex < queue.length - 1) {
      const nextIdx = queueIndex + 1;
      setQueueIndex(nextIdx);
      const nextS = queue[nextIdx];
      setCurrentSong(nextS);
      setDuration(nextS.duration);
      setCurrentTime(0);
      startSongEngine(nextS);
    } else if (repeatMode === 'all') {
      setQueueIndex(0);
      const nextS = queue[0];
      setCurrentSong(nextS);
      setDuration(nextS.duration);
      setCurrentTime(0);
      startSongEngine(nextS);
    } else {
      setIsPlaying(false);
    }
  }, [currentSong, queue, queueIndex, repeatMode, isShuffle, startSongEngine]);

  // Sync internal TV audio engine updates
  useEffect(() => {
    const unsub = tvAudioEngine.subscribe((time, playing, dur) => {
      if (currentSong?.source !== 'youtube') {
        setCurrentTime(time);
        setIsPlaying(playing);
        if (dur > 0) setDuration(dur);
      }
    });

    const unsubEnd = tvAudioEngine.onEnded(() => {
      if (currentSong?.source !== 'youtube') {
        handleSongEnd();
      }
    });

    return () => {
      unsub();
      unsubEnd();
    };
  }, [currentSong, handleSongEnd]);

  // Sync YouTube player service updates
  useEffect(() => {
    const unsubYT = youtubePlayerService.subscribe((data) => {
      if (currentSong?.source === 'youtube') {
        setCurrentTime(data.currentTime);
        setIsPlaying(data.isPlaying);
        if (data.duration > 0) setDuration(data.duration);
      }
    });

    youtubePlayerService.setCallbacks({
      onEnded: () => {
        if (currentSong?.source === 'youtube') {
          handleSongEnd();
        }
      },
    });

    return () => {
      unsubYT();
    };
  }, [currentSong, handleSongEnd]);

  const playSong = useCallback((song: Song, newQueue?: Song[]) => {
    let currentQ = queue;
    if (newQueue && newQueue.length > 0) {
      currentQ = newQueue;
      setQueue(newQueue);
    }
    
    let idx = currentQ.findIndex(s => s.id === song.id);
    if (idx === -1) {
      const updatedQ = [song, ...currentQ];
      setQueue(updatedQ);
      idx = 0;
    }
    
    setQueueIndex(idx);
    setCurrentSong(song);
    setDuration(song.duration);
    setCurrentTime(0);
    startSongEngine(song);
  }, [queue, startSongEngine]);

  const playSongList = useCallback((songs: Song[], startIndex: number = 0) => {
    if (songs.length === 0) return;
    const targetIndex = Math.max(0, Math.min(startIndex, songs.length - 1));
    const targetSong = songs[targetIndex];
    setQueue(songs);
    setQueueIndex(targetIndex);
    setCurrentSong(targetSong);
    setDuration(targetSong.duration);
    setCurrentTime(0);
    startSongEngine(targetSong);
  }, [startSongEngine]);

  const togglePlayPause = useCallback(() => {
    if (!currentSong && queue.length > 0) {
      playSong(queue[0]);
      return;
    }

    if (currentSong?.source === 'youtube') {
      if (isPlaying) {
        youtubePlayerService.pauseVideo();
      } else {
        youtubePlayerService.resumeVideo();
      }
    } else {
      if (isPlaying) {
        tvAudioEngine.pause();
      } else {
        tvAudioEngine.resume();
      }
    }
  }, [currentSong, isPlaying, queue, playSong]);

  const nextSong = useCallback(() => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const nextIdx = Math.floor(Math.random() * queue.length);
      setQueueIndex(nextIdx);
      const nextS = queue[nextIdx];
      setCurrentSong(nextS);
      setDuration(nextS.duration);
      setCurrentTime(0);
      startSongEngine(nextS);
      return;
    }

    const nextIdx = (queueIndex + 1) % queue.length;
    setQueueIndex(nextIdx);
    const nextS = queue[nextIdx];
    setCurrentSong(nextS);
    setDuration(nextS.duration);
    setCurrentTime(0);
    startSongEngine(nextS);
  }, [queue, queueIndex, isShuffle, startSongEngine]);

  const prevSong = useCallback(() => {
    if (queue.length === 0) return;
    // If more than 3 seconds in, restart current track
    if (currentTime > 3) {
      if (currentSong?.source === 'youtube') {
        youtubePlayerService.seekTo(0);
      } else {
        tvAudioEngine.seek(0);
      }
      return;
    }
    const prevIdx = queueIndex === 0 ? queue.length - 1 : queueIndex - 1;
    setQueueIndex(prevIdx);
    const prevS = queue[prevIdx];
    setCurrentSong(prevS);
    setDuration(prevS.duration);
    setCurrentTime(0);
    startSongEngine(prevS);
  }, [queue, queueIndex, currentTime, currentSong, startSongEngine]);

  const seek = useCallback((seconds: number) => {
    if (currentSong?.source === 'youtube') {
      youtubePlayerService.seekTo(seconds);
    } else {
      tvAudioEngine.seek(seconds);
    }
  }, [currentSong]);

  const seekRelative = useCallback((deltaSeconds: number) => {
    const target = currentTime + deltaSeconds;
    if (currentSong?.source === 'youtube') {
      youtubePlayerService.seekTo(target);
    } else {
      tvAudioEngine.seek(target);
    }
  }, [currentSong, currentTime]);

  const setVolume = useCallback((val: number) => {
    setVolumeState(val);
    tvAudioEngine.setVolume(val);
    youtubePlayerService.setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
      tvAudioEngine.setMute(false);
      youtubePlayerService.toggleMute(false);
    }
  }, [isMuted]);

  const adjustVolume = useCallback((delta: number) => {
    setVolumeState(prev => {
      const next = Math.max(0, Math.min(1, Number((prev + delta).toFixed(2))));
      tvAudioEngine.setVolume(next);
      youtubePlayerService.setVolume(next);
      return next;
    });
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      tvAudioEngine.setMute(next);
      youtubePlayerService.toggleMute(next);
      return next;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle(prev => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setQueue(prev => [...prev, song]);
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
    if (index < queueIndex) {
      setQueueIndex(prev => prev - 1);
    }
  }, [queueIndex]);

  const clearQueue = useCallback(() => {
    if (currentSong) {
      setQueue([currentSong]);
      setQueueIndex(0);
    } else {
      setQueue([]);
      setQueueIndex(0);
    }
  }, [currentSong]);

  // Sync MediaSession & Android Native Notification when song or playback state changes
  useEffect(() => {
    mediaSessionManager.updateSong(currentSong, isPlaying, currentTime, duration);
  }, [currentSong, isPlaying, duration]);

  // Sync high-frequency playback position to MediaSession / Android Bridge
  useEffect(() => {
    mediaSessionManager.updateState(isPlaying, currentTime, duration);
  }, [isPlaying, currentTime, duration]);

  // Audio focus volume preservation ref
  const preDuckedVolumeRef = useRef<number | null>(null);

  // Register MediaSession and Android Native Bridge callbacks
  useEffect(() => {
    const handlePlay = () => {
      if (currentSong?.source === 'youtube') {
        youtubePlayerService.resumeVideo();
      } else {
        tvAudioEngine.resume();
      }
    };

    const handlePause = () => {
      if (currentSong?.source === 'youtube') {
        youtubePlayerService.pauseVideo();
      } else {
        tvAudioEngine.pause();
      }
    };

    mediaSessionManager.setCallbacks({
      onPlay: handlePlay,
      onPause: handlePause,
      onNext: nextSong,
      onPrev: prevSong,
      onSeek: seek,
      onSeekRelative: seekRelative,
    });

    androidMediaBridge.setCallbacks({
      onPlay: handlePlay,
      onPause: handlePause,
      onTogglePlayPause: togglePlayPause,
      onNext: nextSong,
      onPrev: prevSong,
      onToggleMute: toggleMute,
      onSeek: seek,
      onAudioFocusLoss: () => {
        handlePause();
      },
      onAudioFocusDuck: () => {
        preDuckedVolumeRef.current = volume;
        setVolume(Math.max(0.1, volume * 0.25));
      },
      onAudioFocusGain: () => {
        if (preDuckedVolumeRef.current !== null) {
          setVolume(preDuckedVolumeRef.current);
          preDuckedVolumeRef.current = null;
        }
      },
      onHeadphonesDisconnected: () => {
        handlePause();
      },
    });
  }, [currentSong, volume, nextSong, prevSong, seek, seekRelative, togglePlayPause, toggleMute, setVolume]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        repeatMode,
        queue,
        queueIndex,
        activeSection,
        selectedArtist,
        selectedAlbum,
        selectedCategory,
        isFullscreenPlayer,
        showRemoteHud,
        favorites,
        favoriteIds,
        isFavorite,
        toggleFavorite,
        recentlyPlayed,
        clearRecentlyPlayed,
        setActiveSection: (sec) => {
          setSelectedArtist(null);
          setSelectedAlbum(null);
          setActiveSection(sec);
        },
        setSelectedArtist,
        setSelectedAlbum,
        setSelectedCategory,
        setIsFullscreenPlayer,
        setShowRemoteHud,
        playSong,
        playSongList,
        togglePlayPause,
        nextSong,
        prevSong,
        seek,
        seekRelative,
        setVolume,
        adjustVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        removeFromQueue,
        clearQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
