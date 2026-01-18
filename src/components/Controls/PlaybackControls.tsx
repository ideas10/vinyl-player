import { usePlayerStore } from '../../store/playerStore';
import { usePlaylistStore } from '../../store/playlistStore';
import type { RepeatMode } from '../../types';
import './PlaybackControls.css';

interface PlaybackControlsProps {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function PlaybackControls({ onPlay, onPause, onNext, onPrevious }: PlaybackControlsProps) {
  const { isPlaying, repeatMode, isShuffled, setRepeatMode, toggleShuffle } = usePlayerStore();
  const { tracks } = usePlaylistStore();

  const cycleRepeatMode = () => {
    const modes: RepeatMode[] = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'one':
        return '🔂';
      case 'all':
        return '🔁';
      default:
        return '➡️';
    }
  };

  const hasTrack = tracks.length > 0;

  return (
    <div className="playback-controls">
      <button
        className={`control-btn shuffle-btn ${isShuffled ? 'active' : ''}`}
        onClick={toggleShuffle}
        title="Shuffle"
        disabled={!hasTrack}
      >
        🔀
      </button>

      <button
        className="control-btn prev-btn"
        onClick={onPrevious}
        title="Previous"
        disabled={!hasTrack}
      >
        ⏮️
      </button>

      <button
        className="control-btn play-btn"
        onClick={isPlaying ? onPause : onPlay}
        title={isPlaying ? 'Pause' : 'Play'}
        disabled={!hasTrack}
      >
        {isPlaying ? '⏸️' : '▶️'}
      </button>

      <button
        className="control-btn next-btn"
        onClick={onNext}
        title="Next"
        disabled={!hasTrack}
      >
        ⏭️
      </button>

      <button
        className={`control-btn repeat-btn ${repeatMode !== 'none' ? 'active' : ''}`}
        onClick={cycleRepeatMode}
        title={`Repeat: ${repeatMode}`}
        disabled={!hasTrack}
      >
        {getRepeatIcon()}
      </button>
    </div>
  );
}
