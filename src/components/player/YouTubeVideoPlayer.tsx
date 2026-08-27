import React, { useEffect, useRef, useState } from 'react';
import { Youtube, ExternalLink, ShieldCheck, AlertTriangle, SkipForward, RefreshCw } from 'lucide-react';
import { youtubePlayerService } from '../../services/youtubePlayerService';
import { Song } from '../../types/music';
import { YouTubePlayerError } from '../../types/youtube';
import { usePlayer } from '../../context/PlayerContext';

interface YouTubeVideoPlayerProps {
  song: Song;
  className?: string;
}

export const YouTubeVideoPlayer: React.FC<YouTubeVideoPlayerProps> = ({
  song,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { nextSong } = usePlayer();
  const [playerError, setPlayerError] = useState<YouTubePlayerError | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

  // Mount player onto DOM container and load current song videoId
  useEffect(() => {
    if (!song.youtubeVideoId || !containerRef.current) return;

    setIsLoading(true);
    setPlayerError(null);

    youtubePlayerService.mountPlayer(containerRef.current, song.youtubeVideoId, {
      onReady: () => {
        setIsLoading(false);
      },
      onError: (err) => {
        setIsLoading(false);
        setPlayerError(err);
      },
    });
  }, [song.youtubeVideoId]);

  const handleRetry = () => {
    if (song.youtubeVideoId && containerRef.current) {
      setIsLoading(true);
      setPlayerError(null);
      youtubePlayerService.playVideo(song.youtubeVideoId, 0);
    }
  };

  const youtubeWatchUrl = `https://www.youtube.com/watch?v=${song.youtubeVideoId || ''}`;

  return (
    <div
      id="nexa-youtube-player-container"
      className={`flex flex-col rounded-3xl overflow-hidden bg-slate-950 border-2 border-red-500/40 shadow-2xl shadow-red-950/20 ${className}`}
    >
      {/* Official YouTube Attribution Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/95 border-b border-red-500/20 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-600 text-white font-black text-xs uppercase tracking-wider shrink-0 shadow">
            <Youtube size={14} className="fill-current" />
            <span>YouTube Official</span>
          </span>
          <span className="text-slate-300 font-bold truncate">
            {song.channelName || song.artist}
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-400 font-medium shrink-0">
          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold hidden sm:flex">
            <ShieldCheck size={13} />
            <span>Official Embedded Player</span>
          </span>
        </div>
      </div>

      {/* YouTube IFrame Mount Stage */}
      <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
        {/* DOM Host element for YouTube IFrame API */}
        <div
          ref={containerRef}
          className="w-full h-full"
        />

        {/* Loading Spinner Indicator */}
        {isLoading && !playerError && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none text-slate-300">
            <div className="w-8 h-8 rounded-full border-3 border-red-500/30 border-t-red-500 animate-spin" />
            <span className="text-xs font-bold text-slate-300">Loading YouTube Stream...</span>
          </div>
        )}

        {/* Error Fallback Overlay for Restricted / Unavailable Videos */}
        {playerError && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md p-6 flex flex-col items-center justify-center text-center z-20">
            <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/80 text-red-400 flex items-center justify-center mb-3 shadow-lg">
              <AlertTriangle size={24} />
            </div>

            <h4 className="text-base sm:text-lg font-bold text-slate-100 mb-1">
              {playerError.isRestricted ? 'Embedding Restricted by Owner' : 'Playback Restricted'}
            </h4>

            <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-4 leading-relaxed">
              {playerError.message || 'This video cannot be played inside the embedded player.'}
            </p>

            <div className="inline-block px-2.5 py-1 mb-4 rounded-md bg-red-950/40 border border-red-900/40 text-red-400 font-mono text-[11px] font-bold">
              Error Code: {playerError.code}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={youtubeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={0}
                className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-black text-sm shadow-lg shadow-red-600/30 transition-all"
              >
                <span>Watch on YouTube</span>
                <ExternalLink size={16} />
              </a>

              <button
                type="button"
                tabIndex={0}
                onClick={handleRetry}
                className="tv-card-focus flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm"
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={nextSong}
                className="tv-card-focus flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/80 text-sky-300 border border-sky-800 font-bold text-sm"
              >
                <SkipForward size={15} />
                <span>Next Track</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info & Quick Link */}
      <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="truncate max-w-xs sm:max-w-md font-medium">
          Official YouTube IFrame Player API • {song.title}
        </span>
        {song.youtubeVideoId && (
          <a
            href={youtubeWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={0}
            className="tv-card-focus text-red-400 hover:text-red-300 font-bold flex items-center gap-1 shrink-0 px-2 py-0.5 rounded transition-colors ml-2"
          >
            <span>Watch on YouTube</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
};
