"use client";

import { Brain, LayoutDashboard, LineChart, Mic2 } from "lucide-react";

/**
 * [레퍼런스 1] Bento AI (몬스터/잡다 스타일)
 *
 * - 디자인 컨셉: shadcn/ui 기반의 정보 지향적 격자 구조
 * - 특징: 실시간 데이터 지표와 AI 분석 영역을 조화롭게 배치하여 전문성 강조
 */
export function BentoHero() {
  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center py-20 px-4 md:px-8 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* 헤드라인 영역: 8컬럼 차지 */}
        <div className="md:col-span-8 flex flex-col justify-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
            <Brain size={16} />
            <span>AI 기반 역량 데이터 매칭 솔루션</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            데이터로 증명하는 <br />
            <span className="text-blue-600 dark:text-blue-400 font-extrabold italic">
              당신의 진짜 모습
            </span>
          </h1>
          <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            단순한 면접을 넘어, 수천 명의 지원자 데이터와 당신의 역량을 비교
            분석하여 최적의 커리어 성장을 제안합니다.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg shadow-blue-500/20 transition-all active:scale-95">
              지금 바로 시작하기
            </button>
            <button className="h-12 px-8 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 font-semibold rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all active:scale-95">
              서비스 소개 영상 보기
            </button>
          </div>
        </div>

        {/* 대시보드 프리뷰 영역: 4컬럼 차지 (벤토 스타일) */}
        <div className="md:col-span-4 grid grid-cols-2 gap-4">
          <div className="col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-zinc-500">
                실시간 분석 지표
              </span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full w-4/5 bg-blue-500 rounded-full" />
              </div>
              <div className="flex justify-between text-xs font-medium text-zinc-400">
                <span>직무 적합도</span>
                <span>82%</span>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-indigo-500 rounded-full" />
              </div>
              <div className="flex justify-between text-xs font-medium text-zinc-400">
                <span>조직 융화력</span>
                <span>65%</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 shadow-sm">
            <Mic2 className="text-zinc-400" size={20} />
            <span className="text-xs font-bold text-zinc-400">음성 인식</span>
            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              98.2%
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 shadow-sm">
            <LineChart className="text-zinc-400" size={20} />
            <span className="text-xs font-bold text-zinc-400">매칭 정확도</span>
            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              94.5%
            </span>
          </div>

          <div className="col-span-2 bg-blue-600 dark:bg-blue-600/20 p-4 rounded-2xl flex items-center justify-between text-white shadow-lg shadow-blue-500/10">
            <div className="flex items-center space-x-3">
              <LayoutDashboard size={20} className="opacity-80" />
              <span className="text-sm font-bold">인재 풀 분석 대시보드</span>
            </div>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded uppercase tracking-wider font-extrabold">
              Live
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
