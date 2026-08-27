import { YouTubeSearchParams, YouTubeNormalizedItem } from '../types/youtube';

/**
 * YouTube API Configuration
 */
export const YOUTUBE_CONFIG = {
  getApiKey: (): string => {
    try {
      return ((import.meta as any).env?.VITE_YOUTUBE_API_KEY as string) || '';
    } catch {
      return '';
    }
  },
  isConfigured: (): boolean => {
    const key = YOUTUBE_CONFIG.getApiKey();
    return Boolean(key && key.trim().length > 0 && key !== 'MY_YOUTUBE_API_KEY');
  },
  BASE_URL: 'https://www.googleapis.com/youtube/v3',
  DEFAULT_REGION: 'IN',
  DEFAULT_LANGUAGE: 'hi',
  MUSIC_CATEGORY_ID: '10', // YouTube Music video category
};

// Known major Indian music labels and verified channels for priority ranking
const KNOWN_OFFICIAL_CHANNELS = [
  't-series',
  'zee music company',
  'sony music india',
  'yrf',
  'yash raj films',
  'tips official',
  'saregama music',
  'saregama',
  'warner music india',
  'universal music india',
  't-series apna punjab',
  'speed records',
  'eros now music',
  'white hill music',
  'junglee music',
  'times music',
  'desi music factory',
  'vyrl originals',
  'dmf',
  't-series classics',
];

// Terms that indicate non-music content to filter out
const NON_MUSIC_TERMS = [
  'trailer',
  'teaser',
  'full movie',
  'behind the scenes',
  'making of',
  'reaction',
  'review',
  'interview',
  'vlog',
  'episode',
  'news',
  'gameplay',
  'shorts',
  'whatsapp status',
  'bgm ringtone',
  'ringtone',
  'dialogue promo',
  'press meet',
  'press conference',
  'roast',
];

/**
 * In-memory & LocalStorage Cache with TTL
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const CACHE_TTL_MS = 45 * 60 * 1000; // 45 minutes cache for quota conservation
const memoryCache = new Map<string, CacheEntry<any>>();

function getFromCache<T>(key: string): T | null {
  const mem = memoryCache.get(key);
  const now = Date.now();
  if (mem && now - mem.timestamp < CACHE_TTL_MS) {
    return mem.data;
  }

  // Check localStorage for persistent cache across refreshes
  try {
    const raw = localStorage.getItem(`nexa_cache_${key}`);
    if (raw) {
      const parsed: CacheEntry<T> = JSON.parse(raw);
      if (now - parsed.timestamp < CACHE_TTL_MS) {
        memoryCache.set(key, parsed);
        return parsed.data;
      } else {
        localStorage.removeItem(`nexa_cache_${key}`);
      }
    }
  } catch {
    // Ignore storage issues
  }

  return null;
}

function setInCache<T>(key: string, data: T): void {
  const entry: CacheEntry<T> = {
    data,
    timestamp: Date.now(),
  };
  memoryCache.set(key, entry);
  try {
    localStorage.setItem(`nexa_cache_${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota limits
  }
}

/**
 * Helper to parse ISO 8601 duration string (e.g. "PT4M13S") to seconds
 */
export function parseISO8601Duration(durationStr?: string): number {
  if (!durationStr) return 240;
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = durationStr.match(regex);
  if (!matches) return 240;

  const hours = parseInt(matches[1] || '0', 10);
  const minutes = parseInt(matches[2] || '0', 10);
  const seconds = parseInt(matches[3] || '0', 10);

  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Cleans YouTube video titles and parses title and artist
 */
export function parseYouTubeMusicTitle(
  rawTitle: string,
  channelTitle: string
): { title: string; artist: string; isOfficialCandidate: boolean } {
  // Decode HTML entities
  const decoded = rawTitle
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  // Check if channel is an official label or topic channel
  const normalizedChannel = channelTitle.toLowerCase().trim();
  const isOfficialCandidate =
    KNOWN_OFFICIAL_CHANNELS.some((ch) => normalizedChannel.includes(ch)) ||
    normalizedChannel.endsWith(' - topic') ||
    normalizedChannel.endsWith('vevo') ||
    normalizedChannel.includes('official') ||
    decoded.toLowerCase().includes('official music video') ||
    decoded.toLowerCase().includes('official video');

  // Strip promotional/branding clutter
  let cleaned = decoded
    .replace(/\[\s*(?:Official|Video|Audio|Lyrical|Song|HD|4K|Remix|Full Video|Music Video|Teaser|Promo).*?\]/gi, '')
    .replace(/\(\s*(?:Official|Video|Audio|Lyrical|Song|Full Song|HD|4K|Remix|Full Video|Music Video|Teaser|Promo).*?\)/gi, '')
    .replace(/\|.*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Try splitting by dash "Artist - Title" or "Title - Artist"
  if (cleaned.includes(' - ')) {
    const parts = cleaned.split(' - ');
    if (parts.length >= 2) {
      const part1 = parts[0].trim();
      const part2 = parts.slice(1).join(' - ').trim();
      return {
        artist: part1 || channelTitle,
        title: part2 || cleaned,
        isOfficialCandidate,
      };
    }
  }

  if (cleaned.includes(' : ')) {
    const parts = cleaned.split(' : ');
    if (parts.length >= 2) {
      return {
        title: parts[0].trim(),
        artist: parts[1].trim() || channelTitle,
        isOfficialCandidate,
      };
    }
  }

  const cleanChannel = channelTitle
    .replace(/ - Topic$/i, '')
    .replace(/VEVO$/i, '')
    .trim();

  return {
    title: cleaned || decoded,
    artist: cleanChannel || 'Hindi Artist',
    isOfficialCandidate,
  };
}

/**
 * Check whether a video should be filtered out (non-music, trailers, full movies, etc.)
 */
function isMusicVideo(title: string, durationSeconds: number): boolean {
  const lowerTitle = title.toLowerCase();

  // Filter out if title matches obvious non-music keywords
  for (const term of NON_MUSIC_TERMS) {
    if (lowerTitle.includes(term)) {
      return false;
    }
  }

  // Real music videos typically run between 45 seconds and 18 minutes
  if (durationSeconds > 0 && (durationSeconds < 45 || durationSeconds > 1100)) {
    return false;
  }

  return true;
}

/**
 * Optimizes a user search query specifically for Hindi music discovery
 */
export function buildHindiMusicQuery(rawQuery: string): string {
  const q = rawQuery.trim();
  const lower = q.toLowerCase();

  // Specific query improvements for common search requests
  if (lower === 'hindi songs' || lower === 'hindi song') {
    return 'Top Hindi songs official music video';
  }
  if (lower === 'new hindi songs' || lower === 'new hindi song' || lower === 'latest hindi songs') {
    return 'Latest Hindi songs official music video 2025 2024';
  }
  if (lower === 'hindi romantic songs' || lower === 'romantic hindi songs') {
    return 'Hindi romantic love songs official music video Arijit';
  }
  if (lower === 'hindi party songs' || lower === 'party hindi songs') {
    return 'Hindi Bollywood party dance songs official video';
  }
  if (lower === 'hindi sad songs' || lower === 'sad hindi songs') {
    return 'Hindi sad emotional songs official video';
  }
  if (lower === 'hindi classics' || lower === 'hindi old songs' || lower === '90s hindi songs') {
    return '90s Bollywood Hindi golden classic songs official';
  }

  // If query doesn't specify Hindi or song, add Hindi context to avoid random international results
  if (!lower.includes('hindi') && !lower.includes('bollywood') && !lower.includes('song') && !lower.includes('gaana')) {
    return `${q} Hindi song`;
  }

  return q;
}

class YouTubeSearchService {
  /**
   * Search YouTube videos with smart filtering, caching, and official-first ranking
   */
  async searchVideos(params: YouTubeSearchParams & { order?: 'relevance' | 'date' | 'viewCount' }): Promise<YouTubeNormalizedItem[]> {
    const {
      query,
      maxResults = 15,
      channelId,
      language = YOUTUBE_CONFIG.DEFAULT_LANGUAGE,
      regionCode = YOUTUBE_CONFIG.DEFAULT_REGION,
      videoCategoryId = YOUTUBE_CONFIG.MUSIC_CATEGORY_ID,
      order = 'relevance',
    } = params;

    if (!query || query.trim().length === 0) {
      return [];
    }

    const optimizedQuery = buildHindiMusicQuery(query);
    const cacheKey = `yt_search_${optimizedQuery.toLowerCase()}_${order}_${maxResults}`;

    // 1. Check cache first to save quota
    const cached = getFromCache<YouTubeNormalizedItem[]>(cacheKey);
    if (cached && cached.length > 0) {
      return cached;
    }

    const apiKey = YOUTUBE_CONFIG.getApiKey();
    if (!YOUTUBE_CONFIG.isConfigured()) {
      return [];
    }

    try {
      // 2. Perform search request
      const searchUrl = new URL(`${YOUTUBE_CONFIG.BASE_URL}/search`);
      searchUrl.searchParams.set('part', 'snippet');
      searchUrl.searchParams.set('type', 'video');
      searchUrl.searchParams.set('q', optimizedQuery);
      searchUrl.searchParams.set('maxResults', String(Math.min(maxResults + 5, 30))); // fetch slightly more to account for filtering
      searchUrl.searchParams.set('regionCode', regionCode);
      searchUrl.searchParams.set('relevanceLanguage', language);
      searchUrl.searchParams.set('order', order);
      if (videoCategoryId) searchUrl.searchParams.set('videoCategoryId', videoCategoryId);
      if (channelId) searchUrl.searchParams.set('channelId', channelId);
      searchUrl.searchParams.set('key', apiKey);

      const searchRes = await fetch(searchUrl.toString());
      if (!searchRes.ok) {
        return [];
      }

      const searchData = await searchRes.json();
      const items = searchData.items || [];
      const videoIds = items.map((it: any) => it.id?.videoId).filter(Boolean);

      if (videoIds.length === 0) {
        return [];
      }

      // 3. Fetch detailed metadata (contentDetails for duration & high-res snippet)
      const detailsUrl = new URL(`${YOUTUBE_CONFIG.BASE_URL}/videos`);
      detailsUrl.searchParams.set('part', 'contentDetails,snippet');
      detailsUrl.searchParams.set('id', videoIds.join(','));
      detailsUrl.searchParams.set('key', apiKey);

      const detailsRes = await fetch(detailsUrl.toString());
      const detailsMap: Record<string, any> = {};

      if (detailsRes.ok) {
        const detailsData = await detailsRes.json();
        (detailsData.items || []).forEach((item: any) => {
          detailsMap[item.id] = item;
        });
      }

      // 4. Normalize, filter non-music, and rank official sources
      const parsedItems: (YouTubeNormalizedItem & { isOfficial: boolean })[] = [];

      for (const item of items) {
        const videoId = item.id?.videoId;
        if (!videoId) continue;

        const detail = detailsMap[videoId] || item;
        const snippet = detail.snippet || item.snippet || {};
        const contentDetails = detail.contentDetails || {};

        const durationSeconds = parseISO8601Duration(contentDetails.duration);
        const rawTitle = snippet.title || '';

        // Filter out non-music items (trailers, full movies, 2-hour dj sets, shorts)
        if (!isMusicVideo(rawTitle, durationSeconds)) {
          continue;
        }

        const { title, artist, isOfficialCandidate } = parseYouTubeMusicTitle(
          rawTitle,
          snippet.channelTitle || 'YouTube Music'
        );

        // Best available thumbnail
        const thumbnail =
          snippet.thumbnails?.maxres?.url ||
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.default?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

        parsedItems.push({
          id: `yt_${videoId}`,
          title,
          artist,
          channelName: snippet.channelTitle || 'YouTube Creator',
          thumbnail,
          videoId,
          publishedAt: snippet.publishedAt || new Date().toISOString(),
          duration: durationSeconds,
          source: 'youtube',
          isOfficial: isOfficialCandidate,
        });
      }

      // 5. Sort items to prioritize official artist channels & labels first
      parsedItems.sort((a, b) => {
        if (a.isOfficial && !b.isOfficial) return -1;
        if (!a.isOfficial && b.isOfficial) return 1;
        return 0;
      });

      const finalItems = parsedItems.slice(0, maxResults).map(({ isOfficial, ...item }) => item);

      // 6. Save in cache
      if (finalItems.length > 0) {
        setInCache(cacheKey, finalItems);
      }

      return finalItems;
    } catch (err) {
      console.warn('[NEXA MUSIC] YouTube Search error:', err);
      return [];
    }
  }

  /**
   * Fetch dynamically populated New Releases (prioritizing recent uploads from official labels)
   */
  async getNewReleases(limit: number = 10): Promise<YouTubeNormalizedItem[]> {
    const cacheKey = `yt_category_new_releases_${limit}`;
    const cached = getFromCache<YouTubeNormalizedItem[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    const results = await this.searchVideos({
      query: 'New Hindi song official music video 2025 2024 T-Series Zee Sony',
      order: 'date',
      maxResults: limit,
    });

    if (results.length > 0) {
      setInCache(cacheKey, results);
    }
    return results;
  }

  /**
   * Fetch dynamically populated Trending Hits
   */
  async getTrendingHits(limit: number = 10): Promise<YouTubeNormalizedItem[]> {
    const cacheKey = `yt_category_trending_${limit}`;
    const cached = getFromCache<YouTubeNormalizedItem[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    const results = await this.searchVideos({
      query: 'Trending Hindi songs top hits official video',
      order: 'relevance',
      maxResults: limit,
    });

    if (results.length > 0) {
      setInCache(cacheKey, results);
    }
    return results;
  }

  /**
   * Fetch dynamically populated category songs by category ID
   */
  async getCategorySongs(categoryId: string, limit: number = 12): Promise<YouTubeNormalizedItem[]> {
    const cacheKey = `yt_category_${categoryId}_${limit}`;
    const cached = getFromCache<YouTubeNormalizedItem[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    let query = 'Top Hindi songs official video';
    let order: 'relevance' | 'date' = 'relevance';

    switch (categoryId) {
      case 'new-releases':
        return this.getNewReleases(limit);
      case 'trending':
        return this.getTrendingHits(limit);
      case 'bollywood':
        query = 'Bollywood romantic Hindi songs official video Arijit Pritam';
        break;
      case 'sufi':
        query = 'Hindi Sufi soulful spiritual songs official music video';
        break;
      case 'party':
        query = 'Bollywood dance party Hindi songs official music video';
        break;
      case 'retro':
        query = '90s Bollywood Hindi golden classic songs official HD';
        break;
      case 'indie':
        query = 'Hindi indie acoustic pop songs official music video';
        break;
      case 'lofi':
        query = 'Hindi lo-fi chill peaceful songs official';
        break;
      default:
        query = `Hindi ${categoryId} songs official music video`;
        break;
    }

    const results = await this.searchVideos({
      query,
      order,
      maxResults: limit,
    });

    if (results.length > 0) {
      setInCache(cacheKey, results);
    }
    return results;
  }
}

export const youtubeSearchService = new YouTubeSearchService();
