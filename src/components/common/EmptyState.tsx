import React from 'react';
import { Music2, Search, Heart, AlertCircle, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  subtitle: string;
  icon?: 'music' | 'search' | 'heart';
  actionLabel?: string;
  onAction?: () => void;
}

export const TVEmptyState: React.FC<EmptyStateProps> = ({
  title,
  subtitle,
  icon = 'music',
  actionLabel,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/50 border border-slate-800 rounded-3xl max-w-xl mx-auto my-8">
      <div className="w-20 h-20 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-5 text-sky-400">
        {icon === 'search' ? (
          <Search size={36} />
        ) : icon === 'heart' ? (
          <Heart size={36} className="text-rose-400" />
        ) : (
          <Music2 size={36} />
        )}
      </div>
      <h3 className="text-2xl font-bold text-slate-100 mb-2">{title}</h3>
      <p className="text-slate-400 text-base max-w-md mb-6">{subtitle}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="tv-card-focus px-8 py-3.5 bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-bold rounded-xl text-lg transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const TVErrorState: React.FC<{
  message?: string;
  onRetry?: () => void;
}> = ({
  message = 'Failed to load music catalog. Please verify connection and try again.',
  onRetry
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-rose-950/20 border border-rose-900/40 rounded-3xl max-w-xl mx-auto my-8">
      <div className="w-20 h-20 rounded-2xl bg-rose-900/40 border border-rose-700/50 flex items-center justify-center mb-5 text-rose-400">
        <AlertCircle size={40} />
      </div>
      <h3 className="text-2xl font-bold text-rose-200 mb-2">Music Playback Notice</h3>
      <p className="text-rose-300/80 text-base max-w-md mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="tv-card-focus flex items-center gap-3 px-8 py-3.5 bg-rose-500 hover:bg-rose-400 active:bg-rose-600 text-slate-950 font-bold rounded-xl text-lg transition-all"
        >
          <RefreshCw size={20} />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
};
