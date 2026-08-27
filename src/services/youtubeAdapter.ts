import { Song } from '../types/music';
import { YouTubeNormalizedItem } from '../types/youtube';

/**
 * YouTube Data Adapter
 * Converts normalized YouTube items into the internal Song model used throughout the app.
 */
export const youtubeAdapter = {
  /**
   * Convert a single normalized YouTube item into a Song model
   */
  toSong(ytItem: YouTubeNormalizedItem, defaultGenre: string = 'Hindi Music'): Song {
    const year = ytItem.publishedAt
      ? new Date(ytItem.publishedAt).getFullYear()
      : new Date().getFullYear();

    const sanitizedChannelId = ytItem.channelName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 30);

    return {
      id: ytItem.id,
      title: ytItem.title,
      artist: ytItem.artist,
      artistId: `yt_artist_${sanitizedChannelId}`,
      album: ytItem.channelName || 'YouTube Official',
      albumId: `yt_album_${ytItem.videoId}`,
      duration: ytItem.duration > 0 ? ytItem.duration : 240,
      releaseYear: isNaN(year) ? new Date().getFullYear() : year,
      genre: defaultGenre,
      language: 'Hindi',
      artwork: ytItem.thumbnail,
      accentColor: 'from-rose-600 to-red-950',
      source: 'youtube',
      youtubeVideoId: ytItem.videoId,
      channelName: ytItem.channelName,
      publishedAt: ytItem.publishedAt,
      plays: 'YouTube Official Video',
      isNew: true,
      isTrending: true,
    };
  },

  /**
   * Convert an array of normalized YouTube items to Song models
   */
  toSongList(ytItems: YouTubeNormalizedItem[], defaultGenre: string = 'Hindi Music'): Song[] {
    return ytItems.map(item => this.toSong(item, defaultGenre));
  },
};
