"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { VibeButton } from "@/components/ui/vibe-button";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { motion } from "motion/react";

interface PrepGuideProps {
  onAllChecked: (checked: boolean) => void;
}

const CHECKLIST = [
  { id: "quiet", label: "주변 환경이 조용한가요?" },
  { id: "mic", label: "마이크와 스피커가 정상인가요?" },
  { id: "internet", label: "인터넷 연결이 안정적인가요?" },
  { id: "mindset", label: "준비된 마음가짐을 갖추셨나요?" },
];

/**
 * 면접 준비 가이드 체크리스트 컴포넌트 (Vibe Style)
 */
export const PrepGuide = ({ onAllChecked }: PrepGuideProps) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    const newChecked = {
      ...checkedItems,
      [id]: !checkedItems[id],
    };
    setCheckedItems(newChecked);

    const allChecked = CHECKLIST.every((item) => newChecked[item.id]);
    onAllChecked(allChecked);
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-black tracking-tighter text-zinc-900 uppercase">
          환경 체크
        </h3>
        <VibeBadge
          variant={completedCount === CHECKLIST.length ? "live" : "default"}
        >
          {completedCount} / {CHECKLIST.length} 완료
        </VibeBadge>
      </div>

      <div className="grid gap-3">
        {CHECKLIST.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <VibeButton
              variant={checkedItems[item.id] ? "secondary" : "outline"}
              fullWidth
              size="lg"
              onClick={() => toggleItem(item.id)}
              className="group h-16 px-6 flex items-center justify-between border-2"
            >
              <span
                className={`transition-all ${checkedItems[item.id] ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-900"}`}
              >
                {item.label}
              </span>

              <div
                className={`
                  w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-500
                  ${
                    checkedItems[item.id]
                      ? "bg-zinc-900 border-zinc-900 scale-110"
                      : "border-zinc-200 group-hover:border-zinc-900"
                  }
                `}
              >
                {checkedItems[item.id] && (
                  <Check className="w-3.5 h-3.5 text-white stroke-3" />
                )}
              </div>
            </VibeButton>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
