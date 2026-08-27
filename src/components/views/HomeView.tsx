import React, { useEffect, useState } from 'react';
import { Play, Sparkles, Flame, Users, Disc, ChevronRight, Heart, Clock } from 'lucide-react';
import { Song, Artist, Album, GenreCategory } from '../../types/music';
import { musicService } from '../../services/musicService';
import { usePlayer } from '../../context/PlayerContext';
import { SongCard } from '../cards/SongCard';
import { ArtistCard } from '../cards/ArtistCard';
import { AlbumCard } from '../cards/AlbumCard';
import { TVLoadingSkeleton } from '../common/LoadingSkeleton';
import { TVErrorState } from '../common/EmptyState';

export const HomeView: React.FC = () => {
  const {
    playSong,
    playSongList,
    setActiveSection,
    setSelectedArtist,
    setSelectedAlbum,
    setSelectedCategory,
    favorites,
    recentlyPlayed,
    isFavorite,
    toggleFavorite
  } = usePlayer();
  const [featuredSong, setFeaturedSong] = useState<Song | null>(null);
  const [newReleases, setNewReleases] = useState<Song[]>([]);
  const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [genres, setGenres] = useState<GenreCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [allSongs, newSongs, trendSongs, allArtists, allAlbums, allGenres] = await Promise.all([
        musicService.getSongs(),
        musicService.getNewReleases(),
        musicService.getTrendingHindi(),
        musicService.getArtists(),
        musicService.getAlbums(),
        musicService.getGenres(),
      ]);

      if (allSongs.length > 0) {
        setFeaturedSong(allSongs[0]);
      }
      setNewReleases(newSongs);
      setTrendingSongs(trendSongs);
      setArtists(allArtists);
      setAlbums(allAlbums);
      setGenres(allGenres);
    } catch {
      setError('Unable to load music catalog for TV. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-6 sm:p-10 space-y-10">
        <div className="h-64 bg-slate-800/40 rounded-3xl animate-pulse" />
        <TVLoadingSkeleton count={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 sm:p-10">
        <TVErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 space-y-12 pb-36 sm:pb-44">
      {/* Hero Featured Spotlight Banner */}
      {featuredSong ? (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900/90 to-sky-950/70 border border-slate-700/80 p-6 sm:p-10 shadow-2xl">
          <div
            className="absolute right-0 top-0 bottom-0 w-full sm:w-2/3 bg-cover bg-center opacity-30 mask-radial pointer-events-none"
            style={{ backgroundImage: `url(${featuredSong.artwork})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0f17] via-[#0b0f17]/90 to-transparent pointer-events-none" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full bg-sky-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                <Sparkles size={14} />
                <span>Spotlight Track</span>
              </span>
              <span className="text-xs font-bold text-slate-400">
                {featuredSong.plays || 'Popular'}
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-tight">
              {featuredSong.title}
            </h2>

            {featuredSong.titleHindi && (
              <p className="text-xl sm:text-2xl font-bold text-sky-400">
                {featuredSong.titleHindi}
              </p>
            )}

            <p className="text-base sm:text-lg text-slate-300">
              {featuredSong.artist} • <span className="text-slate-400">{featuredSong.album} ({featuredSong.releaseYear || 2025})</span>
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                tabIndex={0}
                onClick={() => playSong(featuredSong, trendingSongs)}
                className="tv-card-focus flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-lg shadow-xl shadow-sky-500/30 transition-all"
              >
                <Play size={22} className="fill-current ml-0.5" />
                <span>Play Now</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={() => toggleFavorite(featuredSong)}
                className={`tv-card-focus flex items-center gap-2 px-6 py-4 rounded-2xl border font-bold text-base transition-all ${
                  isFavorite(featuredSong.id)
                    ? 'bg-rose-950/80 border-rose-500 text-rose-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 hover:text-rose-400'
                }`}
              >
                <Heart size={20} className={isFavorite(featuredSong.id) ? 'fill-rose-500 text-rose-500' : ''} />
                <span>{isFavorite(featuredSong.id) ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={() => {
                  const alb = albums.find(a => a.id === featuredSong.albumId);
                  if (alb) setSelectedAlbum(alb);
                  else setActiveSection('albums');
                }}
                className="tv-card-focus flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700 transition-all"
              >
                <Disc size={20} className="text-sky-400" />
                <span>View Album</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-sky-950/50 to-slate-900 border border-sky-800/40 p-6 sm:p-10 shadow-2xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full bg-sky-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                <Sparkles size={14} />
                <span>NEXA MUSIC TV</span>
              </span>
              <span className="text-xs font-bold text-sky-300">
                10-Foot Experience for Google TV & Android TV
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-tight">
              Search & Play Any Music on TV
            </h2>

            <p className="text-base sm:text-lg text-slate-300">
              Discover millions of Hindi songs, Bollywood soundtracks, Sufi ballads, and indie hits with your TV remote.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                tabIndex={0}
                onClick={() => setActiveSection('search')}
                className="tv-card-focus flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-slate-950 font-black text-lg shadow-xl shadow-sky-500/30 transition-all"
              >
                <Sparkles size={20} />
                <span>Search Music</span>
              </button>

              <button
                type="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedCategory('all');
                  setActiveSection('songs');
                }}
                className="tv-card-focus flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700 transition-all"
              >
                <Disc size={20} className="text-sky-400" />
                <span>Browse Genres</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Favorites Rail (if any exists) */}
      {favorites.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
                <Heart size={24} className="fill-rose-500 text-rose-500" />
                <span>Your Favorites</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">Quick access to your saved songs ({favorites.length})</p>
            </div>
            <button
              type="button"
              tabIndex={0}
              onClick={() => setActiveSection('favorites')}
              className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
            >
              <span>View All</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {favorites.slice(0, 5).map((song, idx) => (
              <SongCard key={`fav-${song.id}`} song={song} songList={favorites} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Played Rail (if any exists) */}
      {recentlyPlayed.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
                <Clock size={24} className="text-sky-400" />
                <span>Recently Played</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">Pick up where you left off</p>
            </div>
            <button
              type="button"
              tabIndex={0}
              onClick={() => setActiveSection('history')}
              className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
            >
              <span>View History</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {recentlyPlayed.slice(0, 5).map((song, idx) => (
              <SongCard key={`recent-${song.id}-${idx}`} song={song} songList={recentlyPlayed} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Mood & Genre Quick Select Pills */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <Sparkles size={22} className="text-amber-400" />
            <span>Moods & Genres</span>
          </h3>
          <button
            type="button"
            tabIndex={0}
            onClick={() => {
              setSelectedCategory('all');
              setActiveSection('songs');
            }}
            className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
          >
            <span>Explore All</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {genres.slice(1, 9).map((genre) => (
            <button
              key={genre.id}
              type="button"
              tabIndex={0}
              onClick={() => {
                setSelectedCategory(genre.id);
                setActiveSection('songs');
              }}
              className={`tv-card-focus flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br ${genre.color} text-left border border-white/10 shadow-lg text-white transition-all`}
            >
              <div>
                <div className="font-extrabold text-base sm:text-lg leading-snug">{genre.name}</div>
              </div>
              <span className="text-xs font-bold px-2 py-1 rounded-md bg-black/30 backdrop-blur-sm">
                {genre.songCount} Songs
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 1. New Releases */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <span>New Releases</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">Fresh singles & soundtracks</p>
          </div>
          <button
            type="button"
            tabIndex={0}
            onClick={() => playSongList(newReleases)}
            className="tv-card-focus flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm"
          >
            <Play size={16} className="fill-current text-sky-400" />
            <span>Play All</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {newReleases.map((song, idx) => (
            <SongCard key={song.id} song={song} songList={newReleases} index={idx} />
          ))}
        </div>
      </section>

      {/* 2. Trending Hits */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
              <Flame size={24} className="text-amber-400" />
              <span>Trending Hits</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">Most played hits and popular tracks</p>
          </div>
          <button
            type="button"
            tabIndex={0}
            onClick={() => setActiveSection('songs')}
            className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
          >
            <span>See All Songs</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {trendingSongs.map((song, idx) => (
            <SongCard key={song.id} song={song} songList={trendingSongs} index={idx} />
          ))}
        </div>
      </section>

      {/* 3. Featured Artists Rail */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
              <Users size={24} className="text-sky-400" />
              <span>Top Artists</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">Popular vocalists & music maestros</p>
          </div>
          <button
            type="button"
            tabIndex={0}
            onClick={() => setActiveSection('artists')}
            className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
          >
            <span>View All Artists</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {artists.slice(0, 6).map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      </section>

      {/* 4. Popular Movie Soundtracks Rail */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2.5">
              <Disc size={24} className="text-purple-400" />
              <span>Soundtracks & Albums</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">Timeless soundtracks & albums</p>
          </div>
          <button
            type="button"
            tabIndex={0}
            onClick={() => setActiveSection('albums')}
            className="tv-card-focus flex items-center gap-1 text-sm font-bold text-sky-400 hover:text-sky-300"
          >
            <span>View All Albums</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-5">
          {albums.slice(0, 4).map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>
    </div>
  );
};
