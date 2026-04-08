'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DeviceCheck } from './device-check';
import { PrepGuide } from './prep-guide';
import { ArrowRight } from 'lucide-react';

interface PrepScreenProps {
  onStart: () => void;
}

/**
 * 3단계: 장치 점검 및 준비 화면
 * 마이크 테스트와 준비 가이드 체크리스트를 포함합니다.
 */
export const PrepScreen = ({ onStart }: PrepScreenProps) => {
  const [isDeviceReady, setIsDeviceReady] = useState(false);
  const [isGuideChecked, setIsGuideChecked] = useState(false);

  const canStart = isDeviceReady && isGuideChecked;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-md mx-auto w-full"
    >
      <div className="space-y-12">
        {/* 헤더 섹션 */}
        <div className="text-center space-y-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 border border-zinc-200/50 dark:border-zinc-700/50 mb-4">
              Step 02: Preparation
            </span>
            <h2 className="text-4xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100 leading-none">
              면접 준비
            </h2>
            <p className="mt-4 text-zinc-500 dark:text-zinc-400 font-medium">
              최상의 면접 환경을 위해 장치를 점검하고<br />준비 사항을 확인해 주세요.
            </p>
          </motion.div>
        </div>

        {/* 장치 점검 섹션 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DeviceCheck onReady={setIsDeviceReady} />
        </motion.div>

        {/* 준비 가이드 섹션 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <PrepGuide onAllChecked={setIsGuideChecked} />
        </motion.div>

        {/* 시작 버튼 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="pt-4"
        >
          <button
            onClick={onStart}
            disabled={!canStart}
            className={`
              w-full py-6 rounded-2xl flex items-center justify-center gap-3 transition-all duration-500
              font-black text-xl tracking-tighter shadow-2xl
              ${canStart 
                ? 'bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 scale-100 hover:scale-[1.02] active:scale-[0.98]' 
                : 'bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600 scale-95 cursor-not-allowed opacity-50'}
            `}
          >
            면접 시작하기
            <ArrowRight className={`w-6 h-6 transition-transform duration-300 ${canStart ? 'translate-x-0' : '-translate-x-2 opacity-0'}`} />
          </button>
          
          {!canStart && (
            <p className="text-center mt-4 text-xs font-bold text-zinc-400 animate-pulse">
              모든 점검 및 체크리스트가 완료되어야 시작할 수 있습니다.
            </p>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};
