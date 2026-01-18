import { VinylDisc } from './VinylDisc';
import { Tonearm } from './Tonearm';
import { usePlayerStore } from '../../store/playerStore';
import './Turntable.css';

export function Turntable() {
  const { currentTrack, isPlaying } = usePlayerStore();

  return (
    <div className={`turntable ${isPlaying ? 'active' : ''}`}>
      <div className="turntable-surface">
        <div className="platter-area">
          <div className="platter">
            <div className="platter-mat">
              <VinylDisc coverUrl={currentTrack?.coverUrl} />
            </div>
            <div className="spindle" />
          </div>
          <Tonearm />
        </div>
        <div className="turntable-details">
          <div className="power-led" />
          <div className="speed-selector">
            <span className="speed active">33</span>
            <span className="speed">45</span>
          </div>
        </div>
      </div>
      <div className="turntable-branding">
        <span className="brand-name">VINYL PLAYER</span>
      </div>
    </div>
  );
}
