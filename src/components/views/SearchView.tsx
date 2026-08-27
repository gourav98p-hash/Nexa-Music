import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Delete, Sparkles, Music, Users, Disc, Filter, Youtube, Radio, CornerDownLeft, Loader2 } from 'lucide-react';
import { Song, Artist, Album, GenreCategory } from '../../types/music';
import { musicService } from '../../services/musicService';
import { SongCard } from '../cards/SongCard';
import { ArtistCard } from '../cards/ArtistCard';
import { AlbumCard } from '../cards/AlbumCard';
import { TVEmptyState } from '../common/EmptyState';

const KEYPAD_ROWS = [
  ['A', 'B', 'C', 'D', 'E', 'F', '1', '2', '3'],
  ['G', 'H', 'I', 'J', 'K', 'L', '4', '5', '6'],
  ['M', 'N', 'O', 'P', 'Q', 'R', '7', '8', '9'],
  ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0'],
];

const SUGGESTED_QUERIES = [
  'Hindi songs',
  'New Hindi songs',
  'Hindi romantic songs',
  'Hindi party songs',
  'Hindi sad songs',
  'Hindi classics',
  'Arijit Singh',
  'Shreya Ghoshal',
];

export const SearchView: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [executedQuery, setExecutedQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'catalog' | 'youtube'>('all');
  const [genres, setGenres] = useState<GenreCategory[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [results, setResults] = useState<{ songs: Song[]; artists: Artist[]; albums: Album[] }>({
    songs: [],
    artists: [],
    albums: [],
  });
  const [showKeypad, setShowKeypad] = useState<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    musicService.getGenres().then(setGenres);
  }, []);

  const performSearch = useCallback(async (searchQuery: string, genre: string = selectedGenre) => {
    const trimmed = searchQuery.trim();
    setIsSearching(true);
    setExecutedQuery(trimmed);

    try {
      const searchRes = await musicService.search(trimmed, genre);
      setResults(searchRes);
    } catch (err) {
      console.warn('[NEXA MUSIC] Search error:', err);
    } finally {
      setIsSearching(false);
    }
  }, [selectedGenre]);

  // Initial load
  useEffect(() => {
    performSearch('', selectedGenre);
  }, [selectedGenre, performSearch]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query, selectedGenre);
  };

  const handleKeypadPress = (char: string) => {
    setQuery(prev => prev + char);
  };

  const handleBackspace = () => {
    setQuery(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setQuery('');
    performSearch('', selectedGenre);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleQuickSearch = (quickQ: string) => {
    setQuery(quickQ);
    performSearch(quickQ, selectedGenre);
  };

  const filteredSongs = results.songs.filter(song => {
    if (sourceFilter === 'youtube') return song.source === 'youtube';
    if (sourceFilter === 'catalog') return song.source !== 'youtube';
    return true;
  });

  const hasResults =
    filteredSongs.length > 0 || results.artists.length > 0 || results.albums.length > 0;

  return (
    <div className="p-6 sm:p-10 space-y-8 pb-36 sm:pb-44">
      {/* Top Search Controls */}
      <div className="space-y-4 max-w-4xl mx-auto">
        <form onSubmit={handleFormSubmit} className="relative flex items-center gap-3">
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-5 text-sky-400">
              {isSearching ? <Loader2 size={24} className="animate-spin text-sky-400" /> : <Search size={24} />}
            </div>

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Hindi songs, artists, soundtracks, or lyrics..."
              className="tv-card-focus w-full pl-14 pr-24 py-4 sm:py-5 rounded-2xl bg-slate-900/90 border-2 border-slate-700 text-slate-100 placeholder-slate-500 font-bold text-lg sm:text-xl shadow-xl focus:border-sky-400"
            />

            {query && (
              <button
                type="button"
                tabIndex={0}
                onClick={handleClear}
                className="tv-card-focus absolute right-4 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
                title="Clear Search"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <button
            type="submit"
            tabIndex={0}
            className="tv-card-focus flex items-center gap-2 px-6 sm:px-8 py-4 sm:py-5 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-base sm:text-lg shadow-xl shadow-sky-500/20 shrink-0 transition-all"
          >
            <Search size={20} className="fill-current stroke-[3]" />
            <span>Search</span>
          </button>
        </form>

        {/* Quick Suggested Hindi Music Searches */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs">
          <span className="text-slate-400 font-bold shrink-0 flex items-center gap-1">
            <Sparkles size={13} className="text-amber-400" />
            <span>Popular:</span>
          </span>
          {SUGGESTED_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              tabIndex={0}
              onClick={() => handleQuickSearch(sq)}
              className="tv-card-focus shrink-0 px-3 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 active:bg-sky-500 active:text-slate-950 text-slate-300 font-semibold border border-slate-700/80 transition-colors"
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Source and Genre Filter Rail */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Source filter tabs */}
            <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                tabIndex={0}
                onClick={() => setSourceFilter('all')}
                className={`tv-card-focus px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  sourceFilter === 'all'
                    ? 'bg-sky-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Sources
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={() => setSourceFilter('catalog')}
                className={`tv-card-focus px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  sourceFilter === 'catalog'
                    ? 'bg-sky-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Radio size={12} />
                <span>TV Library</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={() => setSourceFilter('youtube')}
                className={`tv-card-focus px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  sourceFilter === 'youtube'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Youtube size={12} className="fill-current text-red-400" />
                <span>YouTube</span>
              </button>
            </div>

            {/* Genre chips */}
            <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-md">
              <div className="flex items-center gap-1 text-xs font-bold text-slate-400 shrink-0 mr-1">
                <Filter size={14} className="text-sky-400" />
                <span>Genre:</span>
              </div>
              {genres.map((g) => {
                const isActive = selectedGenre === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedGenre(g.id);
                      performSearch(query, g.id);
                    }}
                    className={`tv-card-focus shrink-0 px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm border transition-all ${
                      isActive
                        ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-md'
                        : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            tabIndex={0}
            onClick={() => setShowKeypad(!showKeypad)}
            className="tv-card-focus text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white shrink-0"
          >
            {showKeypad ? 'Hide TV Keypad ▲' : 'Show TV Keypad ▼'}
          </button>
        </div>

        {/* TV Virtual Keypad for Remotes */}
        {showKeypad && (
          <div className="bg-slate-950/80 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between mb-3 text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-sky-400" />
                <span>TV Remote Virtual Keypad</span>
              </span>
              <span>Navigate with D-Pad & press OK</span>
            </div>

            <div className="space-y-2">
              {KEYPAD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-9 gap-1.5 sm:gap-2">
                  {row.map((char) => (
                    <button
                      key={char}
                      type="button"
                      tabIndex={0}
                      onClick={() => handleKeypadPress(char)}
                      className="tv-card-focus h-10 sm:h-12 rounded-xl bg-slate-855 hover:bg-sky-500 hover:text-slate-950 active:bg-sky-600 text-slate-200 font-black text-sm sm:text-base border border-slate-700/80 shadow transition-all"
                    >
                      {char}
                    </button>
                  ))}
                </div>
              ))}

              {/* Action keys: Space, Backspace, Submit Search, Clear */}
              <div className="grid grid-cols-6 gap-2 pt-1">
                <button
                  type="button"
                  tabIndex={0}
                  onClick={() => handleKeypadPress(' ')}
                  className="tv-card-focus col-span-2 h-10 sm:h-12 rounded-xl bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-bold text-xs sm:text-sm border border-slate-700 flex items-center justify-center gap-2"
                >
                  <span>SPACE</span>
                </button>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={handleBackspace}
                  className="tv-card-focus h-10 sm:h-12 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold text-xs sm:text-sm border border-slate-700 flex items-center justify-center gap-1.5"
                >
                  <Delete size={16} />
                  <span>BACKSPACE</span>
                </button>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={() => performSearch(query, selectedGenre)}
                  className="tv-card-focus col-span-2 h-10 sm:h-12 rounded-xl bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white font-black text-xs sm:text-sm border border-sky-400/40 flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <CornerDownLeft size={16} />
                  <span>SUBMIT SEARCH</span>
                </button>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={handleClear}
                  className="tv-card-focus h-10 sm:h-12 rounded-xl bg-rose-950/40 hover:bg-rose-500 hover:text-slate-950 text-rose-300 font-bold text-xs sm:text-sm border border-rose-800 flex items-center justify-center gap-1.5"
                >
                  <X size={16} />
                  <span>CLEAR</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results or Empty State */}
      {!hasResults && !isSearching ? (
        <TVEmptyState
          title="No Matching Music Found"
          subtitle={`No tracks, artists, or soundtracks matching "${executedQuery || query}". Try searching for songs, artists, or genres.`}
          icon="search"
          actionLabel="Clear Search Filter"
          onAction={handleClear}
        />
      ) : (
        <div className="space-y-10 max-w-7xl mx-auto">
          {/* Songs Section */}
          {filteredSongs.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2.5">
                  <Music size={22} className="text-sky-400" />
                  <span>Songs ({filteredSongs.length})</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSongs.map((song, idx) => (
                  <SongCard key={song.id} song={song} songList={filteredSongs} index={idx} layout="row" />
                ))}
              </div>
            </section>
          )}

          {/* Artists Section */}
          {results.artists.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2.5">
                  <Users size={22} className="text-pink-400" />
                  <span>Artists ({results.artists.length})</span>
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.artists.map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </div>
            </section>
          )}

          {/* Albums Section */}
          {results.albums.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2.5">
                  <Disc size={22} className="text-purple-400" />
                  <span>Soundtracks & Albums ({results.albums.length})</span>
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
                {results.albums.map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
