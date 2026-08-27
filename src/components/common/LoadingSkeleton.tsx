import React from 'react';

export const TVLoadingSkeleton: React.FC<{ count?: number; type?: 'card' | 'row' | 'artist' }> = ({
  count = 4,
  type = 'card'
}) => {
  return (
    <div className={`grid gap-5 ${
      type === 'row'
        ? 'grid-cols-1'
        : type === 'artist'
        ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
        : 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
    }`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-slate-800/40 border border-slate-700/40 animate-pulse rounded-2xl p-4 ${
            type === 'row' ? 'h-20 flex items-center gap-4' : 'flex flex-col gap-3'
          }`}
        >
          <div
            className={`bg-slate-700/60 ${
              type === 'artist'
                ? 'w-32 h-32 rounded-full mx-auto'
                : type === 'row'
                ? 'w-14 h-14 rounded-xl shrink-0'
                : 'w-full aspect-square rounded-xl'
            }`}
          />
          <div className="flex-1 space-y-2 w-full">
            <div className="h-5 bg-slate-700/70 rounded w-4/5" />
            <div className="h-4 bg-slate-700/40 rounded w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
};
