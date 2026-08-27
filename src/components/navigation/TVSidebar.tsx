import React from 'react';
import { Home, Search, Music, Users, Disc, ListMusic, Heart, Clock } from 'lucide-react';
import { NavSection } from '../../types/music';
import { usePlayer } from '../../context/PlayerContext';

export const TVSidebar: React.FC = () => {
  const { activeSection, setActiveSection, queue, favorites, recentlyPlayed } = usePlayer();

  const navItems: { id: NavSection; label: string; icon: React.ReactNode; keyNum: string; count?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home size={24} />, keyNum: '1' },
    { id: 'search', label: 'Search', icon: <Search size={24} />, keyNum: '2' },
    { id: 'songs', label: 'Songs', icon: <Music size={24} />, keyNum: '3' },
    { id: 'artists', label: 'Artists', icon: <Users size={24} />, keyNum: '4' },
    { id: 'albums', label: 'Albums', icon: <Disc size={24} />, keyNum: '5' },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={24} className={activeSection === 'favorites' ? 'fill-current' : 'text-rose-400'} />, keyNum: '6', count: favorites.length },
    { id: 'history', label: 'Recent', icon: <Clock size={24} />, keyNum: '7', count: recentlyPlayed.length },
    { id: 'queue', label: 'Queue', icon: <ListMusic size={24} />, keyNum: '8', count: queue.length },
  ];

  return (
    <aside
      onWheel={(e) => {
        const viewport = document.getElementById('tv-main-viewport');
        if (viewport) {
          viewport.scrollTop += e.deltaY;
        }
      }}
      className="w-20 md:w-56 lg:w-64 bg-[#080c14] border-r border-slate-800/80 flex flex-col justify-between p-3 md:p-4 shrink-0 select-none z-10"
    >
      {/* Brand logo & tagline */}
      <div>
        <div className="flex items-center gap-3 px-3 py-3 mb-4 rounded-2xl bg-gradient-to-r from-sky-900/30 to-blue-900/20 border border-sky-800/30">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-lg shrink-0 tracking-tighter">
            NEXA
          </div>
          <div className="hidden md:block min-w-0">
            <h2 className="text-lg font-black tracking-tight text-slate-100 leading-none">
              NEXA MUSIC
            </h2>
            <p className="text-xs text-sky-400 font-semibold mt-1">
              Smart TV Music Player
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={0}
                onClick={() => setActiveSection(item.id)}
                className={`tv-card-focus w-full flex items-center justify-between p-3 rounded-2xl font-bold transition-all text-left ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-950/80'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white bg-slate-900/30'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={isActive ? 'text-slate-950' : 'text-sky-400'}>
                    {item.icon}
                  </span>
                  <div className="hidden md:block min-w-0">
                    <div className="text-base font-bold leading-tight">{item.label}</div>
                  </div>
                </div>

                {/* Counter and shortcut key number */}
                <div className="hidden md:flex items-center gap-1.5">
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-slate-950 text-sky-400' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {item.count}
                    </span>
                  )}
                  <kbd className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${
                    isActive
                      ? 'border-slate-900/40 bg-slate-950/10 text-slate-950'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}>
                    {item.keyNum}
                  </kbd>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* TV Remote Shortcuts Legend */}
      <div className="hidden md:block p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400 space-y-2">
        <div className="font-bold text-slate-200 flex items-center justify-between">
          <span>Remote Controls</span>
          <span className="text-[10px] text-sky-400">D-PAD</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          <div><kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-300">Space</kbd> Play/Pause</div>
          <div><kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-300">N / P</kbd> Next / Prev</div>
          <div><kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-300">M</kbd> Mute</div>
          <div><kbd className="bg-slate-800 px-1 py-0.5 rounded text-slate-300">F</kbd> Fullscreen</div>
        </div>
      </div>
    </aside>
  );
};
