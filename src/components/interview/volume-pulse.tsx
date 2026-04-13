'use client';

import { motion } from 'motion/react';
import { cn } from 'tailwind-variants';

interface VolumePulseProps {
  isActive: boolean;
  volume: number;
  color: string;
}

export const VolumePulse = ({ isActive, volume, color }: VolumePulseProps) => {
  if (!isActive) return null;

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
      animate={{
        // scale: 1.0(80px)에서 최대 2.0(160px)까지 확장
        scale: 1.0 + volume * 1.0,
        opacity: 0.2 + volume * 0.4,
      }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 15,
      }}
    />
  );
};
