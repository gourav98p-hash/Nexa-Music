export type NavSection = 'home' | 'search' | 'songs' | 'artists' | 'albums' | 'favorites' | 'history' | 'queue';

export interface Song {
  id: string;
  title: string;
  titleHindi?: string;
  artist: string;
  artistId: string;
  album: string;
  albumId: string;
  duration: number; // in seconds
  releaseYear: number;
  genre: string;
  language: 'Hindi' | 'Hindi-Punjabi' | 'Hindi-Sufi';
  artwork: string;
  accentColor: string;
  source?: 'catalog' | 'youtube';
  youtubeVideoId?: string;
  channelName?: string;
  publishedAt?: string;
  audioUrl?: string; // Standard audio stream URL
  streamUrl?: string; // Alias for backward compatibility
  lyricsPreview?: string[];
  isNew?: boolean;
  isTrending?: boolean;
  plays?: string;
  bpm?: number;
}

export interface Artist {
  id: string;
  name: string;
  nameHindi?: string;
  image: string;
  accentColor: string;
  monthlyListeners: string;
  topSongIds: string[];
  albumIds: string[];
  bio: string;
  genre: string;
}

export interface Album {
  id: string;
  title: string;
  titleHindi?: string;
  artist: string;
  artistId: string;
  year: number;
  artwork: string;
  accentColor: string;
  songIds: string[];
  genre: string;
  totalTracks: number;
  description: string;
}

export interface GenreCategory {
  id: string;
  name: string;
  nameHindi: string;
  color: string;
  icon: string;
  songCount: number;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface PlaybackState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number; // 0 to 1
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  queue: Song[];
  queueIndex: number;
  playbackHistory: string[];
  isLoading: boolean;
}
