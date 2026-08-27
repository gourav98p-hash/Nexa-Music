import React from 'react';
import { Play, Plus, Check, Volume2, Youtube, Heart } from 'lucide-react';
import { Song } from '../../types/music';
import { usePlayer } from '../../context/PlayerContext';
import { formatTime } from '../../utils/formatters';
import { handleImageError } from '../../utils/imageUtils';

interface SongCardProps {
  song: Song;
  songList?: Song[];
  index?: number;
  layout?: 'grid' | 'row';
}

export const SongCard: React.FC<SongCardProps> = ({
  song,
  songList,
  index,
  layout = 'grid'
}) => {
  const {
    currentSong,
    isPlaying,
    playSong,
    playSongList,
    addToQueue,
    queue,
    isFavorite,
    toggleFavorite
  } = usePlayer();

  const isCurrent = currentSong?.id === song.id;
  const inQueue = queue.some(s => s.id === song.id);
  const isFav = isFavorite(song.id);

  const handlePlay = () => {
    if (songList && songList.length > 0 && typeof index === 'number') {
      playSongList(songList, index);
    } else {
      playSong(song);
    }
  };

  const handleAddToQueue = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(song);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(song);
  };

  if (layout === 'row') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handlePlay}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePlay();
          }
        }}
        className={`tv-card-focus group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl transition-all cursor-pointer border ${
          isCurrent
            ? 'bg-sky-950/40 border-sky-500/80 shadow-lg shadow-sky-950/50'
            : 'bg-slate-900/60 hover:bg-slate-850 border-slate-800/80'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          {typeof index === 'number' && (
            <span className="w-8 text-center text-lg font-bold text-slate-500 group-hover:text-slate-200">
              {isCurrent && isPlaying ? (
                <Volume2 size={20} className="text-sky-400 animate-pulse mx-auto" />
              ) : (
                index + 1
              )}
            </span>
          )}

          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 bg-slate-800 border border-slate-700">
            <img
              src={song.artwork}
              alt={song.title}
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, 'song')}
            />
            <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
              isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100'
            }`}>
              <div className="w-8 h-8 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-md">
                <Play size={16} className="fill-current ml-0.5" />
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className={`text-lg sm:text-xl font-bold truncate ${isCurrent ? 'text-sky-400' : 'text-slate-100'}`}>
                {song.title}
              </h4>
              {song.source === 'youtube' && (
                <span className="text-[10px] sm:text-xs font-black uppercase px-2 py-0.5 rounded bg-red-600/90 text-white flex items-center gap-1 shrink-0 shadow-sm">
                  <Youtube size={12} className="fill-current" />
                  <span>YouTube</span>
                </span>
              )}
              {song.isNew && (
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
                  New
                </span>
              )}
            </div>
            {song.titleHindi && (
              <p className="text-sm font-medium text-slate-300 truncate">
                {song.titleHindi}
              </p>
            )}
            <p className="text-sm text-slate-400 truncate">
              {song.artist} • <span className="text-slate-500">{song.album}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-4">
          <span className="text-sm font-semibold text-slate-400 hidden sm:inline">
            {formatTime(song.duration)}
          </span>

          {/* Favorite Toggle Button */}
          <button
            type="button"
            tabIndex={0}
            onClick={handleToggleFavorite}
            title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            className={`tv-card-focus p-2.5 rounded-xl border transition-all ${
              isFav
                ? 'bg-rose-950/60 border-rose-500/60 text-rose-400 hover:bg-rose-900/60'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/30'
            }`}
          >
            <Heart size={18} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
          </button>

          {/* Queue Button */}
          <button
            type="button"
            tabIndex={0}
            onClick={handleAddToQueue}
            title="Add to TV Queue"
            aria-label="Add to TV Queue"
            className="tv-card-focus p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-slate-600 text-slate-300 hover:text-white border border-slate-700 transition-all"
          >
            {inQueue ? <Check size={18} className="text-emerald-400" /> : <Plus size={18} />}
          </button>
        </div>
      </div>
    );
  }

  // Grid Layout for TV Rails and Carousels
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handlePlay}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
      }}
      className={`tv-card-focus group relative flex flex-col p-4 rounded-2xl transition-all cursor-pointer border ${
        isCurrent
          ? 'bg-slate-900 border-sky-500/90 shadow-xl shadow-sky-950/60'
          : 'bg-slate-900/80 hover:bg-slate-850 border-slate-800'
      }`}
    >
      {/* Thumbnail artwork */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-800 border border-slate-700/60 mb-3.5">
        <img
          src={song.artwork}
          alt={song.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => handleImageError(e, 'song')}
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {song.source === 'youtube' && (
            <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-red-600 text-white shadow-md flex items-center gap-1">
              <Youtube size={12} className="fill-current" />
              <span>YouTube</span>
            </span>
          )}
          {song.isNew && (
            <span className="text-xs font-black uppercase px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 shadow-md">
              New
            </span>
          )}
          {song.isTrending && !song.isNew && (
            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shadow-md">
              Trending
            </span>
          )}
        </div>

        {/* Top-Right Favorite Heart Badge/Button */}
        <button
          type="button"
          tabIndex={0}
          onClick={handleToggleFavorite}
          title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
          aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
          className={`tv-card-focus absolute top-2.5 right-2.5 z-10 p-2 rounded-xl backdrop-blur-md border transition-all ${
            isFav
              ? 'bg-rose-950/80 border-rose-500/60 text-rose-400'
              : 'bg-black/60 border-white/20 text-slate-300 hover:text-rose-400 opacity-90 group-hover:opacity-100'
          }`}
        >
          <Heart size={15} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
        </button>

        <div className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-md text-xs font-bold text-slate-200">
          {formatTime(song.duration)}
        </div>

        {/* TV Play action badge */}
        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
          isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100'
        }`}>
          <div className="w-14 h-14 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-xl transform transition-transform group-hover:scale-110">
            <Play size={26} className="fill-current ml-1" />
          </div>
        </div>
      </div>

      {/* Song Metadata */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h4 className={`text-lg font-bold truncate leading-snug ${isCurrent ? 'text-sky-400' : 'text-slate-100'}`}>
            {song.title}
          </h4>
          {song.titleHindi && (
            <p className="text-sm font-medium text-slate-300 truncate">
              {song.titleHindi}
            </p>
          )}
          <p className="text-sm text-slate-400 truncate mt-0.5">
            {song.artist}
          </p>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/80 text-xs font-semibold text-slate-400">
          <span className="truncate max-w-[110px]">{song.album}</span>
          
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={0}
              onClick={handleToggleFavorite}
              title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
              aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
              className={`tv-card-focus p-1.5 rounded-lg border transition-all ${
                isFav
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border-slate-700'
              }`}
            >
              <Heart size={14} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
            </button>

            <button
              type="button"
              tabIndex={0}
              onClick={handleAddToQueue}
              title="Add to queue"
              aria-label="Add to queue"
              className="tv-card-focus p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-sky-400 border border-slate-700"
            >
              {inQueue ? <Check size={14} className="text-emerald-400" /> : <Plus size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
