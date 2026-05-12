"use client";

import { useState, useEffect } from "react";
import { WaveHero, PaletteId } from "@/components/hero/wave-hero";
import { EntryScreen } from "@/components/entry/entry-screen";
import { PrepScreen } from "@/components/prep/prep-screen";
import { InterviewScreen } from "@/components/interview/interview-screen";
import { cn } from "tailwind-variants";
import { AnimatePresence, motion } from "motion/react";
import { VibeButton } from "@/components/ui/vibe-button";

type Step = "hero" | "entry" | "prep" | "interview" | "result";

const STORAGE_KEY = "vibe_interview_session";

interface SessionData {
  step: Step;
  userId: number | null;
  interviewId: number | null;
  userName: string;
}

export default function Home() {
  const [session, setSession] = useState<SessionData>({
    step: "hero",
    userId: null,
    interviewId: null,
    userName: "지원자",
  });
  const [currentPalette, setCurrentPalette] = useState<PaletteId>("minimal-gray");
  const [isHydrated, setIsHydrated] = useState(false);

  // 로컬 스토리지에서 세션 복구
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    
    // 비동기 처리를 통해 Cascading Render 경고를 해결하고
    // 초기 하이드레이션 이후 상태를 업데이트합니다.
    Promise.resolve().then(() => {
      if (saved) {
        try {
          const data: SessionData = JSON.parse(saved);
          setSession(data);
        } catch (e) {
          console.error("Failed to restore session:", e);
        }
      }
      setIsHydrated(true);
    });
  }, []);

  // 세션 상태 변경 시 로컬 스토리지 업데이트
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session, isHydrated]);

  const palettes = [
    { id: "trust-blue", label: "Trust Blue", color: "bg-blue-600", description: "신뢰와 안정을 주는 대기업 스타일" },
    { id: "innovation-purple", label: "Innovation Purple", color: "bg-purple-600", description: "혁신과 AI를 상징하는 테크 스타일" },
    { id: "eco-green", label: "Eco Green", color: "bg-emerald-600", description: "심리적 안정을 주는 그린 톤" },
    { id: "high-contrast", label: "High Contrast", color: "bg-lime-400", description: "강렬한 네온과 블랙의 조화" },
    { id: "minimal-gray", label: "Minimal Gray", color: "bg-zinc-500", description: "세련된 무채색의 중립적 스타일" },
  ] as const;

  const handleFinish = () => {
    // 면접 종료 시 세션 초기화
    localStorage.removeItem(STORAGE_KEY);
    setSession({
      step: "result",
      userId: null,
      interviewId: null,
      userName: "지원자",
    });
  };

  const updateSession = (data: Partial<SessionData>) => {
    setSession((prev) => ({ ...prev, ...data }));
  };

  if (!isHydrated) return null;

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-700">
      <AnimatePresence>
        {session.step === "hero" && (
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
                    <div className={cn("w-6 h-6 rounded-full border border-black/5", palette.color)} />
                    <span className="text-[10px] font-black uppercase tracking-tighter whitespace-nowrap">
                      {palette.label.split(" ")[1] || palette.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <main className="relative overflow-hidden min-h-screen flex items-center justify-center">
        <AnimatePresence mode="wait">
          {session.step === "hero" && (
            <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} className="w-full">
              <WaveHero palette={currentPalette} onStart={() => updateSession({ step: "entry" })} />
            </motion.div>
          )}

          {session.step === "entry" && (
            <motion.div key="entry" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.5 }} className="w-full">
              <EntryScreen
                onNext={(id, name) => {
                  updateSession({ step: "prep", userId: id, userName: name });
                }}
                onBack={() => updateSession({ step: "hero" })}
              />
            </motion.div>
          )}

          {session.step === "prep" && (
            <motion.div key="prep" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.5 }} className="w-full">
              <PrepScreen 
                userId={session.userId!}
                onStart={(id) => {
                  updateSession({ step: "interview", interviewId: id });
                }} 
                onBack={() => updateSession({ step: "entry" })}
              />
            </motion.div>
          )}

          {session.step === "interview" && (
            <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
              <InterviewScreen 
                userName={session.userName} 
                interviewId={session.interviewId!}
                onEnd={handleFinish} 
                onBack={() => updateSession({ step: "prep" })}
              />
            </motion.div>
          )}

          {session.step === "result" && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full h-full flex flex-col items-center justify-center p-8">
               <h1 className="text-4xl font-black tracking-tighter uppercase">면접이 종료되었습니다</h1>
               <p className="text-zinc-500 mt-4">수고하셨습니다. 결과 분석은 다음 단계에서 제공될 예정입니다.</p>
               <VibeButton variant="primary" size="lg" className="mt-8" onClick={() => updateSession({ step: "hero" })}>메인으로 돌아가기</VibeButton>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
