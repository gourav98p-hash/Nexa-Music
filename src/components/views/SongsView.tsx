import React, { useState, useEffect } from 'react';
import { Play, Shuffle, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { Song, GenreCategory } from '../../types/music';
import { musicService } from '../../services/musicService';
import { usePlayer } from '../../context/PlayerContext';
import { SongCard } from '../cards/SongCard';
import { TVLoadingSkeleton } from '../common/LoadingSkeleton';

type SortOption = 'default' | 'title' | 'artist' | 'duration' | 'year';

export const SongsView: React.FC = () => {
  const { playSongList, selectedCategory, setSelectedCategory } = usePlayer();
  const [songs, setSongs] = useState<Song[]>([]);
  const [genres, setGenres] = useState<GenreCategory[]>([]);
  const [activeGenre, setActiveGenre] = useState<string>(selectedCategory || 'all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [viewMode, setViewMode] = useState<'grid' | 'row'>('row');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (selectedCategory) {
      setActiveGenre(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    musicService.getGenres().then(setGenres);
  }, []);

  // Fetch songs dynamically based on selected genre / category
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);

    musicService.getSongsByGenre(activeGenre).then((loadedSongs) => {
      if (!isCancelled) {
        setSongs(loadedSongs);
        setLoading(false);
      }
    }).catch(() => {
      if (!isCancelled) {
        setLoading(false);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [activeGenre]);

  const handleCategoryChange = (genreId: string) => {
    setActiveGenre(genreId);
    setSelectedCategory(genreId);
  };

  const sortedSongs = [...songs].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
    if (sortBy === 'duration') return b.duration - a.duration;
    if (sortBy === 'year') return b.releaseYear - a.releaseYear;
    return 0;
  });

  const handleShuffleAll = () => {
    const shuffled = [...sortedSongs].sort(() => Math.random() - 0.5);
    playSongList(shuffled, 0);
  };

  const currentGenreName = genres.find(g => g.id === activeGenre)?.name || 'All Music';

  return (
    <div className="p-6 sm:p-10 space-y-6 pb-36 sm:pb-44 max-w-7xl mx-auto">
      {/* Header & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-3">
            <span>{currentGenreName}</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {sortedSongs.length} curated tracks ready for instant TV playback
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            tabIndex={0}
            onClick={() => playSongList(sortedSongs, 0)}
            disabled={sortedSongs.length === 0}
            className="tv-card-focus flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-base shadow-lg shadow-sky-500/20 disabled:opacity-50"
          >
            <Play size={18} className="fill-current ml-0.5" />
            <span>Play All</span>
          </button>

          <button
            type="button"
            tabIndex={0}
            onClick={handleShuffleAll}
            disabled={sortedSongs.length === 0}
            className="tv-card-focus flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700 disabled:opacity-50"
          >
            <Shuffle size={18} className="text-sky-400" />
            <span>Shuffle</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              type="button"
              tabIndex={0}
              onClick={() => setViewMode('row')}
              className={`p-2 rounded-xl transition-colors ${
                viewMode === 'row' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="List View"
            >
              <List size={20} />
            </button>
            <button
              type="button"
              tabIndex={0}
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition-colors ${
                viewMode === 'grid' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Genre filter buttons */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
          {genres.map((genre) => {
            const isActive = activeGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                tabIndex={0}
                onClick={() => handleCategoryChange(genre.id)}
                className={`tv-card-focus shrink-0 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border transition-all ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-md'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>

        {/* Sort dropdown buttons */}
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <ArrowUpDown size={14} className="text-sky-400" />
          <span>Sort:</span>
          {(['default', 'title', 'year', 'duration'] as SortOption[]).map((opt) => (
            <button
              key={opt}
              type="button"
              tabIndex={0}
              onClick={() => setSortBy(opt)}
              className={`tv-card-focus px-3 py-1.5 rounded-lg uppercase tracking-wider ${
                sortBy === opt
                  ? 'bg-slate-800 text-sky-400 border border-sky-500/40'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Song List / Grid Display */}
      {loading ? (
        <TVLoadingSkeleton count={8} type={viewMode === 'row' ? 'row' : 'card'} />
      ) : sortedSongs.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-slate-900/40 rounded-3xl border border-slate-800">
          <p className="text-lg font-bold text-slate-300">No songs found in this category</p>
          <p className="text-sm mt-1">Try selecting another genre or searching above.</p>
        </div>
      ) : viewMode === 'row' ? (
        <div className="space-y-2.5">
          {sortedSongs.map((song, idx) => (
            <SongCard
              key={song.id}
              song={song}
              songList={sortedSongs}
              index={idx}
              layout="row"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {sortedSongs.map((song, idx) => (
            <SongCard
              key={song.id}
              song={song}
              songList={sortedSongs}
              index={idx}
              layout="grid"
            />
          ))}
        </div>
      )}
    </div>
  );
};
