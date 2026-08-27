import React from 'react';
import { Artist } from '../../types/music';
import { usePlayer } from '../../context/PlayerContext';
import { Users } from 'lucide-react';
import { handleImageError } from '../../utils/imageUtils';

interface ArtistCardProps {
  artist: Artist;
}

export const ArtistCard: React.FC<ArtistCardProps> = ({ artist }) => {
  const { setSelectedArtist } = usePlayer();

  const handleSelect = () => {
    setSelectedArtist(artist);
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
      className="tv-card-focus group flex flex-col items-center text-center p-4 sm:p-5 rounded-3xl bg-slate-900/70 hover:bg-slate-850 border border-slate-800 transition-all cursor-pointer"
    >
      <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden mb-4 bg-slate-800 border-2 border-slate-700/80 shadow-lg group-hover:border-sky-400/80 transition-colors">
        <img
          src={artist.image}
          alt={artist.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => handleImageError(e, 'artist')}
        />
      </div>

      <h4 className="text-lg sm:text-xl font-bold text-slate-100 group-hover:text-sky-400 truncate w-full">
        {artist.name}
      </h4>
      {artist.nameHindi && (
        <p className="text-sm font-medium text-slate-300 truncate w-full">
          {artist.nameHindi}
        </p>
      )}

      <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
        <Users size={12} className="text-sky-400" />
        <span>{artist.monthlyListeners} Listeners</span>
      </div>
    </div>
  );
};
