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
  Maximize2,
  ListMusic,
  Tv,
  Youtube,
  Heart
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { formatTime } from '../../utils/formatters';
import { handleImageError } from '../../utils/imageUtils';

export const BottomPlayer: React.FC = () => {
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
    setActiveSection,
    activeSection,
    setIsFullscreenPlayer,
    isFullscreenPlayer,
    isFavorite,
    toggleFavorite
  } = usePlayer();

  const seekRangeRef = useRef<HTMLInputElement>(null);

  if (!currentSong) return null;

  const isFav = isFavorite(currentSong.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    seek(val);
  };

  const handleSeekKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seekRelative(-5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      seekRelative(5);
    }
  };

  return (
    <div
      onWheel={(e) => {
        const viewport = document.getElementById('tv-main-viewport');
        if (viewport) {
          viewport.scrollTop += e.deltaY;
        }
      }}
      className="h-24 sm:h-28 bg-[#090d16] border-t-2 border-slate-800 px-4 sm:px-8 flex flex-col justify-center shrink-0 z-30 shadow-2xl select-none"
    >
      {/* 10-Foot TV Seek Bar (Focusable with remote arrows) */}
      <div className="w-full flex items-center gap-3 -mt-2 mb-1">
        <span className="text-xs font-mono font-bold text-slate-400 w-12 text-right">
          {formatTime(currentTime)}
        </span>

        <div className="relative flex-1 flex items-center group py-2">
          {/* Custom Visual Track */}
          <div className="w-full h-2.5 sm:h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60 relative">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full transition-all duration-150"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Accessible HTML Range Input with custom TV focus */}
          <input
            ref={seekRangeRef}
            type="range"
            min="0"
            max={duration || 100}
            step="1"
            value={currentTime}
            onChange={handleSeekChange}
            onKeyDown={handleSeekKeyDown}
            aria-label="Audio Seek Timeline"
            className="tv-card-focus absolute inset-0 w-full opacity-0 cursor-pointer h-full"
          />
        </div>

        <span className="text-xs font-mono font-bold text-slate-400 w-12">
          {formatTime(duration)}
        </span>
      </div>

      {/* Player Main Controls Row */}
      <div className="flex items-center justify-between gap-4">
        {/* Current Song Card / Info */}
        <div className="flex items-center gap-2 max-w-[35%] sm:max-w-[320px] lg:max-w-sm">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsFullscreenPlayer(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFullscreenPlayer(true);
              }
            }}
            className="tv-card-focus flex items-center gap-3.5 p-1.5 rounded-xl cursor-pointer hover:bg-slate-800/40 transition-colors min-w-0 flex-1"
            title="Open Fullscreen TV Player"
          >
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
              <img
                src={currentSong.artwork}
                alt={currentSong.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, 'song')}
              />
              {isPlaying && (
                <div className="absolute inset-0 bg-sky-950/40 flex items-center justify-center">
                  <div className="flex items-end gap-0.5 h-4">
                    <span className="w-1 bg-sky-400 h-2 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 bg-sky-400 h-4 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 bg-sky-400 h-3 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 truncate">
                <h3 className="text-base sm:text-lg font-bold text-slate-100 truncate leading-tight">
                  {currentSong.title}
                </h3>
                {currentSong.source === 'youtube' && (
                  <span className="shrink-0 text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-red-600 text-white flex items-center gap-1">
                    <Youtube size={10} className="fill-current" />
                    <span>YT</span>
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 truncate">
                {currentSong.artist}
              </p>
              <p className="text-[11px] text-slate-500 truncate hidden xl:block">
                {currentSong.album}
              </p>
            </div>
          </div>

          {/* Favorite Toggle Button */}
          <button
            type="button"
            tabIndex={0}
            onClick={() => toggleFavorite(currentSong)}
            title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            className={`tv-card-focus p-2.5 rounded-xl border transition-all shrink-0 ${
              isFav
                ? 'bg-rose-950/60 border-rose-500/60 text-rose-400 hover:bg-rose-900/60'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/30'
            }`}
          >
            <Heart size={18} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
          </button>
        </div>

        {/* Playback Controls (Extra Large for TV Remotes) */}
        <div className="flex items-center gap-2 sm:gap-4 md:gap-5">
          {/* Shuffle */}
          <button
            type="button"
            tabIndex={0}
            onClick={toggleShuffle}
            title={`Shuffle: ${isShuffle ? 'On' : 'Off'}`}
            className={`tv-card-focus p-2.5 sm:p-3 rounded-xl transition-all hidden sm:block ${
              isShuffle
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/50'
                : 'bg-slate-800/60 text-slate-400 hover:text-white border border-slate-700/60'
            }`}
          >
            <Shuffle size={20} />
          </button>

          {/* Previous Track */}
          <button
            type="button"
            tabIndex={0}
            onClick={prevSong}
            title="Previous Song (Press P)"
            className="tv-card-focus p-3 sm:p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-95 transition-all"
          >
            <SkipBack size={22} className="fill-current" />
          </button>

          {/* Play / Pause - Central Prominent TV Button */}
          <button
            type="button"
            tabIndex={0}
            onClick={togglePlayPause}
            title="Play/Pause (Press Space or OK)"
            className="tv-card-focus p-4 sm:p-4.5 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 shadow-xl shadow-sky-500/30 transform active:scale-95 transition-all"
          >
            {isPlaying ? (
              <Pause size={28} className="fill-current" />
            ) : (
              <Play size={28} className="fill-current ml-0.5" />
            )}
          </button>

          {/* Next Track */}
          <button
            type="button"
            tabIndex={0}
            onClick={nextSong}
            title="Next Song (Press N)"
            className="tv-card-focus p-3 sm:p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-95 transition-all"
          >
            <SkipForward size={22} className="fill-current" />
          </button>

          {/* Repeat */}
          <button
            type="button"
            tabIndex={0}
            onClick={toggleRepeat}
            title={`Repeat: ${repeatMode}`}
            className={`tv-card-focus p-2.5 sm:p-3 rounded-xl transition-all hidden sm:block ${
              repeatMode !== 'off'
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/50'
                : 'bg-slate-800/60 text-slate-400 hover:text-white border border-slate-700/60'
            }`}
          >
            {repeatMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
          </button>
        </div>

        {/* Volume & TV Screen Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Mute / Volume */}
          <button
            type="button"
            tabIndex={0}
            onClick={toggleMute}
            title="Mute / Unmute (Press M)"
            className={`tv-card-focus p-2.5 sm:p-3 rounded-xl border transition-all ${
              isMuted
                ? 'bg-rose-950/50 border-rose-500/50 text-rose-400'
                : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>

          {/* TV Volume Slider (Desktop / Tablet view) */}
          <div className="hidden lg:flex items-center gap-2 w-24">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Volume Slider"
              className="tv-card-focus w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
          </div>

          {/* Queue Button */}
          <button
            type="button"
            tabIndex={0}
            onClick={() => setActiveSection(activeSection === 'queue' ? 'home' : 'queue')}
            title="View Song Queue"
            className={`tv-card-focus flex items-center gap-1.5 p-2.5 sm:p-3 rounded-xl border transition-all ${
              activeSection === 'queue'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <ListMusic size={20} />
            <span className="text-xs font-bold hidden xl:inline">{queue.length}</span>
          </button>

          {/* Fullscreen TV Mode */}
          <button
            type="button"
            tabIndex={0}
            onClick={() => setIsFullscreenPlayer(!isFullscreenPlayer)}
            title="Fullscreen TV Stage (Press F)"
            className="tv-card-focus p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-sky-500 hover:text-slate-950 border border-slate-700 text-slate-300 transition-all"
          >
            <Maximize2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
