"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Mic, MicOff, CheckCircle2, AlertCircle } from "lucide-react";
import { VibeHorizontalEqualizer } from "@/components/ui/vibe-visualizer";
import { VibeBadge } from "@/components/ui/vibe-badge";

import { type DeviceCheck as DeviceCheckStatus } from "@/types";

interface DeviceCheckProps {
  onStatusChange: (status: DeviceCheckStatus) => void;
  onReady: (isReady: boolean) => void;
}

/**
 * 장치 점검 컴포넌트 (Compact Version)
 * 마이크 권한을 요청하고 가로형 이퀄라이저를 통해 입력을 시각화합니다.
 */
export const DeviceCheck = ({ onStatusChange, onReady }: DeviceCheckProps) => {
  const [permission, setPermission] = useState<
    "pending" | "granted" | "denied"
  >("pending");
  const [volume, setVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startAnalysis = useCallback(
    (stream: MediaStream) => {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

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

        let sum = 0; sum = sum; // Avoid unused variable if sum is used differently
        let total = 0;
        for (let i = 0; i < bufferLength; i++) {
          total += dataArray[i];
        }
        const average = total / bufferLength;
        // 볼륨 값을 0~1 사이로 정규화 (VibeEqualizer 용)
        const normalizedVolume = Math.min(1, average / 128);
        setVolume(normalizedVolume);

        if (average > 10 && !isReadyTriggered) {
          isReadyTriggered = true;
          onReady(true);
          onStatusChange({
            mic: true,
            speaker: true, // 스피커는 기본적으로 true로 간주 (오디오 컨텍스트 활성화됨)
            camera: false, // 카메라는 현재 미사용
            env: true,
          });
        }

        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
    },
    [onReady, onStatusChange],
  );

  useEffect(() => {
    let isMounted = true;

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
    <div className="flex flex-col items-center gap-6 w-full">
      {/* 1. 상단 상태 헤더 (PrepGuide와 대칭) */}
      <div className="flex items-center justify-between w-full">
        <h3 className="text-xl font-black tracking-tighter text-zinc-900 uppercase">
          마이크 체크
        </h3>
        {permission === "granted" ? (
          <VibeBadge variant="live" dot className="px-3">
            정상
          </VibeBadge>
        ) : (
          <VibeBadge
            variant={permission === "denied" ? "error" : "outline"}
            dot
            className="px-3"
          >
            {permission === "denied" ? "권한 거부" : "대기 중"}
          </VibeBadge>
        )}
      </div>

      {/* 2. 가로형 이퀄라이저 (메인 비주얼) - 중앙 정렬 및 영역 활용 */}
      <div className="flex flex-1 items-center justify-center py-4 w-full bg-zinc-50/50 rounded-3xl border border-zinc-100/50">
        <VibeHorizontalEqualizer volume={volume} />
      </div>

      {/* 3. 상태 안내 (필요 시 노출) */}
      {permission === "denied" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-xl border border-red-100"
        >
          <AlertCircle className="w-4 h-4 text-red-500" />
          <p className="text-[10px] font-bold text-red-600 uppercase tracking-tighter">
            브라우저 설정에서 마이크 권한을 허용해주세요.
          </p>
        </motion.div>
      )}
    </div>
  );
};
