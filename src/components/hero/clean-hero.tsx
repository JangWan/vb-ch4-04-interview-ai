"use client";

import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

/**
 * [레퍼런스 3] Clean Professional (애플 스타일)
 * 
 * - 디자인 컨셉: 여백의 미와 고품질 타이포그래피
 * - 특징: 세련된 무채색 스케일과 간결한 레이아웃으로 전문적인 신뢰감 형성
 */
export function CleanHero() {
  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center bg-white dark:bg-black px-6">
      
      {/* 고정 상단 네비게이션 느낌의 배지 */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <span className="text-sm font-semibold tracking-widest text-zinc-400 uppercase">
          Vibe AI Interview
        </span>
      </motion.div>

      <div className="max-w-4xl w-full text-center space-y-8">
        {/* 헤드라인: 굵고 간결한 타이포그래피 */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          면접, <br />
          <span className="text-zinc-400">새로운 기준.</span>
        </motion.h1>

        {/* 서브 텍스트 */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-xl md:text-2xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto font-medium"
        >
          가장 완벽한 인재를 찾는 여정, <br />
          우리는 데이터와 본질에만 집중합니다.
        </motion.p>

        {/* CTA 버튼 그룹 */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10"
        >
          <button className="group flex items-center space-x-2 px-8 py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-black rounded-full font-semibold transition-all hover:scale-105 active:scale-95">
            <span>시작하기</span>
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="text-zinc-900 dark:text-zinc-50 font-semibold hover:underline decoration-zinc-400 underline-offset-8 transition-all">
            더 알아보기
          </button>
        </motion.div>
      </div>

      {/* 하단 미니멀한 이미지/아이콘 영역 */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mt-24 w-full max-w-5xl aspect-[21/9] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800"
      >
        <div className="w-full h-full flex items-center justify-center text-zinc-300 dark:text-zinc-800 italic font-black text-4xl tracking-tighter uppercase">
          High Fidelity Preview
        </div>
      </motion.div>
    </section>
  );
}
