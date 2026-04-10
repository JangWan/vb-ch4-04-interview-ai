"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "tailwind-variants";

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
 * 면접 준비 가이드 체크리스트 컴포넌트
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

  return (
    <div className="w-full space-y-4">
      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
        준비 가이드
      </h3>
      <div className="grid gap-3">
        {CHECKLIST.map((item) => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className={cn(
              "group flex items-center justify-between p-4 rounded-xl border transition-all duration-300",
              "backdrop-blur-md",
              checkedItems[item.id]
                ? "bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100/50 border-zinc-200/50 text-zinc-600 dark:bg-zinc-800/50 dark:border-zinc-700/50 dark:text-zinc-400 hover:border-zinc-400",
            )}
          >
            <span className="font-bold tracking-tight">{item.label}</span>
            <div
              className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                checkedItems[item.id]
                  ? "bg-white border-white dark:bg-zinc-900 dark:border-zinc-900"
                  : "border-zinc-300 dark:border-zinc-600",
              )}
            >
              {checkedItems[item.id] && (
                <Check
                  className={cn(
                    "w-4 h-4",
                    checkedItems[item.id]
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "",
                  )}
                />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
