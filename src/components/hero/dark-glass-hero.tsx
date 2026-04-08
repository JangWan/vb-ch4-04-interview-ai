"use client";

import { motion } from "framer-motion";
import { Sparkles, Video, Zap } from "lucide-react";

/**
 * [레퍼런스 2] Dark Glass (뷰인터 스타일)
 * 
 * - 디자인 컨셉: Magic UI 기반의 유리 질감과 네온 글로우
 * - 특징: 어두운 배경에서 빛나는 인터페이스로 미래지향적 분위기 연출
 */
export function DarkGlassHero() {
  return (
    <section className="relative w-full min-h-screen flex items-center justify-center bg-zinc-950 overflow-hidden text-white">
      
      {/* 배경 장식: 움직이는 글로우 효과 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-purple-600/30 blur-[120px] rounded-full" 
        />
        <motion.div 
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[10%] -right-[10%] w-[60%] h-[60%] bg-blue-600/20 blur-[150px] rounded-full" 
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-12">
        {/* 배지 애니메이션 */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 backdrop-blur-xl px-4 py-2 rounded-full"
        >
          <Sparkles size={16} className="text-yellow-400" />
          <span className="text-sm font-medium tracking-wide">Next-Gen AI Interview Platform</span>
        </motion.div>

        {/* 메인 텍스트 */}
        <div className="space-y-6">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40"
          >
            당신의 가능성을 <br />
            가장 선명하게 봅니다
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            감정 분석 AI 기술을 통해, 텍스트 너머의 진심과 역량을 분석합니다. <br />
            이제는 면접이 아닌, 당신의 이야기를 들려주세요.
          </motion.p>
        </div>

        {/* 인터랙티브 카드 프리뷰 */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="relative group cursor-pointer"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-zinc-900 border border-white/10 p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 backdrop-blur-3xl">
            <div className="w-full md:w-1/2 aspect-video bg-black/40 rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden">
               <Video className="text-zinc-700 animate-pulse" size={48} />
               <div className="absolute top-4 left-4 flex items-center space-x-2">
                 <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                 <span className="text-xs font-bold text-white/60">REC</span>
               </div>
            </div>
            <div className="w-full md:w-1/2 text-left space-y-4">
              <div className="flex items-center space-x-2 text-purple-400">
                <Zap size={20} fill="currentColor" />
                <span className="font-bold">Real-time Emotion Analysis</span>
              </div>
              <h3 className="text-2xl font-bold italic">"신뢰성 있는 답변 태도 감지됨"</h3>
              <p className="text-sm text-zinc-500">
                표정 변화, 음성 톤, 단어 선택을 종합하여 지원자의 자신감 지수를 실시간으로 산출합니다.
              </p>
              <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors">
                지금 무료 체험하기
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
