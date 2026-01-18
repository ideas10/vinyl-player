import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Track } from '../types';

interface PlaylistStore {
  tracks: Track[];
  currentIndex: number;
  originalOrder: Track[];

  addTrack: (track: Omit<Track, 'id'>) => void;
  removeTrack: (id: string) => void;
  setCurrentIndex: (index: number) => void;
  nextTrack: (isShuffled: boolean) => Track | null;
  previousTrack: () => Track | null;
  shuffleTracks: () => void;
  restoreOrder: () => void;
  clearPlaylist: () => void;
  getCurrentTrack: () => Track | null;
}

export const usePlaylistStore = create<PlaylistStore>((set, get) => ({
  tracks: [],
  currentIndex: -1,
  originalOrder: [],

  addTrack: (trackData) => {
    const track: Track = {
      ...trackData,
      id: uuidv4(),
    };
    set((state) => ({
      tracks: [...state.tracks, track],
      originalOrder: [...state.originalOrder, track],
      currentIndex: state.currentIndex === -1 ? 0 : state.currentIndex,
    }));
  },

  removeTrack: (id) =>
    set((state) => {
      const newTracks = state.tracks.filter((t) => t.id !== id);
      const newOriginalOrder = state.originalOrder.filter((t) => t.id !== id);
      let newIndex = state.currentIndex;

      if (newTracks.length === 0) {
        newIndex = -1;
      } else if (state.currentIndex >= newTracks.length) {
        newIndex = newTracks.length - 1;
      }

      return {
        tracks: newTracks,
        originalOrder: newOriginalOrder,
        currentIndex: newIndex,
      };
    }),

  setCurrentIndex: (index) => set({ currentIndex: index }),

  nextTrack: (isShuffled) => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return null;

    let nextIndex: number;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * tracks.length);
    } else {
      nextIndex = (currentIndex + 1) % tracks.length;
    }

    set({ currentIndex: nextIndex });
    return tracks[nextIndex];
  },

  previousTrack: () => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return null;

    const prevIndex = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
    set({ currentIndex: prevIndex });
    return tracks[prevIndex];
  },

  shuffleTracks: () =>
    set((state) => {
      const shuffled = [...state.tracks].sort(() => Math.random() - 0.5);
      return { tracks: shuffled };
    }),

  restoreOrder: () =>
    set((state) => ({
      tracks: [...state.originalOrder],
    })),

  clearPlaylist: () =>
    set({
      tracks: [],
      currentIndex: -1,
      originalOrder: [],
    }),

  getCurrentTrack: () => {
    const { tracks, currentIndex } = get();
    return currentIndex >= 0 && currentIndex < tracks.length
      ? tracks[currentIndex]
      : null;
  },
}));
