import type { Track } from '../types';

export function extractMetadataFromFile(file: File): Omit<Track, 'id'> {
  const url = URL.createObjectURL(file);
  const fileName = file.name.replace(/\.[^/.]+$/, '');

  // Try to extract artist and title from filename (format: "Artist - Title")
  const parts = fileName.split(' - ');
  let artist = 'Unknown Artist';
  let title = fileName;

  if (parts.length >= 2) {
    artist = parts[0].trim();
    title = parts.slice(1).join(' - ').trim();
  }

  return {
    title,
    artist,
    duration: 0, // Will be set when audio loads
    url,
    isLocal: true,
  };
}

export function createTrackFromUrl(url: string, title?: string): Omit<Track, 'id'> {
  const fileName = url.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'Unknown';

  return {
    title: title || fileName,
    artist: 'Unknown Artist',
    duration: 0,
    url,
    isLocal: false,
  };
}

export function revokeTrackUrl(track: Track): void {
  if (track.isLocal && track.url.startsWith('blob:')) {
    URL.revokeObjectURL(track.url);
  }
}

export function isValidAudioFile(file: File): boolean {
  const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/flac', 'audio/aac', 'audio/m4a'];
  return validTypes.includes(file.type) || /\.(mp3|wav|ogg|flac|aac|m4a)$/i.test(file.name);
}
