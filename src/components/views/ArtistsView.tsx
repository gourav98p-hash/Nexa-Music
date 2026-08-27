import React, { useState, useEffect } from 'react';
import { Users, Play, ArrowLeft, Disc, Music } from 'lucide-react';
import { Artist, Song, Album } from '../../types/music';
import { musicService } from '../../services/musicService';
import { usePlayer } from '../../context/PlayerContext';
import { ArtistCard } from '../cards/ArtistCard';
import { SongCard } from '../cards/SongCard';
import { AlbumCard } from '../cards/AlbumCard';
import { TVLoadingSkeleton } from '../common/LoadingSkeleton';
import { handleImageError } from '../../utils/imageUtils';

export const ArtistsView: React.FC = () => {
  const { selectedArtist, setSelectedArtist, playSongList } = usePlayer();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [artistAlbums, setArtistAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    musicService.getArtists().then(res => {
      setArtists(res);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedArtist) {
      Promise.all([
        musicService.searchYouTube(`${selectedArtist.name} Hindi songs`, { maxResults: 15 }),
        musicService.getAlbums()
      ]).then(([dynamicSongs, allAlbums]) => {
        const matchingAlbums = allAlbums.filter(
          a => a.artistId === selectedArtist.id || selectedArtist.albumIds.includes(a.id)
        );
        setArtistSongs(dynamicSongs);
        setArtistAlbums(matchingAlbums);
      }).catch(() => {
        setArtistSongs([]);
      });
    }
  }, [selectedArtist]);

  if (loading) {
    return (
      <div className="p-6 sm:p-10 space-y-6">
        <TVLoadingSkeleton count={6} type="artist" />
      </div>
    );
  }

  // If an artist is selected, show the Artist Detail 10-Foot Stage
  if (selectedArtist) {
    return (
      <div className="p-6 sm:p-10 space-y-8 pb-36 sm:pb-44 max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          type="button"
          tabIndex={0}
          onClick={() => setSelectedArtist(null)}
          className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm"
        >
          <ArrowLeft size={18} />
          <span>All Artists</span>
        </button>

        {/* Artist Hero Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 p-8 rounded-3xl border border-slate-800 shadow-xl">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-sky-400 shadow-2xl shrink-0">
            <img
              src={selectedArtist.image}
              alt={selectedArtist.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, 'artist')}
            />
          </div>

          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-black uppercase tracking-wider border border-sky-500/30">
                Verified Artist
              </span>
              <span className="text-xs font-bold text-slate-400">
                {selectedArtist.monthlyListeners} Monthly Listeners
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-100">
              {selectedArtist.name}
            </h1>
            {selectedArtist.nameHindi && (
              <h2 className="text-2xl sm:text-3xl font-bold text-sky-400">
                {selectedArtist.nameHindi}
              </h2>
            )}

            <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
              {selectedArtist.bio}
            </p>

            <div className="pt-3">
              <button
                type="button"
                tabIndex={0}
                onClick={() => playSongList(artistSongs, 0)}
                disabled={artistSongs.length === 0}
                className="tv-card-focus flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-lg shadow-xl shadow-sky-500/30"
              >
                <Play size={22} className="fill-current ml-0.5" />
                <span>Play All Songs ({artistSongs.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top Songs */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <Music size={22} className="text-sky-400" />
            <span>Top Songs by {selectedArtist.name}</span>
          </h3>

          <div className="space-y-2.5">
            {artistSongs.map((song, idx) => (
              <SongCard key={song.id} song={song} songList={artistSongs} index={idx} layout="row" />
            ))}
          </div>
        </section>

        {/* Albums by this artist */}
        {artistAlbums.length > 0 && (
          <section className="space-y-4 pt-4">
            <h3 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
              <Disc size={22} className="text-purple-400" />
              <span>Albums & Soundtracks</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {artistAlbums.map(album => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Artists Directory Grid
  return (
    <div className="p-6 sm:p-10 space-y-6 pb-36 sm:pb-44 max-w-7xl mx-auto">
      <div className="flex items-center justify-between bg-slate-900/60 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-3">
            <Users size={28} className="text-sky-400" />
            <span>Top Artists</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Explore legendary vocalists, playback icons, and composers
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
        {artists.map((artist) => (
          <ArtistCard key={artist.id} artist={artist} />
        ))}
      </div>
    </div>
  );
};
