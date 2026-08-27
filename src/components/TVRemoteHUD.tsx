import React from 'react';
import {
  X,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Maximize2,
  ArrowLeft,
  Home,
  Search,
  Music,
  SkipBack,
  SkipForward
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export const TVRemoteHUD: React.FC = () => {
  const {
    showRemoteHud,
    setShowRemoteHud,
    togglePlayPause,
    isPlaying,
    nextSong,
    prevSong,
    seekRelative,
    adjustVolume,
    toggleMute,
    isMuted,
    setActiveSection,
    activeSection,
    setIsFullscreenPlayer,
    isFullscreenPlayer
  } = usePlayer();

  if (!showRemoteHud) return null;

  const simulateKey = (key: string, code: string) => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center font-bold text-lg">
              TV
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100">TV Remote Navigation Control</h3>
              <p className="text-xs text-sky-400">Works with Smart TV Remote & Keyboard D-Pad</p>
            </div>
          </div>
          <button
            type="button"
            tabIndex={0}
            onClick={() => setShowRemoteHud(false)}
            className="tv-card-focus p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content: Virtual D-Pad + Remote Legend */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Virtual D-Pad Controller */}
          <div className="flex flex-col items-center justify-center bg-slate-950 p-6 rounded-3xl border border-slate-800">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
              Virtual D-Pad
            </span>

            {/* D-Pad Buttons */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Up */}
              <button
                type="button"
                onClick={() => simulateKey('ArrowUp', 'ArrowUp')}
                className="tv-card-focus absolute top-0 w-14 h-14 rounded-2xl bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 border border-slate-700 flex items-center justify-center active:scale-90 transition-all shadow-md"
                title="Up Arrow"
              >
                <ChevronUp size={28} />
              </button>

              {/* Down */}
              <button
                type="button"
                onClick={() => simulateKey('ArrowDown', 'ArrowDown')}
                className="tv-card-focus absolute bottom-0 w-14 h-14 rounded-2xl bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 border border-slate-700 flex items-center justify-center active:scale-90 transition-all shadow-md"
                title="Down Arrow"
              >
                <ChevronDown size={28} />
              </button>

              {/* Left */}
              <button
                type="button"
                onClick={() => simulateKey('ArrowLeft', 'ArrowLeft')}
                className="tv-card-focus absolute left-0 w-14 h-14 rounded-2xl bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 border border-slate-700 flex items-center justify-center active:scale-90 transition-all shadow-md"
                title="Left Arrow / Seek -10s"
              >
                <ChevronLeft size={28} />
              </button>

              {/* Right */}
              <button
                type="button"
                onClick={() => simulateKey('ArrowRight', 'ArrowRight')}
                className="tv-card-focus absolute right-0 w-14 h-14 rounded-2xl bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 border border-slate-700 flex items-center justify-center active:scale-90 transition-all shadow-md"
                title="Right Arrow / Seek +10s"
              >
                <ChevronRight size={28} />
              </button>

              {/* Center OK / Enter */}
              <button
                type="button"
                onClick={() => simulateKey('Enter', 'Enter')}
                className="tv-card-focus w-14 h-14 rounded-full bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-sm shadow-xl flex items-center justify-center active:scale-90 transition-all"
                title="OK / Select"
              >
                OK
              </button>
            </div>

            {/* Quick Actions Under D-Pad */}
            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => simulateKey('Escape', 'Escape')}
                className="tv-card-focus flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700"
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                className="tv-card-focus flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 text-slate-950 text-xs font-black shadow-md"
              >
                {isPlaying ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
                <span>Play / Pause</span>
              </button>
            </div>
          </div>

          {/* Quick Remote Shortcuts Table */}
          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-slate-200 border-b border-slate-800 pb-2">
              Physical Remote Key Mappings
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">D-Pad Arrows (▲ ▼ ◀ ▶)</span>
                <span className="font-bold text-sky-400">Navigate Cards & Focus</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">OK / Enter Button</span>
                <span className="font-bold text-sky-400">Play / Select Item</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">Back / Return Button</span>
                <span className="font-bold text-sky-400">Exit Fullscreen / Back</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">Media Play / Pause / Space</span>
                <span className="font-bold text-sky-400">Toggle Music Playback</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">Number Keys 1 to 8</span>
                <span className="font-bold text-sky-400">Direct Section Jumps (1-8)</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-300">F / Fullscreen Key</span>
                <span className="font-bold text-sky-400">10-Foot Player View</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowRemoteHud(false)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
