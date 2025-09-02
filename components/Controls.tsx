import React, { useRef, useEffect } from 'react';
import { MicIcon, StopIcon } from './Icons';

interface AudioVisualizerProps {
  analyserNode: AnalyserNode | null;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ analyserNode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!analyserNode || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    let animationFrameId: number;

    const draw = () => {
      if (!analyserNode || !canvasCtx) return;

      const bufferLength = analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserNode.getByteTimeDomainData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      canvasCtx.lineWidth = 3;
      canvasCtx.strokeStyle = '#60a5fa'; // blue-400
      canvasCtx.beginPath();

      const sliceWidth = canvas.width * 1.0 / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;

        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      canvasCtx.lineTo(canvas.width, canvas.height / 2);
      canvasCtx.stroke();
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [analyserNode]);

  return <canvas ref={canvasRef} width="500" height="100" className="w-full h-24 rounded-lg" />;
};

interface ControlsProps {
  isRecording: boolean;
  stopRecording: () => void;
  analyserNode: AnalyserNode | null;
  recordingTime: number;
}

export const Controls: React.FC<ControlsProps> = ({ isRecording, stopRecording, analyserNode, recordingTime }) => {

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <AudioVisualizer analyserNode={analyserNode} />
      
      <div className="flex flex-col items-center">
          <button
            onClick={stopRecording}
            className="flex items-center justify-center w-20 h-20 rounded-full text-white font-bold shadow-2xl transition-all duration-300 ease-in-out transform hover:scale-105 bg-red-500 animate-pulse-bg"
            aria-label="Stop recording"
          >
            <StopIcon className="w-8 h-8" />
          </button>
          <span className="mt-2 text-gray-400 text-sm font-mono">{formatTime(recordingTime)}</span>
      </div>
    </div>
  );
};