"use client";

import { useState } from "react";
import { WaveHero, PaletteId } from "@/components/hero/wave-hero";
import { EntryScreen } from "@/components/entry/entry-screen";
import { PrepScreen } from "@/components/prep/prep-screen";
import { InterviewScreen } from "@/components/interview/interview-screen";
import { cn } from "tailwind-variants";
import { AnimatePresence, motion } from "motion/react";

// 진행 단계 정의
type Step = "hero" | "entry" | "prep" | "interview" | "result";

/**
 * AI 면접 프로그램 메인 컨테이너
 *
 * - 기능: 전체 단계를 관리하는 상태 머신 (hero -> entry -> prep -> interview -> result)
 * - 디자인: 'Minimal Gray' 기반의 일관된 테마 적용
 */
export default function Home() {
  const [step, setStep] = useState<Step>("hero");
  const [currentPalette, setCurrentPalette] =
    useState<PaletteId>("minimal-gray");

  // 팔레트 목록 데이터
  const palettes = [
    {
      id: "trust-blue",
      label: "Trust Blue",
      color: "bg-blue-600",
      description: "신뢰와 안정을 주는 대기업 스타일",
    },
    {
      id: "innovation-purple",
      label: "Innovation Purple",
      color: "bg-purple-600",
      description: "혁신과 AI를 상징하는 테크 스타일",
    },
    {
      id: "eco-green",
      label: "Eco Green",
      color: "bg-emerald-600",
      description: "심리적 안정을 주는 그린 톤",
    },
    {
      id: "high-contrast",
      label: "High Contrast",
      color: "bg-lime-400",
      description: "강렬한 네온과 블랙의 조화",
    },
    {
      id: "minimal-gray",
      label: "Minimal Gray",
      color: "bg-zinc-500",
      description: "세련된 무채색의 중립적 스타일",
    },
  ] as const;

  // 단계별 Phase 번호 계산
  const getPhaseNumber = (currentStep: Step) => {
    switch (currentStep) {
      case "hero":
        return 1;
      case "entry":
        return 2;
      case "prep":
        return 3;
      case "interview":
        return 4;
      case "result":
        return 5;
      default:
        return 1;
    }
  };

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-700">
      {/* 컬러 팔레트 전환 컨트롤러 (히어로 단계에서만 노출) */}
      <AnimatePresence>
        {step === "hero" && (
          <motion.nav
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4"
          >
            <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 p-2 rounded-2xl shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                {palettes.map((palette) => (
                  <button
                    key={palette.id}
                    onClick={() => setCurrentPalette(palette.id)}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-300",
                      currentPalette === palette.id
                        ? "bg-zinc-100 dark:bg-zinc-800 shadow-inner scale-105"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50 opacity-60 hover:opacity-100",
                    )}
                  >
                    <div
                      className={cn(
                        "w-6 h-6 rounded-full border border-black/5",
                        palette.color,
                      )}
                    />
                    <span className="text-[10px] font-black uppercase tracking-tighter whitespace-nowrap">
                      {palette.label.split(" ")[1] || palette.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-center">
                <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em]">
                  {palettes.find((p) => p.id === currentPalette)?.description}
                </p>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* 메인 단계 렌더링 */}
      <main className="relative overflow-hidden min-h-screen flex items-center justify-center">
        <AnimatePresence mode="wait">
          {step === "hero" && (
            <motion.div
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <WaveHero
                palette={currentPalette}
                onStart={() => setStep("entry")}
              />
            </motion.div>
          )}

          {step === "entry" && (
            <motion.div
              key="entry"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <EntryScreen
                onNext={() => setStep("prep")}
                onBack={() => setStep("hero")}
              />
            </motion.div>
          )}

          {step === "prep" && (
            <motion.div
              key="prep"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              className="w-full p-6"
            >
              <PrepScreen onStart={() => setStep("interview")} />
            </motion.div>
          )}

          {step === "interview" && (
            <motion.div
              key="interview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <InterviewScreen onEnd={() => setStep("result")} />
            </motion.div>
          )}

          {step === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-5xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100">
                  면접 종료
                </h2>
                <p className="text-zinc-500 font-bold uppercase tracking-[0.2em] text-xs">
                  Interview Session Completed
                </p>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto font-medium">
                수고하셨습니다. 면접 데이터가 성공적으로 기록되었습니다.
                <br />
                결과는 추후 등록하신 연락처로 안내해 드립니다.
              </p>
              <button
                onClick={() => setStep("hero")}
                className="px-8 py-4 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-black rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all"
              >
                메인으로 돌아가기
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 하단 단계 정보 */}
      <footer className="fixed bottom-4 left-6 z-50">
        <div className="flex flex-col gap-1">
          <div className="flex items-center space-x-2 text-[10px] font-mono text-zinc-400">
            <span className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">
              {step}
            </span>
            <span className="font-bold text-zinc-500 uppercase tracking-widest">
              Phase {getPhaseNumber(step)}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
