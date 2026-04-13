'use client';

import { motion } from 'motion/react';
import { cn } from 'tailwind-variants';

/**
 * 마이크 입력 볼륨에 따라 동적으로 반응하는 원형 파동 애니메이션
 */
export const MicPulse = ({ isActive, volume, color = "bg-emerald-400", autoPulse = false }: { isActive: boolean; volume: number; color?: string; autoPulse?: boolean }) => {
  return (
    <motion.div
      className={cn("absolute rounded-full", color)}
      style={{
        width: '80px',
        height: '80px',
        left: '50%',
        top: '50%',
        marginLeft: '-40px',
        marginTop: '-40px',
        zIndex: 0,
      }}
      animate={autoPulse ? {
        scale: [1.2, 1.4, 1.2],
        opacity: 0.4,
      } : {
        scale: 1.0 + Math.max(0, volume * 1.5),
        opacity: 0.2 + Math.min(0.6, volume * 2.0),
      }}
      transition={autoPulse ? {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      } : {
        type: "spring",
        stiffness: 300,
        damping: 20,
      }}
    />
  );
};
