import { usePlayerStore } from '../../store/playerStore';
import './VinylDisc.css';

interface VinylDiscProps {
  coverUrl?: string;
}

export function VinylDisc({ coverUrl }: VinylDiscProps) {
  const { isPlaying, currentTrack } = usePlayerStore();

  const cover = coverUrl || currentTrack?.coverUrl;

  return (
    <div className={`vinyl-disc ${isPlaying ? 'spinning' : ''}`}>
      <div className="vinyl-grooves">
        <div className="groove groove-1" />
        <div className="groove groove-2" />
        <div className="groove groove-3" />
        <div className="groove groove-4" />
        <div className="groove groove-5" />
      </div>
      <div className="vinyl-label">
        {cover ? (
          <img src={cover} alt="Album cover" className="label-cover" />
        ) : (
          <div className="label-default">
            <div className="label-hole" />
            <span className="label-text">VINYL</span>
          </div>
        )}
      </div>
      <div className="vinyl-highlight" />
    </div>
  );
}
