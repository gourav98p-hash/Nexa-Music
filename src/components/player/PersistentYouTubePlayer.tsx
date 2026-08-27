import React, { useEffect, useRef, useState } from 'react';
import {
  Youtube,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  SkipForward,
  RefreshCw,
  Maximize2,
  Tv
} from 'lucide-react';
import { youtubePlayerService } from '../../services/youtubePlayerService';
import { YouTubePlayerError } from '../../types/youtube';
import { usePlayer } from '../../context/PlayerContext';

export const PersistentYouTubePlayer: React.FC = () => {
  const {
    currentSong,
    isFullscreenPlayer,
    setIsFullscreenPlayer,
    nextSong
  } = usePlayer();

  const containerRef = useRef<HTMLDivElement>(null);
  const [playerError, setPlayerError] = useState<YouTubePlayerError | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const isYouTubeSong = currentSong?.source === 'youtube' && !!currentSong.youtubeVideoId;
  const youtubeVideoId = currentSong?.youtubeVideoId;

  // Subscribe to YouTube Player updates & error events
  useEffect(() => {
    const unsub = youtubePlayerService.subscribe((data) => {
      setPlayerError(data.lastError);
      if (data.state === 'playing' || data.state === 'cued' || data.state === 'paused') {
        setIsLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Mount player onto DOM container once and handle video changes
  useEffect(() => {
    if (!containerRef.current) return;

    if (youtubeVideoId) {
      setIsLoading(true);
      setPlayerError(null);

      youtubePlayerService.mountPlayer(containerRef.current, youtubeVideoId, {
        onReady: () => {
          setIsLoading(false);
        },
        onError: (err) => {
          setIsLoading(false);
          setPlayerError(err);
        },
      });
    }
  }, [youtubeVideoId]);

  const handleRetry = () => {
    if (youtubeVideoId && containerRef.current) {
      setIsLoading(true);
      setPlayerError(null);
      youtubePlayerService.playVideo(youtubeVideoId, 0);
    }
  };

  const youtubeWatchUrl = `https://www.youtube.com/watch?v=${youtubeVideoId || ''}`;

  return (
    <div
      id="nexa-persistent-youtube-wrapper"
      onWheel={(e) => {
        const viewport = document.getElementById('tv-main-viewport');
        if (viewport) {
          viewport.scrollTop += e.deltaY;
        }
      }}
      className={`transition-all duration-300 ${
        !isYouTubeSong
          ? 'pointer-events-none fixed -top-[9999px] -left-[9999px] w-1 h-1 opacity-0 overflow-hidden'
          : isFullscreenPlayer
          ? 'fixed z-[60] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(88vw,520px)] pointer-events-auto'
          : 'fixed z-40 bottom-[104px] sm:bottom-[120px] right-3 sm:right-5 md:right-6 lg:right-8 w-[min(calc(100vw-1.5rem),320px)] sm:w-[min(35vw,380px)] md:w-[clamp(270px,30vw,500px)] pointer-events-auto'
      }`}
    >
      <div
        id="nexa-youtube-player-container"
        className="flex flex-col rounded-2xl overflow-hidden bg-slate-950/95 backdrop-blur-md border-2 border-red-500/50 shadow-2xl shadow-black/90 transition-all hover:border-red-400"
      >
        {/* Official YouTube Attribution Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/95 border-b border-red-500/20 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-600 text-white font-black text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0 shadow">
              <Youtube size={12} className="fill-current" />
              <span>YouTube</span>
            </span>
            <span className="text-slate-300 font-bold truncate text-[11px] sm:text-xs">
              {currentSong?.channelName || currentSong?.artist || 'Official Stream'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isFullscreenPlayer ? (
              <button
                type="button"
                tabIndex={0}
                onClick={() => setIsFullscreenPlayer(true)}
                className="tv-card-focus flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-400 font-bold text-[10px] sm:text-[11px] border border-slate-700 transition-colors"
                title="Expand to Fullscreen TV Mode (F)"
              >
                <Tv size={11} />
                <span>TV Mode</span>
              </button>
            ) : (
              <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-400 font-semibold hidden sm:flex">
                <ShieldCheck size={12} />
                <span>Embedded</span>
              </span>
            )}
          </div>
        </div>

        {/* YouTube IFrame Mount Stage - NEVER UNMOUNTS */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
          {/* DOM Host element for YouTube IFrame API */}
          <div
            ref={containerRef}
            className="w-full h-full"
          />

          {/* Loading Spinner Indicator */}
          {isLoading && !playerError && isYouTubeSong && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none text-slate-300">
              <div className="w-8 h-8 rounded-full border-3 border-red-500/30 border-t-red-500 animate-spin" />
              <span className="text-xs font-bold text-slate-300">Loading YouTube Stream...</span>
            </div>
          )}

          {/* Error Fallback Overlay for Restricted / Unavailable Videos */}
          {playerError && isYouTubeSong && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md p-4 sm:p-6 flex flex-col items-center justify-center text-center z-20">
              <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800/80 text-red-400 flex items-center justify-center mb-2 shadow-lg">
                <AlertTriangle size={20} />
              </div>

              <h4 className="text-sm sm:text-base font-bold text-slate-100 mb-1">
                {playerError.isRestricted ? 'Embedding Restricted by Owner' : 'Playback Restricted'}
              </h4>

              <p className="text-[11px] sm:text-xs text-slate-400 max-w-xs mb-2 leading-relaxed">
                {playerError.message || 'This video cannot be played inside the embedded player.'}
              </p>

              <div className="inline-block px-2.5 py-1 mb-3 rounded-md bg-red-950/60 border border-red-800/60 text-red-300 font-mono text-[11px] font-bold">
                Error Code: {playerError.code}
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <a
                  href={youtubeWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={0}
                  className="tv-card-focus flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink size={13} />
                </a>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={handleRetry}
                  className="tv-card-focus flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs"
                >
                  <RefreshCw size={13} />
                  <span>Retry</span>
                </button>

                <button
                  type="button"
                  tabIndex={0}
                  onClick={nextSong}
                  className="tv-card-focus flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-950/60 hover:bg-sky-900/80 text-sky-300 border border-sky-800 font-bold text-xs"
                >
                  <SkipForward size={13} />
                  <span>Next Track</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info & Quick Link */}
        <div className="px-3 py-1.5 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span className="truncate max-w-[180px] sm:max-w-[240px] font-medium">
            {currentSong?.title || 'YouTube Stream'}
          </span>
          {youtubeVideoId && (
            <a
              href={youtubeWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={0}
              className="tv-card-focus text-red-400 hover:text-red-300 font-bold flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded transition-colors ml-2"
            >
              <span>Watch</span>
              <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
