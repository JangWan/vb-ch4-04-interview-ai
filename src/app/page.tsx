"use client";

import { useState } from "react";
import { WaveHero, PaletteId } from "@/components/hero/wave-hero";
import { EntryScreen } from "@/components/entry/entry-screen";
import { PrepScreen } from "@/components/prep/prep-screen";
import { InterviewScreen } from "@/components/interview/interview-screen";
import { cn } from "tailwind-variants";
import { AnimatePresence, motion } from "motion/react";

type Step = "hero" | "entry" | "prep" | "interview" | "result";

export default function Home() {
  const [step, setStep] = useState<Step>("hero");
  const [currentPalette, setCurrentPalette] = useState<PaletteId>("minimal-gray");
  const [userName, setUserName] = useState("지원자");

  const palettes = [
    { id: "trust-blue", label: "Trust Blue", color: "bg-blue-600", description: "신뢰와 안정을 주는 대기업 스타일" },
    { id: "innovation-purple", label: "Innovation Purple", color: "bg-purple-600", description: "혁신과 AI를 상징하는 테크 스타일" },
    { id: "eco-green", label: "Eco Green", color: "bg-emerald-600", description: "심리적 안정을 주는 그린 톤" },
    { id: "high-contrast", label: "High Contrast", color: "bg-lime-400", description: "강렬한 네온과 블랙의 조화" },
    { id: "minimal-gray", label: "Minimal Gray", color: "bg-zinc-500", description: "세련된 무채색의 중립적 스타일" },
  ] as const;

  const getPhaseNumber = (currentStep: Step) => {
    switch (currentStep) {
      case "hero": return 1;
      case "entry": return 2;
      case "prep": return 3;
      case "interview": return 4;
      case "result": return 5;
      default: return 1;
    }
  };

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-700">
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
          {step === "hero" && (
            <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} className="w-full">
              <WaveHero palette={currentPalette} onStart={() => setStep("entry")} />
            </motion.div>
          )}

          {step === "entry" && (
            <motion.div key="entry" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.5 }} className="w-full">
              <EntryScreen
                onNext={(name) => {
                  setUserName(name);
                  setStep("prep");
                }}
                onBack={() => setStep("hero")}
              />
            </motion.div>
          )}

          {step === "prep" && (
            <motion.div key="prep" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.5 }} className="w-full">
              <PrepScreen 
                onStart={() => setStep("interview")} 
                onBack={() => setStep("entry")}
              />
            </motion.div>
          )}

          {step === "interview" && (
            <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
              <InterviewScreen 
                userName={userName} 
                onEnd={() => setStep("result")} 
                onBack={() => setStep("prep")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
