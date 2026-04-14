"use client";

import { tv } from "tailwind-variants";
import { Delete } from "lucide-react";
import { VibeButton } from "./vibe-button";

const keypadVariants = tv({
  slots: {
    base: "grid grid-cols-3 gap-3 max-w-[240px] mx-auto",
    empty: "aspect-square",
  }
});

interface VibeKeypadProps {
  onNumberClick: (num: string) => void;
  onDeleteClick: () => void;
  className?: string;
}

/**
 * 표준 숫자 키패드 컴포넌트 (Design System)
 * 
 * - 갤럭시 One UI 스타일의 레이아웃과 VibeButton을 조합
 */
export function VibeKeypad({ onNumberClick, onDeleteClick, className }: VibeKeypadProps) {
  const { base, empty } = keypadVariants();
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "backspace"];

  return (
    <div className={base({ className })}>
      {keys.map((key, idx) => {
        if (key === "") return <div key={`empty-${idx}`} className={empty()} />;
        
        const isBackspace = key === "backspace";

        return (
          <VibeButton
            key={key}
            variant={isBackspace ? "ghost" : "secondary"}
            size="icon"
            className="aspect-square w-full h-full rounded-[24px] text-xl"
            onClick={() => isBackspace ? onDeleteClick() : onNumberClick(key)}
          >
            {isBackspace ? <Delete size={24} className="text-zinc-400" /> : key}
          </VibeButton>
        );
      })}
    </div>
  );
}
