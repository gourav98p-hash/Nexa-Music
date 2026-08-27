// Lightweight fallback placeholder images (SVG Data URIs) for TV browsers and slow connections
import React from 'react';

export const DEFAULT_SONG_ARTWORK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%230f172a'/%3E%3Ccircle cx='150' cy='150' r='90' fill='%231e293b'/%3E%3Cpath d='M135 110v55a25 25 0 1 0 15 23v-48h40v-30h-55z' fill='%2338bdf8'/%3E%3C/svg%3E";

export const DEFAULT_ARTIST_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%230f172a'/%3E%3Ccircle cx='150' cy='120' r='50' fill='%231e293b'/%3E%3Cpath d='M70 250c0-45 35-80 80-80s80 35 80 80z' fill='%231e293b'/%3E%3Ccircle cx='150' cy='120' r='40' fill='%2338bdf8' opacity='0.3'/%3E%3C/svg%3E";

export const DEFAULT_ALBUM_ARTWORK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%230f172a'/%3E%3Ccircle cx='150' cy='150' r='100' fill='%231e293b' stroke='%23334155' stroke-width='4'/%3E%3Ccircle cx='150' cy='150' r='60' fill='%230f172a' stroke='%23475569' stroke-width='2'/%3E%3Ccircle cx='150' cy='150' r='20' fill='%2338bdf8'/%3E%3C/svg%3E";

export const handleImageError = (
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallbackType: 'song' | 'artist' | 'album' = 'song'
) => {
  const target = e.currentTarget;
  const fallback =
    fallbackType === 'artist'
      ? DEFAULT_ARTIST_IMAGE
      : fallbackType === 'album'
      ? DEFAULT_ALBUM_ARTWORK
      : DEFAULT_SONG_ARTWORK;

  if (target.src !== fallback) {
    target.src = fallback;
  }
};
