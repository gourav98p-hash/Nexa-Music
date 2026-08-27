import React, { useState } from 'react';
import { Heart, Clock, Play, Shuffle, LayoutGrid, List, Trash2, Sparkles, Music } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { SongCard } from '../cards/SongCard';
import { TVEmptyState } from '../common/EmptyState';

interface FavoritesViewProps {
  initialTab?: 'favorites' | 'recent';
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({ initialTab = 'favorites' }) => {
  const {
    favorites,
    recentlyPlayed,
    clearRecentlyPlayed,
    playSongList,
    setActiveSection
  } = usePlayer();

  const [activeTab, setActiveTab] = useState<'favorites' | 'recent'>(initialTab);
  const [viewMode, setViewMode] = useState<'row' | 'grid'>('row');

  const currentSongs = activeTab === 'favorites' ? favorites : recentlyPlayed;

  const handlePlayAll = () => {
    if (currentSongs.length > 0) {
      playSongList(currentSongs, 0);
    }
  };

  const handleShuffleAll = () => {
    if (currentSongs.length > 0) {
      const shuffled = [...currentSongs].sort(() => Math.random() - 0.5);
      playSongList(shuffled, 0);
    }
  };

  return (
    <div className="p-6 sm:p-10 space-y-6 pb-36 sm:pb-44 max-w-7xl mx-auto">
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/70 p-6 rounded-3xl border border-slate-800 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-3">
            {activeTab === 'favorites' ? (
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
                <Heart size={22} className="fill-rose-400" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-sky-500/20 border border-sky-500/40 text-sky-400 flex items-center justify-center shrink-0">
                <Clock size={22} />
              </div>
            )}

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-2">
                <span>{activeTab === 'favorites' ? 'Favorite Tracks' : 'Recently Played'}</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {activeTab === 'favorites'
                  ? `${favorites.length} saved track${favorites.length === 1 ? '' : 's'} stored locally in your library`
                  : `${recentlyPlayed.length} track${recentlyPlayed.length === 1 ? '' : 's'} recently played on TV (up to 30 tracks)`}
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {currentSongs.length > 0 && (
            <>
              <button
                type="button"
                tabIndex={0}
                onClick={handlePlayAll}
                className="tv-card-focus flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-base shadow-lg shadow-sky-500/20"
              >
                <Play size={18} className="fill-current ml-0.5" />
                <span>Play All</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={handleShuffleAll}
                className="tv-card-focus flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700"
              >
                <Shuffle size={18} className="text-sky-400" />
                <span>Shuffle</span>
              </button>
            </>
          )}

          {activeTab === 'recent' && recentlyPlayed.length > 0 && (
            <button
              type="button"
              tabIndex={0}
              onClick={clearRecentlyPlayed}
              className="tv-card-focus flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/80 font-bold text-sm"
              title="Clear playback history"
            >
              <Trash2 size={16} />
              <span>Clear</span>
            </button>
          )}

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

      {/* Tabs Switcher */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          tabIndex={0}
          onClick={() => setActiveTab('favorites')}
          className={`tv-card-focus flex items-center gap-2.5 px-6 py-3 rounded-2xl font-black text-sm sm:text-base border transition-all ${
            activeTab === 'favorites'
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-950/60'
              : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800'
          }`}
        >
          <Heart size={18} className={activeTab === 'favorites' ? 'fill-current' : 'text-rose-400'} />
          <span>Favorites</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
            activeTab === 'favorites' ? 'bg-slate-950/40 text-white' : 'bg-slate-800 text-slate-400'
          }`}>
            {favorites.length}
          </span>
        </button>

        <button
          type="button"
          tabIndex={0}
          onClick={() => setActiveTab('recent')}
          className={`tv-card-focus flex items-center gap-2.5 px-6 py-3 rounded-2xl font-black text-sm sm:text-base border transition-all ${
            activeTab === 'recent'
              ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-lg shadow-sky-950/60'
              : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800'
          }`}
        >
          <Clock size={18} className={activeTab === 'recent' ? 'text-slate-950' : 'text-sky-400'} />
          <span>Recently Played</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
            activeTab === 'recent' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
          }`}>
            {recentlyPlayed.length}
          </span>
        </button>
      </div>

      {/* Main Content Area */}
      {currentSongs.length === 0 ? (
        activeTab === 'favorites' ? (
          <TVEmptyState
            title="No Favorite Songs Yet"
            subtitle="Click the heart icon on any song card, bottom player, or full-screen TV view to save it here for quick access."
            icon="heart"
            actionLabel="Discover Songs"
            onAction={() => setActiveSection('songs')}
          />
        ) : (
          <TVEmptyState
            title="No Recently Played Songs"
            subtitle="Songs will automatically appear here once you begin listening on NEXA MUSIC."
            icon="music"
            actionLabel="Browse Music"
            onAction={() => setActiveSection('home')}
          />
        )
      ) : viewMode === 'row' ? (
        <div className="space-y-2.5">
          {currentSongs.map((song, idx) => (
            <SongCard
              key={`${activeTab}-${song.id}-${idx}`}
              song={song}
              songList={currentSongs}
              index={idx}
              layout="row"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {currentSongs.map((song, idx) => (
            <SongCard
              key={`${activeTab}-${song.id}-${idx}`}
              song={song}
              songList={currentSongs}
              index={idx}
              layout="grid"
            />
          ))}
        </div>
      )}
    </div>
  );
};
