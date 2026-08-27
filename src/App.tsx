import React from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { useTVNavigation } from './hooks/useTVNavigation';
import { TVHeader } from './components/navigation/TVHeader';
import { TVSidebar } from './components/navigation/TVSidebar';
import { BottomPlayer } from './components/player/BottomPlayer';
import { FullscreenTVPlayer } from './components/player/FullscreenTVPlayer';
import { PersistentYouTubePlayer } from './components/player/PersistentYouTubePlayer';
import { TVRemoteHUD } from './components/TVRemoteHUD';
import { TVErrorBoundary } from './components/TVErrorBoundary';
import { HomeView } from './components/views/HomeView';
import { SearchView } from './components/views/SearchView';
import { SongsView } from './components/views/SongsView';
import { ArtistsView } from './components/views/ArtistsView';
import { AlbumsView } from './components/views/AlbumsView';
import { QueueDrawer } from './components/views/QueueDrawer';
import { FavoritesView } from './components/views/FavoritesView';

const MainLayout: React.FC = () => {
  // Initialize TV remote & D-pad listener
  useTVNavigation();
  const { activeSection } = usePlayer();

  const renderActiveView = () => {
    switch (activeSection) {
      case 'home':
        return <HomeView />;
      case 'search':
        return <SearchView />;
      case 'songs':
        return <SongsView />;
      case 'artists':
        return <ArtistsView />;
      case 'albums':
        return <AlbumsView />;
      case 'favorites':
        return <FavoritesView initialTab="favorites" />;
      case 'history':
        return <FavoritesView initialTab="recent" />;
      case 'queue':
        return <QueueDrawer />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0b0f17] text-[#f1f5f9] overflow-hidden select-none">
      {/* Top TV Bar with Clock and Remote Help */}
      <TVHeader />

      {/* Center Body: Sidebar + Main Content Stage */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left TV Navigation Sidebar */}
        <TVSidebar />

        {/* Main Content Area */}
        <main
          id="tv-main-viewport"
          tabIndex={-1}
          className="flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#0b0f17] via-[#090d16] to-[#070a12] outline-none"
        >
          <TVErrorBoundary fallbackTitle="Section Error">
            {renderActiveView()}
          </TVErrorBoundary>
        </main>
      </div>

      {/* Bottom 10-Foot Music Player */}
      <TVErrorBoundary fallbackTitle="Player Controls Error">
        <BottomPlayer />
      </TVErrorBoundary>

      {/* Persistent Official YouTube IFrame Player (Stays mounted during all navigation) */}
      <TVErrorBoundary fallbackTitle="Media Player Error">
        <PersistentYouTubePlayer />
      </TVErrorBoundary>

      {/* Fullscreen TV Player Modal */}
      <TVErrorBoundary fallbackTitle="Fullscreen Mode Error">
        <FullscreenTVPlayer />
      </TVErrorBoundary>

      {/* Interactive TV Remote Controller HUD */}
      <TVRemoteHUD />
    </div>
  );
};

export default function App() {
  return (
    <TVErrorBoundary fallbackTitle="Application Initialization">
      <PlayerProvider>
        <MainLayout />
      </PlayerProvider>
    </TVErrorBoundary>
  );
}
