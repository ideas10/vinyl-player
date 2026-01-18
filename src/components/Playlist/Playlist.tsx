import { useCallback, useRef, useState } from 'react';
import { usePlaylistStore } from '../../store/playlistStore';
import { usePlayerStore } from '../../store/playerStore';
import type { Track } from '../../types';
import { extractMetadataFromFile, isValidAudioFile, revokeTrackUrl } from '../../utils/fileUtils';
import { formatTime } from '../../utils/formatTime';
import { AddTrackModal } from './AddTrackModal';
import './Playlist.css';

interface PlaylistProps {
  onTrackSelect: (track: Track, index: number) => void;
}

export function Playlist({ onTrackSelect }: PlaylistProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { tracks, currentIndex, addTrack, removeTrack, clearPlaylist } = usePlaylistStore();
  const { currentTrack, isPlaying } = usePlayerStore();

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      Array.from(files).forEach((file) => {
        if (isValidAudioFile(file)) {
          const trackData = extractMetadataFromFile(file);
          addTrack(trackData);
        }
      });
    },
    [addTrack]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect]
  );

  const handleRemoveTrack = useCallback(
    (e: React.MouseEvent, track: Track) => {
      e.stopPropagation();
      revokeTrackUrl(track);
      removeTrack(track.id);
    },
    [removeTrack]
  );

  const handleClearPlaylist = useCallback(() => {
    tracks.forEach((track) => revokeTrackUrl(track));
    clearPlaylist();
  }, [tracks, clearPlaylist]);

  return (
    <div className="playlist-container">
      <div className="playlist-header">
        <h3>Playlist</h3>
        <div className="playlist-actions">
          <button
            className="add-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Add files"
          >
            📁
          </button>
          <button
            className="add-btn"
            onClick={() => setShowModal(true)}
            title="Add URL"
          >
            🔗
          </button>
          {tracks.length > 0 && (
            <button
              className="clear-btn"
              onClick={handleClearPlaylist}
              title="Clear playlist"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files)}
        style={{ display: 'none' }}
      />

      <div
        className={`playlist-content ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {tracks.length === 0 ? (
          <div className="playlist-empty">
            <p>Drop audio files here</p>
            <p className="hint">or click 📁 to browse</p>
          </div>
        ) : (
          <ul className="track-list">
            {tracks.map((track, index) => (
              <li
                key={track.id}
                className={`track-item ${index === currentIndex ? 'active' : ''} ${
                  currentTrack?.id === track.id && isPlaying ? 'playing' : ''
                }`}
                onClick={() => onTrackSelect(track, index)}
              >
                <div className="track-number">
                  {currentTrack?.id === track.id && isPlaying ? (
                    <span className="playing-indicator">▶</span>
                  ) : (
                    index + 1
                  )}
                </div>
                <div className="track-info">
                  <span className="track-title">{track.title}</span>
                  <span className="track-artist">{track.artist}</span>
                </div>
                <div className="track-duration">
                  {track.duration > 0 ? formatTime(track.duration) : '--:--'}
                </div>
                <button
                  className="remove-btn"
                  onClick={(e) => handleRemoveTrack(e, track)}
                  title="Remove track"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {isDragging && (
          <div className="drop-overlay">
            <span>Drop files here</span>
          </div>
        )}
      </div>

      {showModal && (
        <AddTrackModal
          onClose={() => setShowModal(false)}
          onAdd={(trackData) => {
            addTrack(trackData);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
