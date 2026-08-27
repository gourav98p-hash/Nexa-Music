import React, { useState, useEffect } from 'react';
import { Disc, Play, ArrowLeft, Music, Calendar } from 'lucide-react';
import { Album, Song } from '../../types/music';
import { musicService } from '../../services/musicService';
import { usePlayer } from '../../context/PlayerContext';
import { AlbumCard } from '../cards/AlbumCard';
import { SongCard } from '../cards/SongCard';
import { TVLoadingSkeleton } from '../common/LoadingSkeleton';
import { formatTotalDuration } from '../../utils/formatters';
import { handleImageError } from '../../utils/imageUtils';

export const AlbumsView: React.FC = () => {
  const { selectedAlbum, setSelectedAlbum, playSongList } = usePlayer();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [albumSongs, setAlbumSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    musicService.getAlbums().then(res => {
      setAlbums(res);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedAlbum) {
      musicService.searchYouTube(`${selectedAlbum.title} ${selectedAlbum.artist} songs`, { maxResults: 12 }).then(dynamicSongs => {
        setAlbumSongs(dynamicSongs);
      }).catch(() => {
        setAlbumSongs([]);
      });
    }
  }, [selectedAlbum]);

  if (loading) {
    return (
      <div className="p-6 sm:p-10 space-y-6">
        <TVLoadingSkeleton count={6} />
      </div>
    );
  }

  // If an album is selected, show the Album Detail 10-Foot Stage
  if (selectedAlbum) {
    const totalSecs = albumSongs.reduce((acc, s) => acc + s.duration, 0);

    return (
      <div className="p-6 sm:p-10 space-y-8 pb-36 sm:pb-44 max-w-7xl mx-auto">
        {/* Back button */}
        <button
          type="button"
          tabIndex={0}
          onClick={() => setSelectedAlbum(null)}
          className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm"
        >
          <ArrowLeft size={18} />
          <span>All Soundtracks</span>
        </button>

        {/* Album Hero Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40 p-8 rounded-3xl border border-slate-800 shadow-xl">
          <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl overflow-hidden border-2 border-slate-700 shadow-2xl shrink-0">
            <img
              src={selectedAlbum.artwork}
              alt={selectedAlbum.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, 'album')}
            />
          </div>

          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-black uppercase tracking-wider border border-purple-500/30">
                Movie Soundtrack
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
                <Calendar size={12} />
                <span>{selectedAlbum.year}</span>
              </span>
              <span className="text-xs font-bold text-slate-400">
                {albumSongs.length} Tracks • {formatTotalDuration(totalSecs)}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-100">
              {selectedAlbum.title}
            </h1>
            {selectedAlbum.titleHindi && (
              <h2 className="text-2xl sm:text-3xl font-bold text-sky-400">
                {selectedAlbum.titleHindi}
              </h2>
            )}

            <p className="text-lg text-slate-300 font-semibold">
              Music by: {selectedAlbum.artist}
            </p>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              {selectedAlbum.description}
            </p>

            <div className="pt-3">
              <button
                type="button"
                tabIndex={0}
                onClick={() => playSongList(albumSongs, 0)}
                disabled={albumSongs.length === 0}
                className="tv-card-focus flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-lg shadow-xl shadow-sky-500/30"
              >
                <Play size={22} className="fill-current ml-0.5" />
                <span>Play Album</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tracklist */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <Music size={22} className="text-sky-400" />
            <span>Tracklist</span>
          </h3>

          <div className="space-y-2.5">
            {albumSongs.map((song, idx) => (
              <SongCard key={song.id} song={song} songList={albumSongs} index={idx} layout="row" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Albums Directory Grid
  return (
    <div className="p-6 sm:p-10 space-y-6 pb-36 sm:pb-44 max-w-7xl mx-auto">
      <div className="flex items-center justify-between bg-slate-900/60 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-3">
            <Disc size={28} className="text-purple-400" />
            <span>Soundtracks & Albums</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Immersive soundtrack collections and albums
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {albums.map((album) => (
          <AlbumCard key={album.id} album={album} />
        ))}
      </div>
    </div>
  );
};
