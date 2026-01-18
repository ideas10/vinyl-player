import { useState, useCallback } from 'react';
import type { Track } from '../../types';
import { createTrackFromUrl } from '../../utils/fileUtils';
import './AddTrackModal.css';

interface AddTrackModalProps {
  onClose: () => void;
  onAdd: (track: Omit<Track, 'id'>) => void;
}

export function AddTrackModal({ onClose, onAdd }: AddTrackModalProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (!url.trim()) {
        setError('Please enter a URL');
        return;
      }

      try {
        new URL(url);
      } catch {
        setError('Please enter a valid URL');
        return;
      }

      const trackData = createTrackFromUrl(url.trim(), title.trim() || undefined);
      onAdd(trackData);
    },
    [url, title, onAdd]
  );

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>Add Track from URL</h3>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="url">Audio URL</label>
            <input
              id="url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/audio.mp3"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="title">Title (optional)</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Track title"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Track
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
