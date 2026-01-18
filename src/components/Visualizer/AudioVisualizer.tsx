import { useRef, useEffect, useCallback } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import './AudioVisualizer.css';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  mode?: 'bars' | 'waveform';
}

export function AudioVisualizer({ analyser, mode = 'bars' }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const { isPlaying } = usePlayerStore();

  const drawBars = useCallback(
    (ctx: CanvasRenderingContext2D, dataArray: Uint8Array, width: number, height: number) => {
      const barCount = 32;
      const barWidth = width / barCount - 2;
      const barGap = 2;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * dataArray.length);
        const value = dataArray[dataIndex];
        const barHeight = (value / 255) * height * 0.9;

        const x = i * (barWidth + barGap);
        const y = height - barHeight;

        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(x, height, x, y);
        gradient.addColorStop(0, '#8b6914');
        gradient.addColorStop(0.5, '#c9a227');
        gradient.addColorStop(1, '#d4b02a');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        ctx.fill();

        // Add glow effect
        ctx.shadowColor = 'rgba(201, 162, 39, 0.5)';
        ctx.shadowBlur = 10;
      }
    },
    []
  );

  const drawWaveform = useCallback(
    (ctx: CanvasRenderingContext2D, dataArray: Uint8Array, width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);

      ctx.beginPath();
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(201, 162, 39, 0.5)';
      ctx.shadowBlur = 10;

      const sliceWidth = width / dataArray.length;
      let x = 0;

      for (let i = 0; i < dataArray.length; i++) {
        const value = dataArray[i] / 255;
        const y = (value * height) / 2 + height / 4;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.stroke();
    },
    []
  );

  const animate = useCallback(() => {
    if (!canvasRef.current || !analyser) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    if (mode === 'bars') {
      analyser.getByteFrequencyData(dataArray);
      drawBars(ctx, dataArray, canvas.width, canvas.height);
    } else {
      analyser.getByteTimeDomainData(dataArray);
      drawWaveform(ctx, dataArray, canvas.width, canvas.height);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [analyser, mode, drawBars, drawWaveform]);

  useEffect(() => {
    if (isPlaying && analyser) {
      animate();
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      // Draw idle state
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          // Draw baseline
          ctx.strokeStyle = 'rgba(201, 162, 39, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, canvasRef.current.height / 2);
          ctx.lineTo(canvasRef.current.width, canvasRef.current.height / 2);
          ctx.stroke();
        }
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, analyser, animate]);

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const container = canvasRef.current.parentElement;
        if (container) {
          canvasRef.current.width = container.clientWidth;
          canvasRef.current.height = container.clientHeight;
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="visualizer-container">
      <canvas ref={canvasRef} className="visualizer-canvas" />
      {!isPlaying && (
        <div className="visualizer-idle">
          <span>Audio Visualizer</span>
        </div>
      )}
    </div>
  );
}
