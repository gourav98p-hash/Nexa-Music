import { Song, Artist, Album, GenreCategory } from '../types/music';
import { MOCK_SONGS, MOCK_ARTISTS, MOCK_ALBUMS, MOCK_GENRES } from './mockMusicData';
import { youtubeSearchService, YOUTUBE_CONFIG } from './youtubeSearchService';
import { youtubeAdapter } from './youtubeAdapter';
import { YouTubeSearchParams } from '../types/youtube';

/**
 * Clean Service Abstraction Layer.
 * Supports dynamic YouTube Data API v3 discovery with intelligent caching and seamless catalog integration.
 */
export interface IMusicService {
  getSongs(): Promise<Song[]>;
  getSongById(id: string): Promise<Song | undefined>;
  getNewReleases(): Promise<Song[]>;
  getTrendingHindi(): Promise<Song[]>;
  getSongsByGenre(genreId: string): Promise<Song[]>;
  getArtists(): Promise<Artist[]>;
  getArtistById(id: string): Promise<Artist | undefined>;
  getAlbums(): Promise<Album[]>;
  getAlbumById(id: string): Promise<Album | undefined>;
  getGenres(): Promise<GenreCategory[]>;
  searchYouTube(query: string, params?: Partial<YouTubeSearchParams>): Promise<Song[]>;
  search(query: string, genreFilter?: string, includeYouTube?: boolean): Promise<{
    songs: Song[];
    artists: Artist[];
    albums: Album[];
  }>;
}

class MusicService implements IMusicService {
  private songs: Song[] = [...MOCK_SONGS];
  private artists: Artist[] = [...MOCK_ARTISTS];
  private albums: Album[] = [...MOCK_ALBUMS];
  private genres: GenreCategory[] = [...MOCK_GENRES];

  // Dynamic memory cache for categories
  private dynamicCategoryCache: Map<string, Song[]> = new Map();

  async getSongs(): Promise<Song[]> {
    // If YouTube is configured, combine with dynamic popular tracks
    if (YOUTUBE_CONFIG.isConfigured()) {
      try {
        const trending = await this.getTrendingHindi();
        const newReleases = await this.getNewReleases();
        
        // Merge without duplicates
        const seen = new Set<string>();
        const merged: Song[] = [];

        [...trending, ...newReleases, ...this.songs].forEach(song => {
          const key = song.youtubeVideoId || song.id;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(song);
          }
        });

        return merged;
      } catch {
        return [...this.songs];
      }
    }

    return [...this.songs];
  }

  async getSongById(id: string): Promise<Song | undefined> {
    // Check in loaded songs
    const found = this.songs.find(s => s.id === id);
    if (found) return found;

    // Check in dynamic cache
    for (const songList of this.dynamicCategoryCache.values()) {
      const s = songList.find(item => item.id === id);
      if (s) return s;
    }

    return undefined;
  }

  /**
   * Dynamically load recent Hindi music from YouTube Data API (New Releases)
   */
  async getNewReleases(): Promise<Song[]> {
    if (YOUTUBE_CONFIG.isConfigured()) {
      const cached = this.dynamicCategoryCache.get('new-releases');
      if (cached && cached.length > 0) return cached;

      try {
        const ytItems = await youtubeSearchService.getNewReleases(10);
        if (ytItems && ytItems.length > 0) {
          const songs = youtubeAdapter.toSongList(ytItems, 'New Hindi Releases');
          this.dynamicCategoryCache.set('new-releases', songs);
          return songs;
        }
      } catch (err) {
        console.warn('[NEXA MUSIC] Dynamic New Releases fallback:', err);
      }
    }

    return this.songs.filter(s => s.isNew);
  }

  /**
   * Dynamically load trending Hindi music from YouTube Data API
   */
  async getTrendingHindi(): Promise<Song[]> {
    if (YOUTUBE_CONFIG.isConfigured()) {
      const cached = this.dynamicCategoryCache.get('trending');
      if (cached && cached.length > 0) return cached;

      try {
        const ytItems = await youtubeSearchService.getTrendingHits(10);
        if (ytItems && ytItems.length > 0) {
          const songs = youtubeAdapter.toSongList(ytItems, 'Trending Hindi Hits');
          this.dynamicCategoryCache.set('trending', songs);
          return songs;
        }
      } catch (err) {
        console.warn('[NEXA MUSIC] Dynamic Trending Hits fallback:', err);
      }
    }

    return this.songs.filter(s => s.isTrending);
  }

  /**
   * Dynamically load songs for specific categories
   */
  async getSongsByGenre(genreId: string): Promise<Song[]> {
    if (!genreId || genreId === 'all') return this.getSongs();
    if (genreId === 'new-releases') return this.getNewReleases();
    if (genreId === 'trending') return this.getTrendingHindi();

    if (YOUTUBE_CONFIG.isConfigured()) {
      const cached = this.dynamicCategoryCache.get(genreId);
      if (cached && cached.length > 0) return cached;

      try {
        const ytItems = await youtubeSearchService.getCategorySongs(genreId, 12);
        if (ytItems && ytItems.length > 0) {
          const genreObj = this.genres.find(g => g.id === genreId);
          const genreName = genreObj?.name || 'Hindi Music';
          const songs = youtubeAdapter.toSongList(ytItems, genreName);
          this.dynamicCategoryCache.set(genreId, songs);
          return songs;
        }
      } catch (err) {
        console.warn(`[NEXA MUSIC] Dynamic category ${genreId} fallback:`, err);
      }
    }

    // Catalog fallback
    const targetGenre = this.genres.find(g => g.id === genreId);
    const searchTerms = targetGenre ? [targetGenre.name.toLowerCase(), genreId.toLowerCase()] : [genreId.toLowerCase()];

    if (genreId === 'bollywood') searchTerms.push('romance', 'bollywood romance');
    if (genreId === 'sufi') searchTerms.push('sufi & soulful', 'soulful');
    if (genreId === 'party') searchTerms.push('bollywood dance & party', 'dance', 'party');
    if (genreId === 'retro') searchTerms.push('90s & golden classics', 'classics', 'retro');

    return this.songs.filter(s => {
      const g = s.genre.toLowerCase();
      return searchTerms.some(term => g.includes(term) || term.includes(g));
    });
  }

  async getArtists(): Promise<Artist[]> {
    return [...this.artists];
  }

  async getArtistById(id: string): Promise<Artist | undefined> {
    return this.artists.find(a => a.id === id);
  }

  async getAlbums(): Promise<Album[]> {
    return [...this.albums];
  }

  async getAlbumById(id: string): Promise<Album | undefined> {
    return this.albums.find(a => a.id === id);
  }

  async getGenres(): Promise<GenreCategory[]> {
    return [...this.genres];
  }

  /**
   * Search YouTube videos directly and normalize to Song models
   */
  async searchYouTube(query: string, params?: Partial<YouTubeSearchParams>): Promise<Song[]> {
    if (!query || !query.trim()) return [];
    try {
      const normalizedItems = await youtubeSearchService.searchVideos({
        query,
        maxResults: params?.maxResults || 15,
        channelId: params?.channelId,
        language: params?.language || YOUTUBE_CONFIG.DEFAULT_LANGUAGE,
        regionCode: params?.regionCode || YOUTUBE_CONFIG.DEFAULT_REGION,
        videoCategoryId: params?.videoCategoryId || YOUTUBE_CONFIG.MUSIC_CATEGORY_ID,
      });
      return youtubeAdapter.toSongList(normalizedItems);
    } catch {
      return [];
    }
  }

  async search(query: string, genreFilter: string = 'all', includeYouTube: boolean = true): Promise<{
    songs: Song[];
    artists: Artist[];
    albums: Album[];
  }> {
    const q = query.trim().toLowerCase();

    // 1. If searching with YouTube API enabled and query is provided
    if (q && includeYouTube && YOUTUBE_CONFIG.isConfigured()) {
      try {
        const ytSongs = await this.searchYouTube(query, { maxResults: 18 });
        
        const matchingArtists = this.artists.filter(a =>
          a.name.toLowerCase().includes(q) ||
          (a.nameHindi && a.nameHindi.toLowerCase().includes(q)) ||
          a.genre.toLowerCase().includes(q)
        );

        const matchingAlbums = this.albums.filter(al =>
          al.title.toLowerCase().includes(q) ||
          (al.titleHindi && al.titleHindi.toLowerCase().includes(q)) ||
          al.artist.toLowerCase().includes(q) ||
          al.genre.toLowerCase().includes(q)
        );

        // Also check catalog songs
        const catalogSongs = this.songs.filter(s =>
          s.title.toLowerCase().includes(q) ||
          (s.titleHindi && s.titleHindi.toLowerCase().includes(q)) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q) ||
          s.genre.toLowerCase().includes(q)
        );

        // Merge results, prioritizing YouTube search results
        const seen = new Set<string>();
        const combinedSongs: Song[] = [];

        [...ytSongs, ...catalogSongs].forEach(song => {
          const key = song.youtubeVideoId || song.id;
          if (!seen.has(key)) {
            seen.add(key);
            combinedSongs.push(song);
          }
        });

        return {
          songs: combinedSongs,
          artists: matchingArtists,
          albums: matchingAlbums,
        };
      } catch (err) {
        console.warn('[NEXA MUSIC] YouTube Search fallback:', err);
      }
    }

    // 2. Catalog search or empty query
    let matchedSongs = this.songs;
    if (genreFilter && genreFilter !== 'all') {
      if (genreFilter === 'new-releases') {
        matchedSongs = matchedSongs.filter(s => s.isNew);
      } else if (genreFilter === 'trending') {
        matchedSongs = matchedSongs.filter(s => s.isTrending);
      } else {
        const genreObj = this.genres.find(g => g.id === genreFilter);
        const searchTerms = genreObj ? [genreObj.name.toLowerCase(), genreFilter.toLowerCase()] : [genreFilter.toLowerCase()];
        if (genreFilter === 'bollywood') searchTerms.push('romance', 'bollywood romance');
        if (genreFilter === 'sufi') searchTerms.push('sufi & soulful', 'soulful');
        if (genreFilter === 'party') searchTerms.push('dance', 'party');
        if (genreFilter === 'retro') searchTerms.push('classics', 'retro', '90s');

        matchedSongs = matchedSongs.filter(s => {
          const g = s.genre.toLowerCase();
          return searchTerms.some(term => g.includes(term) || term.includes(g));
        });
      }
    }

    if (!q) {
      return {
        songs: matchedSongs,
        artists: this.artists,
        albums: this.albums,
      };
    }

    const songs = matchedSongs.filter(s =>
      s.title.toLowerCase().includes(q) ||
      (s.titleHindi && s.titleHindi.toLowerCase().includes(q)) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q)
    );

    const artists = this.artists.filter(a =>
      a.name.toLowerCase().includes(q) ||
      (a.nameHindi && a.nameHindi.toLowerCase().includes(q)) ||
      a.genre.toLowerCase().includes(q)
    );

    const albums = this.albums.filter(al =>
      al.title.toLowerCase().includes(q) ||
      (al.titleHindi && al.titleHindi.toLowerCase().includes(q)) ||
      al.artist.toLowerCase().includes(q) ||
      al.genre.toLowerCase().includes(q)
    );

    return { songs, artists, albums };
  }
}

export const musicService = new MusicService();
