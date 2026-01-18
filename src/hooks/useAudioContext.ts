import { useRef, useCallback, useState } from 'react';

interface AudioContextState {
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  sourceNode: MediaElementAudioSourceNode | null;
}

export function useAudioContext() {
  const [isInitialized, setIsInitialized] = useState(false);
  const stateRef = useRef<AudioContextState>({
    audioContext: null,
    analyser: null,
    sourceNode: null,
  });

  const initialize = useCallback((audioElement: HTMLAudioElement) => {
    if (stateRef.current.audioContext) {
      return stateRef.current;
    }

    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;

    const sourceNode = audioContext.createMediaElementSource(audioElement);
    sourceNode.connect(analyser);
    analyser.connect(audioContext.destination);

    stateRef.current = {
      audioContext,
      analyser,
      sourceNode,
    };

    setIsInitialized(true);
    return stateRef.current;
  }, []);

  const resume = useCallback(async () => {
    if (stateRef.current.audioContext?.state === 'suspended') {
      await stateRef.current.audioContext.resume();
    }
  }, []);

  const getFrequencyData = useCallback(() => {
    if (!stateRef.current.analyser) return new Uint8Array(0);
    const dataArray = new Uint8Array(stateRef.current.analyser.frequencyBinCount);
    stateRef.current.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }, []);

  const getTimeData = useCallback(() => {
    if (!stateRef.current.analyser) return new Uint8Array(0);
    const dataArray = new Uint8Array(stateRef.current.analyser.frequencyBinCount);
    stateRef.current.analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }, []);

  return {
    isInitialized,
    initialize,
    resume,
    getFrequencyData,
    getTimeData,
    analyser: stateRef.current.analyser,
  };
}
