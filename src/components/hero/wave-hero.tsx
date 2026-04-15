"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  MotionValue,
} from "motion/react";
import { Mic } from "lucide-react";
import { cn } from "tailwind-variants";
import { useEffect, useState } from "react";

/**
 * 팔레트 ID 정의
 */
export type PaletteId =
  | "trust-blue"
  | "innovation-purple"
  | "eco-green"
  | "high-contrast"
  | "minimal-gray";

interface WaveHeroProps {
  palette?: PaletteId;
  onStart?: () => void;
}

/**
 * [4단계 변경] 사운드 반응형 글자 컴포넌트
 * - 각 글자가 독립적으로 미세하게 진동하며 생동감 부여 (속도 50% 하향 조정)
 */
function JitterChar({
  char,
  index,
  isSpace,
}: {
  char: string;
  index: number;
  isSpace: boolean;
}) {
  if (isSpace) return <span className="inline-block w-[0.3em]">&nbsp;</span>;

  return (
    <motion.span
      animate={{
        y: [0, -1.5, 0.8, -0.5, 0], // 진폭도 살짝 줄여 더 우아하게
        x: [0, 0.5, -0.5, 0.2, 0],
        opacity: [0.85, 1, 0.9, 1],
        scale: [1, 1.01, 0.995, 1],
      }}
      transition={{
        duration: 0.5 + Math.random() * 0.5, // 기존 0.2~0.5에서 0.5~1.0으로 속도 반감
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
        delay: index * 0.08,
      }}
      className="inline-block will-change-transform"
    >
      {char}
    </motion.span>
  );
}

/**
 * [4단계 변경] 사운드 반응형 타이포그래피 메인 컴포넌트
 */
function SoundResponsiveHeadline({
  text,
  className,
  accentClassName,
}: {
  text: string;
  className?: string;
  accentClassName?: string;
}) {
  const words = text.split(" ");

  return (
    <div
      className={cn(
        "flex flex-wrap justify-center gap-x-[0.2em] select-none",
        className,
      )}
    >
      {words.map((word, wordIdx) => (
        <div key={`word-${wordIdx}`} className="inline-flex">
          {word.split("").map((char, charIdx) => (
            <JitterChar
              key={`char-${wordIdx}-${charIdx}`}
              char={char}
              index={charIdx + wordIdx * 5}
              isSpace={false}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * [3단계 강화] 개별 파동 컴포넌트 (Glassy Parallax)
 */
function InteractiveWave({
  index,
  springX,
  springY,
  className,
}: {
  index: number;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  className?: string;
}) {
  const x = useTransform(springX, (v) => v * (index + 1) * 180);
  const y = useTransform(springY, (v) => v * (index + 1) * 180);
  const rotate = useTransform(springX, (v) => v * (index + 1) * 15);

  return (
    <motion.div
      style={{ 
        x, 
        y, 
        rotate,
        width: `${450 + index * 160}px`,
        height: `${450 + index * 160}px`,
        borderRadius: `${43 + index * 1.5}%`,
      }}
      animate={{
        scale: [1, 1.05 + index * 0.02, 1],
        opacity: [0.08, 0.15, 0.08],
      }}
      transition={{
        duration: 10 + index * 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={cn(
        "absolute border border-zinc-400/15 bg-white/5 backdrop-blur-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.02)] transition-colors duration-700",
        className,
      )}
    />
  );
}

/**
 * [3단계 강화] 배경 입자 (Data Particles)
 */
function DataParticle({
  springX,
  springY,
  index,
}: {
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  index: number;
}) {
  const x = useTransform(springX, (v) => v * (index + 10) * 120);
  const y = useTransform(springY, (v) => v * (index + 10) * 120);

  return (
    <motion.div
      style={{ x, y }}
      className="absolute w-1 h-1 bg-zinc-400/20 rounded-full"
      initial={{
        top: `${(index * 7.3) % 100}%`,
        left: `${(index * 13.7) % 100}%`,
      }}
    />
  );
}

/**
 * [최종 완성형: 사운드 반응형 버전] Interactive Wave (Voice Focus)
 *
 * - 디자인 컨셉: 고밀도 Parallax + 사운드 반응형 타이포그래피 + 동적 메쉬
 * - 특징: 글자가 살아 움직이며 지원자의 '목소리'를 시각화하는 감성적 기술 구현
 */
export function WaveHero({ palette = "minimal-gray", onStart }: WaveHeroProps) {
  const [mounted, setMounted] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 80 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const meshX = useTransform(springX, (v) => `${50 + v * 40}%`);
  const meshY = useTransform(springY, (v) => `${50 + v * 40}%`);

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      mouseX.set(clientX / innerWidth - 0.5);
      mouseY.set(clientY / innerHeight - 0.5);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  // 팔레트 스타일
  const paletteStyles = {
    "minimal-gray": {
      bg: "bg-zinc-50 dark:bg-zinc-950",
      mesh: "from-zinc-200/50 via-transparent to-transparent dark:from-zinc-800/50",
      accent: "text-zinc-900/40 dark:text-zinc-100/30",
      wave: "border-zinc-300/30 dark:border-zinc-700/30 bg-white/10 dark:bg-zinc-400/5",
      button:
        "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black shadow-[0_20px_60px_rgba(0,0,0,0.15)]",
      text: "text-zinc-900 dark:text-white",
      subText: "text-zinc-500 dark:text-zinc-400",
      tag: "bg-white/40 dark:bg-zinc-800 border-zinc-200/50 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 shadow-sm",
    },
    // (기타 팔레트 생략 - Minimal Gray 중심)
    "trust-blue": {
      bg: "bg-blue-50 dark:bg-zinc-950",
      mesh: "from-blue-200/60 via-transparent",
      accent: "text-blue-700/30",
      wave: "border-blue-400/30 bg-blue-500/5",
      button: "bg-blue-600 shadow-blue-500/40",
      text: "text-zinc-900 dark:text-white",
      subText: "text-zinc-600 dark:text-zinc-400",
      tag: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
    },
    "innovation-purple": {
      bg: "bg-zinc-950",
      mesh: "from-purple-900/40 via-transparent",
      accent: "text-purple-400/30",
      wave: "border-purple-500/30 bg-purple-500/5",
      button: "bg-purple-600 shadow-purple-500/40",
      text: "text-white",
      subText: "text-zinc-400",
      tag: "bg-purple-500/10 border-purple-500/20 text-purple-400",
    },
    "eco-green": {
      bg: "bg-[#fdfbf7] dark:bg-zinc-950",
      mesh: "from-emerald-200/40 via-transparent",
      accent: "text-emerald-700/30",
      wave: "border-emerald-500/20 bg-emerald-500/5",
      button: "bg-emerald-600 shadow-emerald-500/40",
      text: "text-zinc-800 dark:text-white",
      subText: "text-zinc-600 dark:text-zinc-400",
      tag: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    },
    "high-contrast": {
      bg: "bg-black",
      mesh: "from-lime-900/30 via-transparent",
      accent: "text-lime-400/30",
      wave: "border-lime-500/40 bg-lime-500/5",
      button: "bg-lime-500 text-black shadow-lime-500/40",
      text: "text-white",
      subText: "text-zinc-500",
      tag: "bg-lime-500/10 border-lime-500/20 text-lime-400",
    },
  }[palette];

  if (!mounted) return null;

  return (
    <section
      className={cn(
        "relative w-full min-h-screen flex items-center justify-center overflow-hidden transition-colors duration-1000",
        paletteStyles.bg,
      )}
    >
      {/* 1. 공간 메쉬 그라데이션 */}
      <motion.div
        style={{
          background: `radial-gradient(circle at ${meshX} ${meshY}, var(--tw-gradient-from), transparent 60%)`,
        }}
        className={cn(
          "absolute inset-0 pointer-events-none opacity-60 transition-colors duration-1000",
          paletteStyles.mesh,
        )}
      />

      {/* 2. 고밀도 데이터 입자 */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <DataParticle key={i} index={i} springX={springX} springY={springY} />
        ))}
      </div>

      {/* 3. Glassy Parallax Waves */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <InteractiveWave
            key={`${palette}-wave-${i}`}
            index={i}
            springX={springX}
            springY={springY}
            className={paletteStyles.wave}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center space-y-16">
        {/* 마이크 아이콘 (클릭 시 시작) */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: [0, -3, 3, 0] }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className={cn(
            "mx-auto w-28 h-28 rounded-full flex items-center justify-center shadow-2xl cursor-pointer group transition-all duration-500 relative",
            paletteStyles.button,
          )}
        >
          <Mic
            className={cn(
              "transition-transform group-hover:scale-110",
              palette === "high-contrast" || palette === "minimal-gray"
                ? "text-current"
                : "text-white",
            )}
            size={44}
          />
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span
              className={cn(
                "text-[10px] font-black uppercase tracking-[0.4em] animate-pulse opacity-60",
                paletteStyles.subText,
              )}
            >
              Click to Start
            </span>
          </div>
          <div className="absolute inset-0 rounded-full border border-zinc-400/20 animate-[ping_4s_infinite] opacity-30" />
        </motion.div>

        {/* 4단계: 사운드 반응형 타이포그래피 영역 */}
        <div className="space-y-8 relative">
          <SoundResponsiveHeadline
            text="VIBE AI"
            className={cn(
              "text-7xl md:text-[120px] font-black tracking-tighter leading-none transition-colors italic",
              paletteStyles.text,
            )}
          />
          <SoundResponsiveHeadline
            text="INTERVIEW"
            className={cn(
              "text-4xl md:text-[60px] font-black tracking-[0.2em] leading-none transition-colors opacity-30",
              paletteStyles.accent,
            )}
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className={cn(
              "text-xl md:text-2xl max-w-xl mx-auto font-bold transition-colors opacity-50 tracking-tight leading-relaxed",
              paletteStyles.subText,
            )}
          >
            당신의 숨소리까지 데이터가 되는 순간. <br />
            살아 움직이는 AI와 함께하는 진화된 면접을 경험하세요.
          </motion.p>
        </div>

        {/* 하단 인터랙티브 태그 */}
        <div className="flex flex-wrap justify-center gap-4 pt-10">
          {[
            "음성 주파수 감지",
            "실시간 리듬 분석",
            "지능형 감정 인식",
            "Deep Vibe Engine",
          ].map((tag, idx) => (
            <motion.span
              key={`${palette}-${tag}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, backgroundColor: "rgba(0,0,0,0.03)" }}
              transition={{ delay: 1 + idx * 0.1 }}
              className={cn(
                "px-6 py-3 border rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] cursor-default transition-all shadow-sm",
                paletteStyles.tag,
              )}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
