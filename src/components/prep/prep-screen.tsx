"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { DeviceCheck } from "./device-check";
import { PrepGuide } from "./prep-guide";
import { ArrowRight, ArrowLeft } from "lucide-react";
import {
  VibeLayout,
  VibeHeader,
  VibeMain,
  VibeFooter,
} from "@/components/ui/vibe-layout";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { VibeButton } from "@/components/ui/vibe-button";

import { type DeviceCheck as DeviceCheckStatus } from "@/types";

interface PrepScreenProps {
  userId: number;
  onStart: (interviewId: number) => void;
  onBack: () => void;
}

/**
 * 3단계: 장치 점검 및 준비 화면 (Vibe Re-Design)
 * 수직 이퀄라이저와 가이드 체크리스트를 최적화된 비율로 배치합니다.
 */
export const PrepScreen = ({ userId, onStart, onBack }: PrepScreenProps) => {
  const [isDeviceReady, setIsDeviceReady] = useState(false);
  const [isGuideChecked, setIsGuideChecked] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState<DeviceCheckStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canStart = isDeviceReady && isGuideChecked && !isSubmitting;

  const handleStart = async () => {
    if (!canStart || !deviceStatus) return;

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/interviews/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceCheck: deviceStatus }),
      });

      if (!res.ok) throw new Error("면접 세션 생성에 실패했습니다.");

      const session = await res.json();
      onStart(session.id);
    } catch (error) {
      alert(error instanceof Error ? error.message : "오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <VibeLayout>
      {/* 1. 상단 영역 (VibeHeader) */}
      <VibeHeader
        title={
          <div className="flex items-center gap-3">
            <VibeButton
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-2 -ml-2"
            >
              <ArrowLeft
                size={18}
                className="text-zinc-400 group-hover:text-zinc-900"
              />
            </VibeButton>
            <VibeBadge variant="outline" dot>
              단계 02
            </VibeBadge>
            <h1 className="text-xl font-black tracking-tighter uppercase">
              면접 환경 체크
            </h1>
          </div>
        }
      ></VibeHeader>

      {/* 2. 중앙 영역 (VibeMain) - 폭 420px 및 여백 완전 동기화 */}
      <VibeMain className="justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[420px] mx-auto space-y-8"
        >
          {/* 수직 스택 구조: DeviceCheck -> PrepGuide */}
          <div className="flex flex-col gap-6">
            {/* 상단: 장치 점검 (중앙 정렬 최적화) */}
            <div className="w-full">
              <DeviceCheck 
                onStatusChange={setDeviceStatus} 
                onReady={setIsDeviceReady} 
              />
            </div>

            {/* 하단: 준비 가이드 (리스트 형태) */}
            <div className="w-full">
              <PrepGuide onAllChecked={setIsGuideChecked} />
            </div>
          </div>

          {/* 하단 핵심 액션 (CTA) - EntryScreen과 동일한 리듬 */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <VibeButton
              onClick={handleStart}
              disabled={!canStart}
              variant={canStart ? "primary" : "secondary"}
              size="lg"
              fullWidth
              className="h-16 text-lg group relative overflow-hidden"
            >
              <div className="flex items-center gap-4 z-10">
                {isSubmitting ? "준비 중..." : "면접 시작하기"}
                {!isSubmitting && (
                  <ArrowRight
                    className={`w-6 h-6 transition-transform duration-500 ${
                      canStart ? "translate-x-1" : "-translate-x-2 opacity-0"
                    }`}
                  />
                )}
              </div>
            </VibeButton>

            <motion.p
              animate={canStart ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
              className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 text-center"
            >
              {canStart
                ? "모든 준비가 완료되었습니다."
                : "모든 체크리스트를 완료하면 시작할 수 있습니다."}
            </motion.p>
          </div>
        </motion.div>
      </VibeMain>

      {/* 3. 하단 영역 (VibeFooter) */}
      <VibeFooter>
        AI Interview Program • Security Protocol v1.5 • 2026
      </VibeFooter>
    </VibeLayout>
  );
};
