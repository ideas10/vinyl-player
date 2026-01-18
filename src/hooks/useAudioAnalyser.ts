import { useCallback, useRef, useEffect } from 'react';

interface UseAudioAnalyserOptions {
  fftSize?: number;
  smoothingTimeConstant?: number;
}

export function useAudioAnalyser(
  analyser: AnalyserNode | null,
  isPlaying: boolean,
  onFrame: (frequencyData: Uint8Array) => void,
  options: UseAudioAnalyserOptions = {}
) {
  const animationFrameRef = useRef<number | null>(null);
  const { fftSize = 256 } = options;

  const animate = useCallback(() => {
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    onFrame(dataArray);

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [analyser, onFrame]);

  useEffect(() => {
    if (analyser) {
      analyser.fftSize = fftSize;
    }
  }, [analyser, fftSize]);

  useEffect(() => {
    if (isPlaying && analyser) {
      animate();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, analyser, animate]);
}
