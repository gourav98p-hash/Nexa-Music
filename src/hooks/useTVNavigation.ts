import { useEffect, useCallback } from 'react';
import { usePlayer } from '../context/PlayerContext';

export function useTVNavigation() {
  const {
    togglePlayPause,
    nextSong,
    prevSong,
    seekRelative,
    adjustVolume,
    toggleMute,
    isFullscreenPlayer,
    setIsFullscreenPlayer,
    selectedArtist,
    setSelectedArtist,
    selectedAlbum,
    setSelectedAlbum,
    setActiveSection,
    activeSection,
    setShowRemoteHud
  } = usePlayer();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // If typing in an actual input element (like search input), only intercept special function keys
    const isInputFocused = document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA';

    // Global Media Keys (Works from anywhere on TV remote)
    if (e.key === 'MediaPlayPause' || (e.code === 'Space' && !isInputFocused)) {
      e.preventDefault();
      togglePlayPause();
      return;
    }

    if (e.key === 'MediaTrackNext' || (e.key === 'n' && !isInputFocused)) {
      e.preventDefault();
      nextSong();
      return;
    }

    if (e.key === 'MediaTrackPrevious' || (e.key === 'p' && !isInputFocused)) {
      e.preventDefault();
      prevSong();
      return;
    }

    // Remote Back Button / Escape / Browser Back / Tizen (10009) / LG (461)
    const isBackKey =
      e.key === 'Escape' ||
      e.key === 'Backspace' ||
      e.key === 'BrowserBack' ||
      e.key === 'GoBack' ||
      (e as any).keyCode === 10009 ||
      (e as any).keyCode === 461 ||
      (e as any).keyCode === 27;

    if (isBackKey) {
      if (isFullscreenPlayer) {
        e.preventDefault();
        setIsFullscreenPlayer(false);
        return;
      }
      if (selectedArtist) {
        e.preventDefault();
        setSelectedArtist(null);
        return;
      }
      if (selectedAlbum) {
        e.preventDefault();
        setSelectedAlbum(null);
        return;
      }
      if (activeSection !== 'home' && !isInputFocused) {
        e.preventDefault();
        setActiveSection('home');
        return;
      }
    }

    // Toggle Fullscreen TV Player (F key or Blue button)
    if ((e.key === 'f' || e.key === 'F') && !isInputFocused) {
      e.preventDefault();
      setIsFullscreenPlayer(!isFullscreenPlayer);
      return;
    }

    // Toggle On-Screen TV Remote HUD (R key or Info/Yellow button)
    if ((e.key === 'r' || e.key === 'R') && !isInputFocused) {
      e.preventDefault();
      setShowRemoteHud(prev => !prev);
      return;
    }

    // Seek / Volume shortcuts ONLY while in dedicated Fullscreen mode
    if (isFullscreenPlayer && !isInputFocused) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekRelative(-10);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekRelative(10);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        adjustVolume(0.05);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        adjustVolume(-0.05);
        return;
      }
    }

    // Page Up / Page Down / Home / End / Channel Keys for Fast TV Scrolling
    const viewport = document.getElementById('tv-main-viewport');
    if (!isFullscreenPlayer && !isInputFocused && viewport) {
      if (e.key === 'PageDown' || e.key === 'ChannelDown' || (e as any).keyCode === 428) {
        e.preventDefault();
        const scrollAmount = Math.max(300, Math.floor(viewport.clientHeight * 0.8));
        try {
          viewport.scrollBy({ top: scrollAmount, behavior: 'smooth' });
        } catch {
          viewport.scrollTop += scrollAmount;
        }
        return;
      }

      if (e.key === 'PageUp' || e.key === 'ChannelUp' || (e as any).keyCode === 427) {
        e.preventDefault();
        const scrollAmount = Math.max(300, Math.floor(viewport.clientHeight * 0.8));
        try {
          viewport.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
        } catch {
          viewport.scrollTop -= scrollAmount;
        }
        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        try {
          viewport.scrollTo({ top: 0, behavior: 'smooth' });
        } catch {
          viewport.scrollTop = 0;
        }
        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        try {
          viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
        } catch {
          viewport.scrollTop = viewport.scrollHeight;
        }
        return;
      }
    }

    // 2D Spatial Focus Navigation & D-Pad for TV
    if (!isFullscreenPlayer && !isInputFocused && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      const activeEl = document.activeElement as HTMLElement | null;
      const isRangeSlider = activeEl && activeEl.tagName === 'INPUT' && (activeEl as HTMLInputElement).type === 'range';
      
      // If user is actively tweaking a slider, let default arrow key adjust value
      if (!isRangeSlider) {
        const focusableSelectors = 'button:not([disabled]), [tabindex="0"], a[href], input:not([disabled])';
        const focusableElements = Array.from(document.querySelectorAll<HTMLElement>(focusableSelectors))
          .filter(el => {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && window.getComputedStyle(el).visibility !== 'hidden';
          });

        if (focusableElements.length > 0) {
          if (!activeEl || activeEl === document.body) {
            e.preventDefault();
            focusableElements[0].focus();
            return;
          }

          const currentRect = activeEl.getBoundingClientRect();
          const currentCenter = {
            x: currentRect.left + currentRect.width / 2,
            y: currentRect.top + currentRect.height / 2,
          };

          let bestCandidate: HTMLElement | null = null;
          let minDistance = Infinity;

          focusableElements.forEach(el => {
            if (el === activeEl) return;
            const r = el.getBoundingClientRect();
            const center = {
              x: r.left + r.width / 2,
              y: r.top + r.height / 2,
            };

            const dx = center.x - currentCenter.x;
            const dy = center.y - currentCenter.y;

            let inDirection = false;
            let directionalDistance = 0;

            if (e.key === 'ArrowRight' && dx > 15) {
              inDirection = true;
              directionalDistance = dx + Math.abs(dy) * 2;
            } else if (e.key === 'ArrowLeft' && dx < -15) {
              inDirection = true;
              directionalDistance = Math.abs(dx) + Math.abs(dy) * 2;
            } else if (e.key === 'ArrowDown' && dy > 15) {
              inDirection = true;
              directionalDistance = dy + Math.abs(dx) * 1.5;
            } else if (e.key === 'ArrowUp' && dy < -15) {
              inDirection = true;
              directionalDistance = Math.abs(dy) + Math.abs(dx) * 1.5;
            }

            if (inDirection && directionalDistance < minDistance) {
              minDistance = directionalDistance;
              bestCandidate = el;
            }
          });

          if (bestCandidate) {
            e.preventDefault();
            (bestCandidate as HTMLElement).focus();
            try {
              (bestCandidate as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
            } catch {
              try {
                (bestCandidate as HTMLElement).scrollIntoView(false);
              } catch {}
            }
            return;
          } else if (viewport) {
            // If no candidate in vertical direction, scroll viewport directly
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              try {
                viewport.scrollBy({ top: 220, behavior: 'smooth' });
              } catch {
                viewport.scrollTop += 220;
              }
              return;
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              try {
                viewport.scrollBy({ top: -220, behavior: 'smooth' });
              } catch {
                viewport.scrollTop -= 220;
              }
              return;
            }
          }
        }
      }
    }

    // Volume +/- and Mute
    if (e.key === 'm' && !isInputFocused) {
      e.preventDefault();
      toggleMute();
      return;
    }
    if ((e.key === '+' || e.key === '=') && !isInputFocused) {
      e.preventDefault();
      adjustVolume(0.05);
      return;
    }
    if ((e.key === '-' || e.key === '_') && !isInputFocused) {
      e.preventDefault();
      adjustVolume(-0.05);
      return;
    }

    // Quick Section Jump Keys (1-8 on remote)
    if (!isInputFocused) {
      if (e.key === '1') { setActiveSection('home'); }
      else if (e.key === '2') { setActiveSection('search'); }
      else if (e.key === '3') { setActiveSection('songs'); }
      else if (e.key === '4') { setActiveSection('artists'); }
      else if (e.key === '5') { setActiveSection('albums'); }
      else if (e.key === '6') { setActiveSection('favorites'); }
      else if (e.key === '7') { setActiveSection('history'); }
      else if (e.key === '8') { setActiveSection('queue'); }
    }
  }, [
    togglePlayPause,
    nextSong,
    prevSong,
    seekRelative,
    adjustVolume,
    toggleMute,
    isFullscreenPlayer,
    setIsFullscreenPlayer,
    selectedArtist,
    setSelectedArtist,
    selectedAlbum,
    setSelectedAlbum,
    setActiveSection,
    activeSection,
    setShowRemoteHud
  ]);

  // Global Keydown Listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Universal Mouse Wheel Scrolling Listener
  // Ensures mouse wheel scrolling works anywhere on the screen (header, sidebar, cards, bottom bar, overlays)
  useEffect(() => {
    const handleGlobalWheel = (e: WheelEvent) => {
      const viewport = document.getElementById('tv-main-viewport');
      if (!viewport) return;

      // Check if target element is inside a horizontally scrollable element (e.g. category pills)
      let target = e.target as HTMLElement | null;
      let isHorizontalOnly = false;

      while (target && target !== document.body && target !== viewport) {
        if (target.scrollWidth > target.clientWidth) {
          const style = window.getComputedStyle(target);
          if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
              isHorizontalOnly = true;
              break;
            }
          }
        }
        target = target.parentElement;
      }

      if (!isHorizontalOnly) {
        const delta = e.deltaY !== undefined ? e.deltaY : (e as any).detail ? (e as any).detail * 40 : 0;
        if (delta !== 0) {
          viewport.scrollTop += delta;
        }
      }
    };

    window.addEventListener('wheel', handleGlobalWheel, { passive: true });
    window.addEventListener('mousewheel', handleGlobalWheel as any, { passive: true });
    window.addEventListener('DOMMouseScroll', handleGlobalWheel as any, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleGlobalWheel);
      window.removeEventListener('mousewheel', handleGlobalWheel as any);
      window.removeEventListener('DOMMouseScroll', handleGlobalWheel as any);
    };
  }, []);
}

