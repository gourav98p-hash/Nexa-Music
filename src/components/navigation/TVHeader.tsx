import React, { useState, useEffect } from 'react';
import { Tv, Clock, HelpCircle, Maximize2, Radio } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';

export const TVHeader: React.FC = () => {
  const { activeSection, isFullscreenPlayer, setIsFullscreenPlayer, setShowRemoteHud } = usePlayer();
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'home':
        return 'Home';
      case 'search':
        return 'Search & Explore';
      case 'songs':
        return 'All Songs';
      case 'artists':
        return 'Featured Artists';
      case 'albums':
        return 'Soundtrack Albums';
      case 'favorites':
        return 'Favorite Tracks';
      case 'history':
        return 'Recently Played';
      case 'queue':
        return 'Playing Queue';
      default:
        return 'NEXA MUSIC';
    }
  };

  const section = getSectionTitle();

  return (
    <header
      onWheel={(e) => {
        const viewport = document.getElementById('tv-main-viewport');
        if (viewport) {
          viewport.scrollTop += e.deltaY;
        }
      }}
      className="h-16 sm:h-20 px-6 sm:px-10 flex items-center justify-between border-b border-slate-800/80 bg-[#0b0f17]/90 backdrop-blur-md shrink-0 z-20"
    >
      {/* Title / Breadcrumb */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-sky-950/60 border border-sky-500/30 text-sky-400">
          <Tv size={20} />
          <span className="font-bold text-sm tracking-wide uppercase">NEXA MUSIC</span>
        </div>
        <div className="h-5 w-px bg-slate-800 hidden sm:block" />
        <div className="flex items-baseline gap-2">
          <h1 className="text-xl sm:text-2xl font-black text-slate-100">{section}</h1>
        </div>
      </div>

      {/* TV Remote Tips & Indicators */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Real Live Clock for TV */}
        <div className="flex items-center gap-2 text-slate-300 font-bold text-base sm:text-lg bg-slate-900/80 px-3.5 py-1.5 rounded-xl border border-slate-800">
          <Clock size={18} className="text-sky-400" />
          <span>{timeString}</span>
        </div>

        {/* Demo status tag */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-950/40 border border-emerald-600/40 text-emerald-400">
          <Radio size={14} className="animate-pulse" />
          <span>Live Audio Engine Ready</span>
        </div>

        {/* TV Remote Control Help Button */}
        <button
          type="button"
          tabIndex={0}
          onClick={() => setShowRemoteHud(prev => !prev)}
          className="tv-card-focus flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-all"
          title="Toggle TV Remote Guide / Virtual D-Pad (Press R)"
        >
          <HelpCircle size={18} className="text-sky-400" />
          <span className="hidden sm:inline">Remote Guide</span>
          <kbd className="hidden xl:inline text-[11px] bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700 text-slate-400">R</kbd>
        </button>

        {/* Fullscreen TV Player Button */}
        <button
          type="button"
          tabIndex={0}
          onClick={() => setIsFullscreenPlayer(!isFullscreenPlayer)}
          className="tv-card-focus flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-all"
          title="Fullscreen TV Player Mode (Press F)"
        >
          <Maximize2 size={18} />
          <span className="hidden sm:inline">TV Player</span>
          <kbd className="hidden xl:inline text-[11px] bg-sky-950/40 px-1.5 py-0.5 rounded text-slate-950">F</kbd>
        </button>
      </div>
    </header>
  );
};
