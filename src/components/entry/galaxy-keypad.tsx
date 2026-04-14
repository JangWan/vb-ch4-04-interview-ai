"use client";

import { motion } from "motion/react";
import { Delete } from "lucide-react";
import { cn } from "tailwind-variants";

interface GalaxyKeypadProps {
  onNumberClick: (num: string) => void;
  onDeleteClick: () => void;
  className?: string;
}

/**
 * 갤럭시 스타일 숫자 키패드 컴포넌트
 * 
 * - 디자인: 디자인 시스템 가이드 'Minimal Gray' 준수 (Glassmorphism)
 * - 피드백: 클릭 시 시각적 스케일 변화 및 배경 강조
 */
export function GalaxyKeypad({ onNumberClick, onDeleteClick, className }: GalaxyKeypadProps) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "backspace"];

  return (
    <div className={cn("grid grid-cols-3 gap-2 max-w-[210px] mx-auto", className)}>
      {keys.map((key, idx) => {
        if (key === "") return <div key={`empty-${idx}`} />;
        
        const isBackspace = key === "backspace";

        return (
          <motion.button
            key={key}
            whileTap={{ scale: 0.95, backgroundColor: "rgba(0, 0, 0, 0.05)" }}
            onClick={() => isBackspace ? onDeleteClick() : onNumberClick(key)}
            className={cn(
              "relative aspect-square flex items-center justify-center rounded-xl text-lg font-bold transition-all",
              "bg-zinc-50 border border-zinc-200",
              "text-zinc-900 hover:bg-zinc-100",
              isBackspace && "text-zinc-400"
            )}
          >
            {isBackspace ? <Delete size={18} /> : key}
          </motion.button>
        );
      })}
    </div>
  );
}
