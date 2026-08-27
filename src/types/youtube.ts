export interface YouTubeSearchParams {
  query: string;
  maxResults?: number;
  channelId?: string;
  language?: string; // e.g. 'hi'
  regionCode?: string; // e.g. 'IN'
  videoCategoryId?: string; // '10' is Music category in YouTube API
}

export interface YouTubeNormalizedItem {
  id: string;
  title: string;
  artist: string;
  channelName: string;
  thumbnail: string;
  videoId: string;
  publishedAt: string;
  duration: number; // in seconds
  source: 'youtube';
}

export type YouTubePlayerState =
  | 'unstarted' // -1
  | 'ended'     // 0
  | 'playing'   // 1
  | 'paused'    // 2
  | 'buffering' // 3
  | 'cued';     // 5

export interface YouTubePlayerError {
  code: number;
  message: string;
  isRestricted: boolean;
}

export interface YouTubePlayerCallbacks {
  onReady?: () => void;
  onStateChange?: (state: YouTubePlayerState, stateCode: number) => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onError?: (error: YouTubePlayerError) => void;
}
