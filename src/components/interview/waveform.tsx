'use client';

import React, { useEffect, useRef } from 'react';

interface WaveformProps {
  isSpeaking: boolean;
  volume: number; // 0 ~ 100 사이의 값
  color?: string;
}

/**
 * 실시간 오디오 파형 비주얼라이저
 * Canvas를 사용하여 부드러운 사인파 형태의 웨이브를 그립니다.
 */
export const Waveform = ({ isSpeaking, volume, color = '#71717a' }: WaveformProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // 여러 개의 사인파를 겹쳐서 풍성한 느낌 연출
      const waves = [
        { amplitude: 0.5, frequency: 0.02, opacity: 0.2 },
        { amplitude: 0.8, frequency: 0.01, opacity: 0.4 },
        { amplitude: 0.3, frequency: 0.04, opacity: 0.1 },
      ];

      // 볼륨에 따른 진폭 조절 (말할 때 더 크게)
      const baseAmplitude = isSpeaking ? 20 + volume * 0.5 : 5 + volume * 0.2;
      
      waves.forEach((wave) => {
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = `${color}${Math.floor(wave.opacity * 255).toString(16).padStart(2, '0')}`;
        
        for (let x = 0; x < width; x++) {
          const y = height / 2 + 
            Math.sin(x * wave.frequency + phaseRef.current) * 
            (baseAmplitude * wave.amplitude);
          
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // 위상 변화 속도 (볼륨이 높을수록 빠르게)
      phaseRef.current += 0.05 + (volume * 0.001);
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [isSpeaking, volume, color]);

  return (
    <canvas 
      ref={canvasRef} 
      width={600} 
      height={150} 
      className="w-full h-32 opacity-80"
    />
  );
};
