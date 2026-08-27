import React from 'react';
import { Album } from '../../types/music';
import { usePlayer } from '../../context/PlayerContext';
import { Disc } from 'lucide-react';
import { handleImageError } from '../../utils/imageUtils';

interface AlbumCardProps {
  album: Album;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({ album }) => {
  const { setSelectedAlbum } = usePlayer();

  const handleSelect = () => {
    setSelectedAlbum(album);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      }}
      className="tv-card-focus group flex flex-col p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 transition-all cursor-pointer"
    >
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-800 border border-slate-700/60 mb-3.5 shadow-md">
        <img
          src={album.artwork}
          alt={album.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => handleImageError(e, 'album')}
        />
        <div className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-sm px-2 py-0.5 rounded-md text-xs font-bold text-slate-200">
          {album.year}
        </div>
      </div>

      <h4 className="text-lg font-bold text-slate-100 group-hover:text-sky-400 truncate w-full">
        {album.title}
      </h4>
      {album.titleHindi && (
        <p className="text-sm font-medium text-slate-300 truncate w-full">
          {album.titleHindi}
        </p>
      )}
      <p className="text-sm text-slate-400 truncate mt-0.5">
        {album.artist}
      </p>

      <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-800/80 text-xs font-semibold text-slate-400">
        <Disc size={13} className="text-sky-400" />
        <span>{album.totalTracks} Tracks</span>
        <span className="text-slate-600">•</span>
        <span className="truncate">{album.genre}</span>
      </div>
    </div>
  );
};
