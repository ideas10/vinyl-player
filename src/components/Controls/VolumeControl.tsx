import { useCallback } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import './VolumeControl.css';

export function VolumeControl() {
  const { volume, isMuted, setVolume, toggleMute } = usePlayerStore();

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setVolume(parseFloat(e.target.value));
    },
    [setVolume]
  );

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) return '🔇';
    if (volume < 0.33) return '🔈';
    if (volume < 0.66) return '🔉';
    return '🔊';
  };

  return (
    <div className="volume-control">
      <button
        className="volume-btn"
        onClick={toggleMute}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {getVolumeIcon()}
      </button>
      <input
        type="range"
        className="volume-slider"
        min="0"
        max="1"
        step="0.01"
        value={isMuted ? 0 : volume}
        onChange={handleVolumeChange}
        title={`Volume: ${Math.round(volume * 100)}%`}
      />
    </div>
  );
}
