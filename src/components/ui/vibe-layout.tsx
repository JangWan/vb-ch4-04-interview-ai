import React from "react";
import { tv } from "tailwind-variants";

const layoutVariants = tv({
  slots: {
    container: "h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col overflow-hidden w-full",
    header: "relative bg-white/80 backdrop-blur-md border-b border-zinc-200/50 px-8 py-5 flex items-center justify-between shrink-0 z-20",
    main: "flex-1 w-full mx-auto px-6 py-12 flex flex-col min-h-0 overflow-y-auto bg-zinc-50/30",
    footer: "py-8 border-t border-zinc-100 bg-white/50 shrink-0",
    footerText: "text-[10px] font-black text-zinc-400/60 text-center tracking-[0.4em] uppercase",
  },
  variants: {
    wide: {
      true: {
        main: "max-w-[1400px]",
      },
      false: {
        main: "max-w-3xl",
      },
    },
  },
  defaultVariants: {
    wide: false,
  },
});

/**
 * 프로젝트 표준 레이아웃 컨테이너
 */
export function VibeLayout({ children, className }: { children: React.ReactNode; className?: string }) {
  const { container } = layoutVariants();
  return (
    <div className={container({ className })}>
      {children}
    </div>
  );
}

/**
 * 프로젝트 표준 헤더 컴포넌트
 * PRD 6.3 가이드에 따라 'title'과 'children(액션)'을 구분하여 배치합니다.
 */
export function VibeHeader({ 
  children, 
  title, 
  className 
}: { 
  children?: React.ReactNode; 
  title?: React.ReactNode;
  className?: string;
}) {
  const { header } = layoutVariants();
  return (
    <header className={header({ className })}>
      {/* 왼쪽/중앙 타이틀 영역 */}
      <div className="flex items-center gap-3">
        {title}
      </div>
      
      {/* 오른쪽 액션 영역 */}
      <div className="flex items-center gap-3">
        {children}
      </div>
    </header>
  );
}

/**
 * 프로젝트 표준 메인 컨텐츠 영역
 */
export function VibeMain({ children, className, wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  const { main } = layoutVariants({ wide });
  return (
    <main className={main({ className })}>
      {children}
    </main>
  );
}

/**
 * 프로젝트 표준 푸터
 */
export function VibeFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  const { footer, footerText } = layoutVariants();
  return (
    <footer className={footer({ className })}>
      <p className={footerText()}>
        {children}
      </p>
    </footer>
  );
}
