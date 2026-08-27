import React from 'react';
import { ListMusic, Trash2, Play, Volume2, Plus } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { formatTime } from '../../utils/formatters';
import { handleImageError } from '../../utils/imageUtils';
import { TVEmptyState } from '../common/EmptyState';

export const QueueDrawer: React.FC = () => {
  const {
    queue,
    queueIndex,
    currentSong,
    isPlaying,
    playSongList,
    removeFromQueue,
    clearQueue,
    setActiveSection
  } = usePlayer();

  if (queue.length === 0) {
    return (
      <div className="p-6 sm:p-10 pb-36 sm:pb-44 max-w-4xl mx-auto">
        <TVEmptyState
          title="Your Play Queue is Empty"
          subtitle="Add songs, albums, or artists to queue them for continuous TV listening."
          icon="music"
          actionLabel="Browse Songs"
          onAction={() => setActiveSection('songs')}
        />
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 space-y-6 pb-36 sm:pb-44 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <ListMusic size={28} className="text-sky-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-slate-100">
              TV Play Queue
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {queue.length} songs queued • Currently on track {queueIndex + 1}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            tabIndex={0}
            onClick={clearQueue}
            className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800 font-bold text-sm"
          >
            <Trash2 size={16} />
            <span>Clear Queue</span>
          </button>

          <button
            type="button"
            tabIndex={0}
            onClick={() => setActiveSection('songs')}
            className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm"
          >
            <Plus size={16} className="text-sky-400" />
            <span>Add More Songs</span>
          </button>
        </div>
      </div>

      {/* Queue List */}
      <div className="space-y-2.5">
        {queue.map((song, idx) => {
          const isCurrent = idx === queueIndex;

          return (
            <div
              key={`${song.id}-${idx}`}
              role="button"
              tabIndex={0}
              onClick={() => playSongList(queue, idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playSongList(queue, idx);
                }
              }}
              className={`tv-card-focus group flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-sky-950/40 border-sky-500/80 shadow-lg'
                  : 'bg-slate-900/70 hover:bg-slate-850 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="w-8 text-center text-base font-bold text-slate-500">
                  {isCurrent && isPlaying ? (
                    <Volume2 size={18} className="text-sky-400 animate-pulse mx-auto" />
                  ) : (
                    idx + 1
                  )}
                </span>

                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                  <img
                    src={song.artwork}
                    alt={song.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageError(e, 'song')}
                  />
                  <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                    isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100'
                  }`}>
                    <Play size={18} className="text-sky-400 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-base sm:text-lg font-bold truncate ${isCurrent ? 'text-sky-400' : 'text-slate-100'}`}>
                      {song.title}
                    </h4>
                    {isCurrent && (
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-sky-500 text-slate-950 shrink-0">
                        Now Playing
                      </span>
                    )}
                  </div>
                  {song.titleHindi && (
                    <p className="text-xs font-medium text-slate-300 truncate">
                      {song.titleHindi}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 truncate">
                    {song.artist} • <span className="text-slate-500">{song.album}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 ml-3">
                <span className="text-xs font-semibold text-slate-400 font-mono">
                  {formatTime(song.duration)}
                </span>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromQueue(idx);
                  }}
                  title="Remove from queue"
                  className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-950/60 hover:text-rose-400 text-slate-400 border border-slate-700 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
