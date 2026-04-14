'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DeviceCheck } from './device-check';
import { PrepGuide } from './prep-guide';
import { ArrowRight, ArrowLeft } from 'lucide-react';

interface PrepScreenProps {
  onStart: () => void;
  onBack: () => void;
}

/**
 * 3단계: 장치 점검 및 준비 화면
 * 마이크 테스트와 준비 가이드 체크리스트를 포함합니다.
 */
export const PrepScreen = ({ onStart, onBack }: PrepScreenProps) => {
  const [isDeviceReady, setIsDeviceReady] = useState(false);
  const [isGuideChecked, setIsGuideChecked] = useState(false);

  const canStart = isDeviceReady && isGuideChecked;

  return (
    <div className="h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col overflow-hidden w-full">
      {/* 1. 상단 영역 (Header) */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-zinc-200/60 px-8 py-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-zinc-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">오프라인</span>
          </div>
          <h1 className="text-xl font-black tracking-tighter mt-0.5 text-zinc-900 uppercase leading-none">
            AI 면접 <span className="text-zinc-400 opacity-40 italic font-medium">전문가</span>
          </h1>
        </div>

        {/* 상단 중앙 내비게이션 */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-zinc-100 rounded-full transition-all group"
          >
            <ArrowLeft size={16} className="text-zinc-400 group-hover:text-zinc-900" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-0.5 opacity-60">단계 02</span>
            <span className="text-xs font-black text-zinc-900 uppercase tracking-[0.2em]">장치 점검 및 준비</span>
          </div>
        </div>

        <div className="w-[120px]" />
      </header>

      {/* 2. 중앙 영역 (Main Content) */}
      <main className="flex-1 w-full mx-auto px-6 py-12 flex flex-col items-center justify-center min-h-0 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-3xl space-y-12"
        >
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black tracking-tighter text-zinc-900 uppercase">면접 준비</h2>
            <p className="text-zinc-500 font-bold text-sm">
              최상의 면접 환경을 위해 장치를 점검하고 준비 사항을 확인해 주세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* 장치 점검 섹션 */}
            <div className="space-y-4">
              <DeviceCheck onReady={setIsDeviceReady} />
            </div>

            {/* 준비 가이드 섹션 */}
            <div className="space-y-4">
              <PrepGuide onAllChecked={setIsGuideChecked} />
            </div>
          </div>

          {/* 시작 버튼 */}
          <div className="flex flex-col items-center gap-4 pt-4">
            <button
              onClick={onStart}
              disabled={!canStart}
              className={`
                w-full max-w-sm h-16 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300
                font-bold text-xl tracking-tight shadow-sm
                ${canStart 
                  ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900' 
                  : 'bg-zinc-50 text-zinc-300 cursor-not-allowed border border-zinc-100'}
              `}
            >
              면접 시작하기
              <ArrowRight className={`w-5 h-5 transition-transform duration-300 ${canStart ? 'translate-x-0' : '-translate-x-1 opacity-0'}`} />
            </button>
            
            {!canStart && (
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 animate-pulse">
                모든 체크리스트를 완료하면 시작할 수 있습니다.
              </p>
            )}
          </div>
        </motion.div>
      </main>

      {/* 3. 하단 영역 (Footer) */}
      <footer className="py-6 border-t border-zinc-100 bg-white/50 shrink-0">
        <p className="text-[10px] font-black text-zinc-400 text-center tracking-[0.3em] uppercase opacity-40">
          하드웨어 및 환경 최적화 프로토콜 • 2026
        </p>
      </footer>
    </div>
  );
};
