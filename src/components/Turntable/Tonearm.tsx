import { useMemo } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import './Tonearm.css';

export function Tonearm() {
  const { isPlaying, currentTime, duration, currentTrack } = usePlayerStore();

  // Calculate arm rotation based on playback progress
  // Rest position: -30deg (off the record)
  // Start position: 0deg (beginning of record)
  // End position: 25deg (near center of record)
  const armRotation = useMemo(() => {
    if (!currentTrack) return -30;
    if (!isPlaying && currentTime === 0) return -30;

    const progress = duration > 0 ? currentTime / duration : 0;
    return progress * 25;
  }, [isPlaying, currentTime, duration, currentTrack]);

  const armState = useMemo(() => {
    if (!currentTrack) return 'rest';
    if (isPlaying) return 'playing';
    if (currentTime > 0) return 'paused';
    return 'rest';
  }, [currentTrack, isPlaying, currentTime]);

  return (
    <div className={`tonearm-container ${armState}`}>
      <div
        className="tonearm"
        style={{ '--arm-rotation': `${armRotation}deg` } as React.CSSProperties}
      >
        <div className="arm-base">
          <div className="arm-pivot" />
        </div>
        <div className="arm-shaft">
          <div className="arm-counterweight" />
        </div>
        <div className="arm-head">
          <div className="cartridge" />
          <div className="stylus" />
        </div>
      </div>
    </div>
  );
}
