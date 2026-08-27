import { Song } from '../types/music';

const FAVORITES_KEY = 'nexa_music_favorites_v1';
const RECENTLY_PLAYED_KEY = 'nexa_music_recently_played_v1';
const MAX_RECENTLY_PLAYED = 30;

/**
 * Validates whether an object matches minimum required Song schema
 */
function isValidSong(item: any): item is Song {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.title === 'string' &&
    typeof item.artist === 'string' &&
    typeof item.artwork === 'string'
  );
}

/**
 * Safe local storage wrapper with fallback handling
 */
export const storageService = {
  getFavorites(): Song[] {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(isValidSong);
      }
      return [];
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to load favorites from localStorage:', err);
      return [];
    }
  },

  saveFavorites(songs: Song[]): void {
    try {
      const sanitized = songs.filter(isValidSong);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(sanitized));
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to save favorites to localStorage:', err);
    }
  },

  isFavorite(songId: string): boolean {
    const list = this.getFavorites();
    return list.some(s => s.id === songId);
  },

  toggleFavorite(song: Song): { isFav: boolean; updatedFavorites: Song[] } {
    if (!isValidSong(song)) {
      const current = this.getFavorites();
      return { isFav: false, updatedFavorites: current };
    }

    const current = this.getFavorites();
    const existingIndex = current.findIndex(s => s.id === song.id);
    let updated: Song[];
    let isFav = false;

    if (existingIndex >= 0) {
      // Remove from favorites
      updated = current.filter((_, idx) => idx !== existingIndex);
      isFav = false;
    } else {
      // Add to beginning of favorites
      updated = [song, ...current];
      isFav = true;
    }

    this.saveFavorites(updated);
    return { isFav, updatedFavorites: updated };
  },

  getRecentlyPlayed(): Song[] {
    try {
      const raw = localStorage.getItem(RECENTLY_PLAYED_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(isValidSong).slice(0, MAX_RECENTLY_PLAYED);
      }
      return [];
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to load recently played from localStorage:', err);
      return [];
    }
  },

  saveRecentlyPlayed(songs: Song[]): void {
    try {
      const sanitized = songs.filter(isValidSong).slice(0, MAX_RECENTLY_PLAYED);
      localStorage.setItem(RECENTLY_PLAYED_KEY, JSON.stringify(sanitized));
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to save recently played to localStorage:', err);
    }
  },

  addToRecentlyPlayed(song: Song): Song[] {
    if (!isValidSong(song)) return this.getRecentlyPlayed();

    const current = this.getRecentlyPlayed();
    // Remove if already exists to push to the very top (avoid duplicates)
    const filtered = current.filter(s => s.id !== song.id);
    const updated = [song, ...filtered].slice(0, MAX_RECENTLY_PLAYED);

    this.saveRecentlyPlayed(updated);
    return updated;
  },

  clearRecentlyPlayed(): void {
    try {
      localStorage.removeItem(RECENTLY_PLAYED_KEY);
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to clear recently played:', err);
    }
  },

  clearFavorites(): void {
    try {
      localStorage.removeItem(FAVORITES_KEY);
    } catch (err) {
      console.warn('[NEXA MUSIC] Failed to clear favorites:', err);
    }
  }
};
