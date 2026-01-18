import { useEffect, useCallback } from 'react';
import { Turntable } from './components/Turntable';
import { PlaybackControls, ProgressBar, VolumeControl } from './components/Controls';
import { Playlist } from './components/Playlist';
import { AudioVisualizer } from './components/Visualizer';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { usePlayerStore } from './store/playerStore';
import { usePlaylistStore } from './store/playlistStore';
import './App.css';

function App() {
  const { play, pause, next, previous, seek, playTrack, analyser } = useAudioPlayer();
  const { isPlaying, currentTrack, currentTime } = usePlayerStore();
  const { tracks, getCurrentTrack } = usePlaylistStore();

  // Auto-select first track when playlist is populated
  useEffect(() => {
    if (tracks.length > 0 && !currentTrack) {
      const firstTrack = getCurrentTrack();
      if (firstTrack) {
        usePlayerStore.getState().setCurrentTrack(firstTrack);
      }
    }
  }, [tracks, currentTrack, getCurrentTrack]);

  // Handle play - ensure we have a track selected
  const handlePlay = useCallback(() => {
    if (!currentTrack && tracks.length > 0) {
      const firstTrack = getCurrentTrack();
      if (firstTrack) {
        playTrack(firstTrack, 0);
        return;
      }
    }
    play();
  }, [currentTrack, tracks, getCurrentTrack, playTrack, play]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (isPlaying) {
            pause();
          } else {
            handlePlay();
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) {
            next();
          } else {
            seek(Math.min(currentTime + 10, usePlayerStore.getState().duration));
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) {
            previous();
          } else {
            seek(Math.max(currentTime - 10, 0));
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          {
            const { volume, setVolume } = usePlayerStore.getState();
            setVolume(Math.min(volume + 0.1, 1));
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          {
            const { volume, setVolume } = usePlayerStore.getState();
            setVolume(Math.max(volume - 0.1, 0));
          }
          break;
        case 'KeyM':
          usePlayerStore.getState().toggleMute();
          break;
        case 'KeyS':
          usePlayerStore.getState().toggleShuffle();
          break;
        case 'KeyR':
          {
            const { repeatMode, setRepeatMode } = usePlayerStore.getState();
            const modes: ('none' | 'one' | 'all')[] = ['none', 'all', 'one'];
            const nextMode = modes[(modes.indexOf(repeatMode) + 1) % modes.length];
            setRepeatMode(nextMode);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, currentTime, play, pause, next, previous, seek, handlePlay]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Vinyl Player</h1>
        <p className="app-subtitle">A vintage turntable experience</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <Turntable />
          <div className="controls-section">
            <div className="now-playing">
              {currentTrack ? (
                <>
                  <span className="track-title">{currentTrack.title}</span>
                  <span className="track-artist">{currentTrack.artist}</span>
                </>
              ) : (
                <span className="no-track">No track selected</span>
              )}
            </div>
            <ProgressBar onSeek={seek} />
            <PlaybackControls
              onPlay={handlePlay}
              onPause={pause}
              onNext={next}
              onPrevious={previous}
            />
            <div className="volume-visualizer-row">
              <VolumeControl />
              <AudioVisualizer analyser={analyser} mode="bars" />
            </div>
          </div>
        </div>

        <div className="right-panel">
          <Playlist onTrackSelect={playTrack} />
        </div>
      </main>

      <footer className="app-footer">
        <div className="shortcuts-hint">
          <span>Space: Play/Pause</span>
          <span>Arrows: Seek/Volume</span>
          <span>Shift+Arrows: Prev/Next</span>
          <span>M: Mute</span>
          <span>S: Shuffle</span>
          <span>R: Repeat</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
