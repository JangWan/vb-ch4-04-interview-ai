"use client";

import { motion } from "framer-motion";
import { MoveRight, ShieldCheck } from "lucide-react";

/**
 * [창의적 제안 2] Cybernetic Portal (Future Path)
 * 
 * - 디자인 컨셉: 3D 공간감을 주는 격자형 배경과 원근감 연출
 * - 특징: 새로운 커리어로 진입하는 '차원의 문' 이미지를 형상화하여 도전적인 분위기 조성
 */
export function PortalHero() {
  return (
    <section className="relative w-full min-h-screen flex items-center justify-center bg-black overflow-hidden perspective-[1000px]">
      
      {/* 3D 격자 배경 애니메이션 */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #333 1px, transparent 1px), linear-gradient(to bottom, #333 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          transform: 'rotateX(60deg) translateY(-200px)',
          transformOrigin: 'top center',
        }}
      >
        <motion.div 
          animate={{ backgroundPositionY: ['0px', '40px'] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0"
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        
        {/* 왼쪽: 텍스트 및 서사 영역 */}
        <div className="space-y-10 text-left">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-3 text-emerald-400"
          >
            <ShieldCheck size={24} />
            <span className="font-mono text-sm tracking-widest uppercase font-bold">Secure AI Connection Established</span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-none">
              FUTURE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-600">UNFOLDED</span>
            </h1>
            <p className="text-zinc-500 text-lg md:text-xl font-medium max-w-md">
              단순한 채용을 넘어, 당신의 미래 가치를 시뮬레이션합니다. <br />
              AI와 함께하는 커리어의 새로운 차원을 경험하세요.
            </p>
          </motion.div>

          <motion.button 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="group relative flex items-center space-x-4 px-10 py-5 bg-white text-black font-black rounded-sm overflow-hidden"
          >
            <div className="absolute inset-0 bg-emerald-400 -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
            <span className="relative z-10 text-xl italic uppercase">ENTER PORTAL</span>
            <MoveRight size={24} className="relative z-10 group-hover:translate-x-2 transition-transform duration-300" />
          </motion.button>
        </div>

        {/* 오른쪽: 추상적인 '포탈' 비주얼 영역 */}
        <div className="hidden lg:flex items-center justify-center relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="w-[400px] h-[400px] rounded-full border-[10px] border-dashed border-emerald-500/20 flex items-center justify-center"
          >
            <motion.div 
               animate={{ rotate: -360 }}
               transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
               className="w-[300px] h-[300px] rounded-full border-[2px] border-blue-500/40 relative"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-emerald-400 rounded-full shadow-[0_0_20px_#10b981]" />
            </motion.div>
          </motion.div>
          
          {/* 중앙 빛의 기둥 효과 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1 h-64 bg-gradient-to-t from-transparent via-emerald-500 to-transparent blur-sm opacity-50" />
          </div>
        </div>
      </div>
    </section>
  );
}
