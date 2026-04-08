"use client";

import { useState } from "react";
import { WaveHero, PaletteId } from "@/components/hero/wave-hero";
import { cn } from "@/lib/utils";

/**
 * 2단계: 색상 확정 및 변주 (2라운드)
 * 
 * - 기능: 선택된 'Interactive Wave' 테마 내에서 5가지 컬러 팔레트 실시간 전환
 * - 목적: 브랜드 아이덴티티에 가장 적합한 컬러 톤앤매너 확정
 */
export default function Home() {
  const [currentPalette, setCurrentPalette] = useState<PaletteId>("minimal-gray");

  // 팔레트 목록 데이터
  const palettes = [
    { id: "trust-blue", label: "Trust Blue", color: "bg-blue-600", description: "신뢰와 안정을 주는 대기업 스타일" },
    { id: "innovation-purple", label: "Innovation Purple", color: "bg-purple-600", description: "혁신과 AI를 상징하는 테크 스타일" },
    { id: "eco-green", label: "Eco Green", color: "bg-emerald-600", description: "심리적 안정을 주는 그린 톤" },
    { id: "high-contrast", label: "High Contrast", color: "bg-lime-400", description: "강렬한 네온과 블랙의 조화" },
    { id: "minimal-gray", label: "Minimal Gray", color: "bg-zinc-500", description: "세련된 무채색의 중립적 스타일" },
  ] as const;

  return (
    <div className="relative min-h-screen">
      
      {/* 컬러 팔레트 전환 컨트롤러 (상단 고정) */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4">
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
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50 opacity-60 hover:opacity-100"
                )}
              >
                <div className={cn("w-6 h-6 rounded-full border border-black/5", palette.color)} />
                <span className="text-[10px] font-black uppercase tracking-tighter whitespace-nowrap">
                  {palette.label.split(' ')[1] || palette.label}
                </span>
              </button>
            ))}
          </div>
          
          {/* 선택된 팔레트 상세 설명 */}
          <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-center">
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em]">
              {palettes.find(p => p.id === currentPalette)?.description}
            </p>
          </div>
        </div>
      </nav>

      {/* 고정된 테마(WaveHero)에 팔레트 적용 */}
      <main>
        <WaveHero palette={currentPalette} />
      </main>

      {/* 하단 정보 표시 */}
      <footer className="fixed bottom-4 left-6 z-50">
        <div className="flex flex-col gap-1">
          <div className="flex items-center space-x-2 text-[10px] font-mono text-zinc-400">
            <span className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-600 dark:text-zinc-400">THEME</span>
            <span className="font-bold text-zinc-500">INTERACTIVE WAVE</span>
          </div>
          <div className="flex items-center space-x-2 text-[10px] font-mono text-zinc-400">
            <span className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-600 dark:text-zinc-400">PHASE</span>
            <span className="font-bold text-zinc-500">2. COLOR VARIATION</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
