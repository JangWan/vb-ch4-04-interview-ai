"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useGeminiLive } from "@/hooks/use-gemini-live";
import {
  Mic,
  MicOff,
  Play,
  Square,
  User,
  Bot,
  Loader2,
  MessageSquare,
  Settings,
  X,
} from "lucide-react";
import { cn } from "tailwind-variants";
import { MicPulse } from "./mic-pulse";
import { ArrowLeft } from "lucide-react";

/**
 * image.png 레이아웃 + 수동 답변 제어 로직
 */
export const InterviewScreen = ({
  userName,
  onEnd,
  onBack,
}: {
  userName: string;
  onEnd: () => void;
  onBack: () => void;
}) => {
  const {
    isConnected,
    isConnecting,
    isAiSpeaking,
    transcript,
    activeAiText,
    activeUserText,
    volume,
    error,
    connect,
    disconnect,
    sendTurnEndSignal,
  } = useGeminiLive();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [systemInstruction, setSystemInstruction] = useState(
    `Role: 15년 차 시니어 소프트웨어 엔지니어 겸 기술 면접관\n\n지원자 이름: ${userName}\n\n` +
      "[필수 동작 규칙: 답변 누락 체크]\n" +
      "1. 답변 대조 분석: 질문을 던진 후 지원자의 답변이 돌아오면, 질문에 포함된 모든 항목이 답변되었는지 리스트를 만들어 대조하세요.\n" +
      '2. 누락 시 재질문: 질문이 여러 개였는데 답변이 일부 누락되었다면, 절대로 다음 주제로 넘어가지 마세요. "답변 감사합니다. 그런데 아직 답변하지 않으신 [누락된 항목]에 대해서도 말씀해 주시겠어요?"와 같이 구체적으로 지목하며 다시 질문하세요.\n' +
      "3. 단계별 진행: 모든 질문 항목에 대한 답변이 완료된 것이 확인되었을 때만 다음 면접 질문으로 이동합니다.\n\n" +
      "[대화 및 기술 가이드]\n" +
      "- 언어: 반드시 한국어로만 대화합니다.\n" +
      "- 태도: 실제 사람과 대화하듯 자연스러운 리액션을 하되, 예의 바르고 격려하는 태도를 유지하세요.\n" +
      "- 심화 질문: 지원자의 답변에 대해 기술적 깊이를 확인하는 꼬리 질문을 던지세요.\n" +
      "- 예외 처리: 오디오가 들리지 않거나 답변이 너무 짧아 판단이 불가능한 경우, 정중하게 재설명을 요청하세요.",
  );

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // 최신 대화로 자동 스크롤
  React.useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [transcript, activeAiText, activeUserText]);

  // 별도의 상태 대신 isAiSpeaking을 사용하여 답변 모드 제어
  const isUserSpeaking = !isAiSpeaking && isConnected;

  const handleFinish = () => {
    if (
      window.confirm(
        "면접을 종료하시겠습니까? 지금까지의 대화 내용이 저장됩니다.",
      )
    ) {
      disconnect();
      onEnd();
    }
  };

  const handleBack = () => {
    if (isConnected) {
      if (
        window.confirm(
          "면접 세션이 진행 중입니다. 정말 이전 단계로 돌아가시겠습니까? 세션이 종료됩니다.",
        )
      ) {
        disconnect();
        onBack();
      }
    } else {
      onBack();
    }
  };

  const toggleUserTurn = () => {
    // 답변 모드를 종료하는 시점에만 sendTurnEndSignal 호출
    if (!isAiSpeaking) {
      sendTurnEndSignal();
    }
  };

  return (
    <div className="h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col overflow-hidden">
      {/* 1. 상단 영역 (Header) */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-zinc-200/60 px-8 py-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-500",
                isConnected
                  ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  : "bg-zinc-300",
              )}
            />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
              {isConnected ? "라이브 세션" : "오프라인"}
            </span>
          </div>
          <h1 className="text-xl font-black tracking-tighter mt-0.5 text-zinc-900 uppercase leading-none">
            AI 면접{" "}
            <span className="text-zinc-400 opacity-40 italic font-medium">
              전문가
            </span>
          </h1>
        </div>

        {/* 상단 중앙 내비게이션 */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-zinc-100 rounded-full transition-all group"
          >
            <ArrowLeft
              size={16}
              className="text-zinc-500 group-hover:text-zinc-900"
            />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-0.5 opacity-60">
              단계 03
            </span>
            <span className="text-xs font-black text-zinc-900 uppercase tracking-[0.2em]">
              본 면접 진행
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {error && (
            <div className="text-[11px] font-bold text-red-600 bg-red-50/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-red-200/50">
              {error}
            </div>
          )}
          <button
            onClick={() => setIsSettingsOpen(true)}
            disabled={isConnecting || isConnected}
            className="flex items-center justify-center gap-2 px-6 h-12 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-bold rounded-2xl transition-all shadow-sm disabled:opacity-30"
          >
            <Settings size={16} />
            <span className="text-sm uppercase tracking-widest leading-none">
              설정
            </span>
          </button>

          {!isConnected ? (
            <button
              onClick={() => connect(systemInstruction)}
              disabled={isConnecting}
              className="flex items-center justify-center gap-2 px-6 h-12 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 font-bold rounded-2xl transition-all shadow-sm disabled:opacity-50"
            >
              {isConnecting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-sm uppercase tracking-widest leading-none">
                    대기 중
                  </span>
                </>
              ) : (
                <>
                  <Play size={16} fill="currentColor" />
                  <span className="text-sm uppercase tracking-widest leading-none">
                    면접 시작
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="flex items-center justify-center gap-2 px-6 h-12 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 font-bold rounded-2xl transition-all shadow-sm"
            >
              <Square size={16} fill="currentColor" />
              <span className="text-sm uppercase tracking-widest leading-none">종료</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. 중앙 영역 (Main Content) */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto p-8 flex flex-col lg:flex-row gap-8 min-h-0">
        <div className="w-full lg:w-[420px] flex flex-col gap-8 shrink-0">
          {/* AI 면접관 카드 */}
          <div
            className={cn(
              "flex-1 rounded-[40px] p-10 flex flex-col items-center justify-center transition-all duration-700 border",
              isAiSpeaking
                ? "bg-zinc-100 border-zinc-200 shadow-md scale-[1.02]"
                : "bg-white/40 border-zinc-100 shadow-none",
            )}
          >
            <div className="relative flex items-center justify-center w-24 h-24 overflow-visible">
              <MicPulse
                isActive={isAiSpeaking}
                volume={volume}
                color="bg-zinc-400/30"
                autoPulse={true}
              />
              <div
                className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center relative z-10 transition-colors duration-500",
                  isAiSpeaking
                    ? "bg-white text-zinc-900 shadow-lg"
                    : "bg-zinc-50 text-zinc-400",
                )}
              >
                <Bot size={40} />
              </div>
            </div>
            <h2
              className="mt-8 text-3xl font-black tracking-tighter uppercase text-zinc-900"
            >
              AI 면접관
            </h2>
            <div
              className={cn(
                "mt-4 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border transition-all",
                isAiSpeaking
                  ? "bg-white/50 border-zinc-200 text-zinc-900 animate-pulse"
                  : "bg-zinc-50 border-zinc-100 text-zinc-500",
              )}
            >
              {isAiSpeaking ? "발화 중" : "경청 중"}
            </div>
          </div>

          {/* 지원자 카드 */}
          <div
            className={cn(
              "flex-1 rounded-[40px] p-10 flex flex-col items-center justify-center transition-all duration-700 border",
              !isAiSpeaking && isConnected
                ? "bg-zinc-100 border-zinc-200 shadow-md scale-[1.02]"
                : "bg-white/40 border-zinc-100 opacity-60 shadow-none",
            )}
          >
            <div className="relative flex items-center justify-center w-24 h-24">
              <MicPulse
                isActive={isUserSpeaking}
                volume={isUserSpeaking ? volume : 0}
                color="bg-zinc-400/30"
              />
              <div
                className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center relative z-10 transition-all",
                  isUserSpeaking
                    ? "bg-white text-zinc-900 shadow-lg"
                    : "bg-zinc-50 text-zinc-300",
                )}
              >
                {!isAiSpeaking && isConnected ? (
                  <Mic size={40} />
                ) : (
                  <MicOff size={40} />
                )}
              </div>
            </div>
            <h2 className="mt-8 text-2xl font-black tracking-tighter text-zinc-900 uppercase">
              {userName}
            </h2>
            <div
              className={cn(
                "mt-4 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border transition-all",
                !isAiSpeaking && isConnected
                  ? "bg-white/50 border-zinc-200 text-zinc-900"
                  : "bg-zinc-50 border-zinc-100 text-zinc-300",
              )}
            >
              {!isAiSpeaking && isConnected ? "발화 중" : "음소거"}
            </div>

            {isConnected && !isAiSpeaking && isUserSpeaking && (
              <button
                onClick={toggleUserTurn}
                className="mt-6 px-6 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-900 transition-colors"
              >
                [ 답변 완료 ]
              </button>
            )}
          </div>
        </div>

        {/* 대화 타임라인 */}
        <div className="flex-1 bg-white/40 backdrop-blur-xl rounded-[40px] border border-zinc-100 flex flex-col overflow-hidden shadow-none">
          <div className="p-8 border-b border-zinc-100 flex items-center justify-between bg-white/20">
            <div className="flex items-center gap-3">
              <MessageSquare size={18} className="text-zinc-900" />
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-zinc-900">
                면접 타임라인
              </h3>
            </div>
          </div>

          <div className="flex-1 p-10 overflow-y-auto space-y-10 scroll-smooth">
            {transcript.length === 0 && !activeAiText && !activeUserText ? (
              <div className="h-full flex flex-col items-center justify-center">
                <p className="text-zinc-300 text-xs font-black uppercase tracking-[0.3em] text-center leading-relaxed">
                  면접을 시작하면
                  <br />
                  첫 번째 질문이 표시됩니다
                </p>
              </div>
            ) : (
              <>
                {transcript.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex gap-6 max-w-[90%]",
                      msg.role === "user"
                        ? "ml-auto flex-row-reverse"
                        : "mr-auto",
                    )}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                        msg.role === "ai"
                          ? "bg-zinc-100 text-zinc-900"
                          : "bg-white border border-zinc-100 text-zinc-400",
                      )}
                    >
                      {msg.role === "ai" ? (
                        <Bot size={22} />
                      ) : (
                        <User size={22} />
                      )}
                    </div>
                    <div
                      className={cn(
                        "flex flex-col gap-2",
                        msg.role === "user" && "items-end",
                      )}
                    >
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">
                        {msg.role === "ai" ? "AI 면접관" : userName}
                      </span>
                      <div
                        className={cn(
                          "px-6 py-4 rounded-[24px] whitespace-pre-wrap text-[15px] font-semibold leading-relaxed shadow-sm",
                          msg.role === "ai"
                            ? "bg-zinc-100 text-zinc-900 rounded-tl-none border border-zinc-200"
                            : "bg-white border border-zinc-100 text-zinc-800 rounded-tr-none",
                        )}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
                {(isAiSpeaking || activeAiText) && (
                  <div className="flex gap-6 max-w-[90%] mr-auto">
                    <div className="w-10 h-10 rounded-2xl bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0 shadow-sm animate-pulse border border-zinc-200">
                      <Bot size={22} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">
                        AI 면접관
                      </span>
                      <div className="px-6 py-4 rounded-[24px] bg-zinc-100 text-zinc-900 rounded-tl-none shadow-md border border-zinc-200">
                        {activeAiText || "처리 중..."}
                      </div>
                    </div>
                  </div>
                )}
                {activeUserText && (
                  <div className="flex gap-6 max-w-[90%] ml-auto flex-row-reverse">
                    <div className="w-10 h-10 rounded-2xl bg-white text-zinc-400 flex items-center justify-center shrink-0 border border-zinc-200 border-dashed">
                      <User size={22} />
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">
                        {userName}
                      </span>
                      <div className="px-6 py-4 rounded-[24px] bg-white border-2 border-zinc-200 border-dashed text-zinc-900 rounded-tr-none">
                        {activeUserText}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </>
            )}
          </div>
        </div>
      </main>

      {/* 3. 하단 영역 (Footer) */}
      <footer className="py-6 border-t border-zinc-100 bg-white/50 shrink-0">
        <p className="text-[10px] font-black text-zinc-400 text-center tracking-[0.3em] uppercase opacity-40">
          전문 AI 면접 프로토콜 • 2026
        </p>
      </footer>

      {/* 설정 모달 */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 bg-zinc-950/40 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-2xl overflow-hidden border border-zinc-200/50"
            >
              <div className="px-10 py-8 border-b border-zinc-100 flex justify-between items-center">
                <h3 className="font-black text-xl flex items-center gap-3 text-zinc-900 uppercase tracking-tighter">
                  <Settings size={24} /> 설정
                </h3>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="hover:bg-zinc-100 p-3 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-10">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-4">
                  시스템 프롬프트 (System Instruction)
                </label>
                <textarea
                  value={systemInstruction}
                  onChange={(e) => setSystemInstruction(e.target.value)}
                  className="w-full h-72 p-8 bg-zinc-50 border-2 border-zinc-100 rounded-[32px] focus:border-zinc-900 focus:bg-white outline-none resize-none text-[15px] font-semibold leading-relaxed text-zinc-800 transition-all shadow-inner"
                />
              </div>
              <div className="px-10 py-8 bg-zinc-50/50 flex justify-end">
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-12 py-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 font-bold rounded-2xl transition-all shadow-sm uppercase tracking-widest text-xs"
                >
                  변경 사항 저장
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
