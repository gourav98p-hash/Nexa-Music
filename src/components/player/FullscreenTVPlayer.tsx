import React, { useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  X,
  Radio,
  Music2,
  Sparkles,
  Youtube,
  Heart
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { formatTime } from '../../utils/formatters';
import { handleImageError } from '../../utils/imageUtils';

export const FullscreenTVPlayer: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    togglePlayPause,
    nextSong,
    prevSong,
    seek,
    seekRelative,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    queue,
    queueIndex,
    isFullscreenPlayer,
    setIsFullscreenPlayer,
    isFavorite,
    toggleFavorite
  } = usePlayer();

  const seekInputRef = useRef<HTMLInputElement>(null);

  if (!isFullscreenPlayer || !currentSong) return null;

  const isFav = isFavorite(currentSong.id);
  const nextUpSong = queue.length > 1 ? queue[(queueIndex + 1) % queue.length] : null;
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#070a10] text-slate-100 flex flex-col justify-between p-6 sm:p-12 overflow-hidden select-none animate-in fade-in duration-200">
      {/* Dynamic Ambient Background Glow */}
      <div
        className="absolute inset-0 opacity-25 filter blur-3xl scale-125 pointer-events-none transition-all duration-700"
        style={{
          backgroundImage: `url(${currentSong.artwork})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070a10] via-[#070a10]/80 to-[#070a10]/60 pointer-events-none" />

      {/* Top TV Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-950/80 border border-sky-500/40 text-sky-400 font-bold text-sm">
            <Radio size={16} className="animate-pulse" />
            <span>NOW PLAYING ON TV</span>
          </div>
          <span className="text-slate-400 text-sm hidden sm:inline">• {currentSong.genre}</span>
        </div>

        {/* Top Right Actions: Favorite & Close */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            tabIndex={0}
            onClick={() => toggleFavorite(currentSong)}
            className={`tv-card-focus flex items-center gap-2 px-4 py-2.5 rounded-2xl border font-bold text-base transition-all ${
              isFav
                ? 'bg-rose-950/80 border-rose-500 text-rose-400'
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700 hover:text-rose-400'
            }`}
            title={isFav ? 'Favorited (Click to remove)' : 'Add to Favorites'}
          >
            <Heart size={20} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
            <span>{isFav ? 'Favorited' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            tabIndex={0}
            onClick={() => setIsFullscreenPlayer(false)}
            className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-base transition-all"
          >
            <X size={20} />
            <span>Exit TV Mode (Esc)</span>
          </button>
        </div>
      </div>

      {/* Center Stage: Large Artwork & Hindi Lyrics / Song Details */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center my-auto max-w-7xl mx-auto w-full">
        {/* Visual Stage: YouTube Player Stage or Album Art (Col 5 / 6) */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center">
          {currentSong.source === 'youtube' ? (
            <div className="w-full max-w-md xl:max-w-lg aspect-video rounded-3xl overflow-hidden border-2 border-red-500/30 bg-black/40 shadow-2xl flex items-center justify-center opacity-0 pointer-events-none">
              {/* Layout spacer for persistent YouTube player */}
            </div>
          ) : (
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 xl:w-96 xl:h-96 rounded-3xl overflow-hidden border-4 border-slate-700/60 shadow-2xl shadow-black/80">
              <img
                src={currentSong.artwork}
                alt={currentSong.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, 'song')}
              />
              {isPlaying && (
                <div className="absolute top-4 right-4 bg-sky-500 text-slate-950 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                  <Sparkles size={14} />
                  <span>Playing</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Song Info & Lyrics Preview (Col 7) */}
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left space-y-4">
          <div>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mb-2">
              {currentSong.source === 'youtube' && (
                <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-lg bg-red-600 text-white flex items-center gap-1.5 shadow-md">
                  <Youtube size={14} className="fill-current" />
                  <span>YouTube Official</span>
                </span>
              )}
              <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30">
                {currentSong.language}
              </span>
              <span className="text-xs font-bold text-slate-400 px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700">
                {currentSong.album} ({currentSong.releaseYear})
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-slate-100 tracking-tight leading-tight">
              {currentSong.title}
            </h1>

            {currentSong.titleHindi && (
              <h2 className="text-2xl sm:text-3xl font-bold text-sky-400 mt-1">
                {currentSong.titleHindi}
              </h2>
            )}

            <p className="text-xl sm:text-2xl font-semibold text-slate-300 mt-2">
              {currentSong.artist}
            </p>
          </div>

          {/* Hindi Lyrics / Lines Card */}
          {currentSong.lyricsPreview && currentSong.lyricsPreview.length > 0 ? (
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm max-w-lg space-y-1.5 mx-auto lg:mx-0">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Music2 size={14} className="text-sky-400" />
                <span>Lyrics Snippet</span>
              </div>
              {currentSong.lyricsPreview.map((line, idx) => (
                <p key={idx} className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          ) : null}

          {/* Up Next Card Preview */}
          {nextUpSong && (
            <div className="flex items-center gap-3 pt-2 text-sm text-slate-400 justify-center lg:justify-start">
              <span className="font-bold text-slate-500">Up Next:</span>
              <span className="text-slate-200 font-semibold truncate max-w-xs">{nextUpSong.title}</span>
              <span className="text-slate-500">• {nextUpSong.artist}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Stage: High-Contrast 10-Foot Controls & Timeline */}
      <div className="relative z-10 max-w-5xl mx-auto w-full space-y-4">
        {/* Big Seek Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-base sm:text-lg font-mono font-bold text-slate-300 px-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <div className="relative flex items-center py-2">
            <div className="w-full h-3 sm:h-4 bg-slate-800/90 rounded-full overflow-hidden border border-slate-700/80">
              <div
                className="h-full bg-gradient-to-r from-sky-500 via-sky-400 to-blue-500 rounded-full transition-all duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <input
              ref={seekInputRef}
              type="range"
              min="0"
              max={duration || 100}
              step="1"
              value={currentTime}
              onChange={(e) => seek(parseFloat(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  seekRelative(-10);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  seekRelative(10);
                }
              }}
              aria-label="Seek timeline"
              className="tv-card-focus absolute inset-0 w-full opacity-0 cursor-pointer h-full"
            />
          </div>
        </div>

        {/* Buttons Row */}
        <div className="flex items-center justify-between pt-2">
          {/* Left: Shuffle & Repeat */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              tabIndex={0}
              onClick={toggleShuffle}
              className={`tv-card-focus p-3.5 rounded-2xl border transition-all ${
                isShuffle
                  ? 'bg-sky-500 text-slate-950 border-sky-400'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle size={24} />
            </button>

            <button
              type="button"
              tabIndex={0}
              onClick={toggleRepeat}
              className={`tv-card-focus p-3.5 rounded-2xl border transition-all ${
                repeatMode !== 'off'
                  ? 'bg-sky-500 text-slate-950 border-sky-400'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title="Repeat"
            >
              {repeatMode === 'one' ? <Repeat1 size={24} /> : <Repeat size={24} />}
            </button>
          </div>

          {/* Center: Prev, Play/Pause, Next */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              tabIndex={0}
              onClick={prevSong}
              className="tv-card-focus p-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 active:scale-95 transition-all"
              title="Previous"
            >
              <SkipBack size={28} className="fill-current" />
            </button>

            <button
              type="button"
              tabIndex={0}
              onClick={togglePlayPause}
              className="tv-card-focus p-5 rounded-3xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 shadow-2xl shadow-sky-500/40 transform active:scale-95 transition-all"
              title="Play/Pause"
            >
              {isPlaying ? (
                <Pause size={36} className="fill-current" />
              ) : (
                <Play size={36} className="fill-current ml-1" />
              )}
            </button>

            <button
              type="button"
              tabIndex={0}
              onClick={nextSong}
              className="tv-card-focus p-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 active:scale-95 transition-all"
              title="Next"
            >
              <SkipForward size={28} className="fill-current" />
            </button>
          </div>

          {/* Right: Volume & Mute */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              tabIndex={0}
              onClick={toggleMute}
              className={`tv-card-focus p-3.5 rounded-2xl border transition-all ${
                isMuted
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-400'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
              }`}
              title="Mute"
            >
              {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
            <div className="hidden sm:flex items-center w-28">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label="Volume"
                className="tv-card-focus w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
          </div>
        </div>

        {/* TV Remote D-Pad Navigation Help Footer */}
        <div className="text-center text-xs text-slate-400 pt-2 flex flex-wrap items-center justify-center gap-4">
          <span><kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-200">◀ / ▶</kbd> Seek ±10s</span>
          <span><kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-200">▲ / ▼</kbd> Volume</span>
          <span><kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-200">OK / Space</kbd> Play/Pause</span>
          <span><kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-200">Esc / Back</kbd> Close</span>
        </div>
      </div>
    </div>
  );
};
