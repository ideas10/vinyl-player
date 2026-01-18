import { useRef, useEffect, useCallback } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { usePlaylistStore } from '../store/playlistStore';
import { useAudioContext } from './useAudioContext';
import type { Track } from '../types';

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { initialize, resume, getFrequencyData, getTimeData, analyser, isInitialized } = useAudioContext();

  const {
    currentTrack,
    isPlaying,
    volume,
    isMuted,
    repeatMode,
    isShuffled,
    setCurrentTrack,
    setCurrentTime,
    setDuration,
    play,
    pause,
    stop,
  } = usePlayerStore();

  const { nextTrack, previousTrack, setCurrentIndex, tracks, currentIndex } = usePlaylistStore();

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = 'anonymous';
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Load track when currentTrack changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    audioRef.current.src = currentTrack.url;
    audioRef.current.load();

    if (isPlaying) {
      audioRef.current.play().catch(console.error);
    }
  }, [currentTrack]);

  // Handle play/pause state
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      resume();
      audioRef.current.play().catch((error) => {
        console.error('Playback failed:', error);
        pause();
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, resume, pause]);

  // Handle volume changes
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      // Initialize AudioContext on first user interaction
      if (!isInitialized) {
        initialize(audio);
      }
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(console.error);
      } else if (repeatMode === 'all' || currentIndex < tracks.length - 1) {
        handleNext();
      } else {
        stop();
      }
    };

    const handleError = (e: Event) => {
      console.error('Audio error:', e);
      pause();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [setCurrentTime, setDuration, repeatMode, isShuffled, stop, pause, currentIndex, tracks.length, isInitialized, initialize]);

  const handlePlay = useCallback(() => {
    if (!audioRef.current) return;

    // Initialize AudioContext if needed (requires user interaction)
    if (!isInitialized) {
      initialize(audioRef.current);
    }
    resume();
    play();
  }, [play, resume, isInitialized, initialize]);

  const handlePause = useCallback(() => {
    pause();
  }, [pause]);

  const handleStop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    stop();
  }, [stop]);

  const handleSeek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, [setCurrentTime]);

  const handleNext = useCallback(() => {
    const next = nextTrack(isShuffled);
    if (next) {
      setCurrentTrack(next);
      if (isPlaying) {
        setTimeout(() => {
          audioRef.current?.play().catch(console.error);
        }, 50);
      }
    }
  }, [nextTrack, isShuffled, setCurrentTrack, isPlaying]);

  const handlePrevious = useCallback(() => {
    const audio = audioRef.current;
    // If more than 3 seconds into the track, restart it
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    const prev = previousTrack();
    if (prev) {
      setCurrentTrack(prev);
      if (isPlaying) {
        setTimeout(() => {
          audioRef.current?.play().catch(console.error);
        }, 50);
      }
    }
  }, [previousTrack, setCurrentTrack, isPlaying]);

  const playTrack = useCallback((track: Track, index: number) => {
    setCurrentIndex(index);
    setCurrentTrack(track);

    if (!isInitialized && audioRef.current) {
      initialize(audioRef.current);
    }

    setTimeout(() => {
      resume();
      play();
    }, 50);
  }, [setCurrentIndex, setCurrentTrack, play, resume, isInitialized, initialize]);

  return {
    audioRef,
    play: handlePlay,
    pause: handlePause,
    stop: handleStop,
    seek: handleSeek,
    next: handleNext,
    previous: handlePrevious,
    playTrack,
    getFrequencyData,
    getTimeData,
    analyser,
    isInitialized,
  };
}
