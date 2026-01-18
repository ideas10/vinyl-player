import { useRef, useCallback } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import { formatTime } from '../../utils/formatTime';
import './ProgressBar.css';

interface ProgressBarProps {
  onSeek: (time: number) => void;
}

export function ProgressBar({ onSeek }: ProgressBarProps) {
  const { currentTime, duration } = usePlayerStore();
  const progressRef = useRef<HTMLDivElement>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!progressRef.current || duration === 0) return;

      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      const newTime = percentage * duration;

      onSeek(Math.max(0, Math.min(newTime, duration)));
    },
    [duration, onSeek]
  );

  const handleDrag = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.buttons !== 1) return;
      handleClick(e);
    },
    [handleClick]
  );

  return (
    <div className="progress-container">
      <span className="time-display current">{formatTime(currentTime)}</span>
      <div
        className="progress-bar"
        ref={progressRef}
        onClick={handleClick}
        onMouseMove={handleDrag}
      >
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
          <div
            className="progress-handle"
            style={{ left: `${progress}%` }}
          />
        </div>
      </div>
      <span className="time-display duration">{formatTime(duration)}</span>
    </div>
  );
}
