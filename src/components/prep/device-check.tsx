"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, CheckCircle2, AlertCircle } from "lucide-react";

interface DeviceCheckProps {
  onReady: (isReady: boolean) => void;
}

/**
 * 장치 점검 컴포넌트
 * 마이크 권한을 요청하고 실시간 입력 강도를 시각화합니다.
 */
export const DeviceCheck = ({ onReady }: DeviceCheckProps) => {
  const [permission, setPermission] = useState<
    "pending" | "granted" | "denied"
  >("pending");
  const [volume, setVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // 오디오 스트림 분석 로직
  const startAnalysis = useCallback((stream: MediaStream) => {
    // 브라우저 호환성을 위한 AudioContext 타입 정의
    const AudioContextClass = window.AudioContext || 
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      
    const audioContext = new AudioContextClass();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);

    analyser.fftSize = 256;
    source.connect(analyser);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let isReadyTriggered = false;

    const updateVolume = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);

      // 평균 볼륨 계산
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const average = sum / bufferLength;
      setVolume(average);

      // 특정 볼륨 이상 감지되면 준비 완료 상태로 간주 (최초 1회만 실행)
      if (average > 10 && !isReadyTriggered) {
        isReadyTriggered = true;
        onReady(true);
      }

      animationFrameRef.current = requestAnimationFrame(updateVolume);
    };

    updateVolume();
  }, [onReady]);

  useEffect(() => {
    let isMounted = true;

    // 마이크 권한 요청 및 분석 시작
    const initDevice = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        if (!isMounted) return;
        
        streamRef.current = stream;
        setPermission("granted");
        startAnalysis(stream);
      } catch (err) {
        if (!isMounted) return;
        console.error("마이크 권한 거부:", err);
        setPermission("denied");
      }
    };

    initDevice();

    return () => {
      isMounted = false;
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (streamRef.current)
        streamRef.current.getTracks().forEach((track) => track.stop());
    };
  }, [onReady, startAnalysis]);

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          {permission === "granted" ? (
            <Mic className="w-5 h-5 text-green-500" />
          ) : (
            <MicOff className="w-5 h-5 text-red-500" />
          )}
          마이크 상태 점검
        </h3>
        <span className="text-xs font-black uppercase tracking-widest text-zinc-500">
          {permission === "granted"
            ? "Connected"
            : permission === "denied"
              ? "Error"
              : "Checking..."}
        </span>
      </div>

      {/* 마이크 감도 게이지 */}
      <div className="relative h-12 w-full bg-zinc-200/50 dark:bg-zinc-800/50 rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-700/50 backdrop-blur-md">
        <motion.div
          className="absolute inset-y-0 left-0 bg-zinc-900 dark:bg-zinc-100"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(volume * 1.5, 100)}%` }}
          transition={{ type: "spring", bounce: 0, duration: 0.1 }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-tighter mix-blend-difference text-white">
          Real-time Audio Input Level
        </div>
      </div>

      {permission === "denied" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="text-sm text-red-700 dark:text-red-400">
            <p className="font-bold">마이크 권한이 필요합니다.</p>
            <p className="opacity-80">
              브라우저 설정에서 마이크 접근을 허용해주세요.
            </p>
          </div>
        </motion.div>
      )}

      {permission === "granted" && volume > 0 && (
        <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-semibold animate-pulse">
          <CheckCircle2 className="w-4 h-4" />
          음성이 정상적으로 감지되고 있습니다.
        </div>
      )}
    </div>
  );
};
