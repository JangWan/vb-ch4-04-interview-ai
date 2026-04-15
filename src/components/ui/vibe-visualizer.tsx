"use client";

import { motion } from "motion/react";
import { tv } from "tailwind-variants";

export const visualizerStyles = tv({
  slots: {
    eqContainer:
      "flex items-center justify-center h-48 w-24 px-2 border border-zinc-100 rounded-3xl bg-white/80 shadow-sm",
    bar: "w-16 rounded-3xl bg-zinc-900 transition-colors",
    hEqContainer:
      "flex items-center justify-center w-full h-12 px-4 border border-zinc-100 rounded-2xl bg-white/80 shadow-sm",
    hBar: "h-4 rounded-full bg-zinc-900 transition-colors",
    pulseContainer:
      "relative flex items-center justify-center overflow-visible",
    ripple: "absolute rounded-full border border-zinc-300 z-0",
    core: "rounded-full bg-zinc-900 shadow-lg z-10 flex items-center justify-center",
  },
  variants: {
    size: {
      standard: {
        pulseContainer: "w-32 h-32",
        core: "w-10 h-10",
      },
      compact: {
        pulseContainer: "w-20 h-20",
        core: "w-8 h-8",
      },
    },
  },
  defaultVariants: {
    size: "standard",
  },
});

export const VibeEqualizer = ({ volume = 0 }: { volume?: number }) => {
  const { eqContainer, bar } = visualizerStyles();
  // 최소 높이 10%, 최대 90% 사이에서 볼륨에 반응
  const effectiveHeight = 10 + volume * 80;

  return (
    <div className={eqContainer()}>
      <motion.div
        className={bar()}
        animate={{
          height: `${effectiveHeight}%`,
          opacity: 0.8 + volume * 0.2,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25,
          mass: 0.8,
        }}
      />
    </div>
  );
};

export const VibeHorizontalEqualizer = ({ volume = 0 }: { volume?: number }) => {
  const { hEqContainer, hBar } = visualizerStyles();
  // 최소 너비 5%, 최대 95% 사이에서 볼륨에 반응 (가로형)
  const effectiveWidth = 5 + volume * 90;

  return (
    <div className={hEqContainer()}>
      <motion.div
        className={hBar()}
        animate={{
          width: `${effectiveWidth}%`,
          opacity: 0.8 + volume * 0.2,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25,
          mass: 0.8,
        }}
      />
    </div>
  );
};
import { Mic } from "lucide-react";

export const VibeVoicePulse = ({
  volume = 0,
  active = false,
  autoPulse = false,
  size = "standard",
  icon,
}: {
  volume?: number;
  active?: boolean;
  autoPulse?: boolean;
  size?: "standard" | "compact";
  icon?: React.ReactNode;
}) => {
  const { pulseContainer, ripple, core } = visualizerStyles({ size });
  const rippleSize = size === "standard" ? 80 : 50;
  const iconSize = size === "standard" ? 20 : 16;

  return (
    <div className={pulseContainer()}>
      {/* 파동 레이어 */}
      {active &&
        [0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={ripple()}
            style={{
              width: `${rippleSize}px`,
              height: `${rippleSize}px`,
              left: "50%",
              top: "50%",
              marginLeft: `-${rippleSize / 2}px`,
              marginTop: `-${rippleSize / 2}px`,
              zIndex: 0,
            }}
            animate={
              autoPulse
                ? {
                    scale: [1.2, 1.4, 1.2],
                    opacity: 0.4,
                  }
                : {
                    scale: 1.0 + Math.max(0, volume * 1.5),
                    opacity: 0.2 + Math.min(0.6, volume * 2.0),
                  }
            }
            transition={
              autoPulse
                ? {
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : {
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                  }
            }
          />
        ))}
      {/* 중심부 아이콘 */}
      <div className={core()}>
        {icon || <Mic size={iconSize} className="text-white" />}
      </div>
    </div>
  );
};
