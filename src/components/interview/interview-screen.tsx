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

/**
 * image.png 레이아웃 + 수동 답변 제어 로직
 */
export const InterviewScreen = () => {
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
    "당신은 전문적이고 경험이 풍부한 기술 면접관입니다. 소프트웨어 엔지니어링 포지션에 대한 면접을 진행하고 있습니다. 반드시 한국어로 대화하세요. 한 번에 하나의 질문만 하고, 지원자의 답변을 기다린 후 꼬리 질문을 하거나 다음 주제로 넘어가세요. 지원자의 답변에 대해 적절한 리액션을 해주고, 실제 사람과 대화하듯 자연스럽고 인터랙티브하게 면접을 이끌어주세요. 예의 바르고 격려하는 태도를 유지하되, 기술적인 질문에 대해서는 깊이 있게 파고드세요. 만약 지원자의 답변 내용이 없거나 들리지 않거나 이해하기 어려운 경우, 정중하게 다시 한번 설명해 달라고 요청하세요.",
  );

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // 별도의 상태 대신 isAiSpeaking을 사용하여 답변 모드 제어
  const isUserSpeaking = !isAiSpeaking && isConnected;

  const toggleUserTurn = () => {
    // 답변 모드를 종료하는 시점에만 sendTurnEndSignal 호출
    if (!isAiSpeaking) {
      sendTurnEndSignal();
    }
  };

  return (
    <div className="h-screen bg-[#f8f9fa] font-sans text-slate-900 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-2.5 h-2.5 rounded-full",
                isConnected ? "bg-emerald-500 animate-pulse" : "bg-zinc-300",
              )}
            />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
              {isConnected ? "LIVE SESSION" : "OFFLINE SESSION"}
            </span>
          </div>
          <h1 className="text-sm font-black tracking-tight mt-0.5 text-slate-800 uppercase">
            AI Interview Expert
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {error && (
            <div className="text-xs font-bold text-red-600 bg-red-50 px-4 py-2 rounded-xl border border-red-200">
              {error}
            </div>
          )}
          <button
            onClick={() => setIsSettingsOpen(true)}
            disabled={isConnecting || isConnected}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold rounded-xl transition-all disabled:opacity-50"
          >
            <Settings size={18} />
            <span className="text-sm">설정</span>
          </button>

          {!isConnected ? (
            <button
              onClick={() => connect(systemInstruction)}
              disabled={isConnecting}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 disabled:opacity-70"
            >
              {isConnecting ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> 연결 중...
                </>
              ) : (
                <>
                  <Play size={18} fill="currentColor" className="ml-0.5" /> 면접
                  시작
                </>
              )}
            </button>
          ) : (
            <button
              onClick={disconnect}
              className="flex items-center gap-2 px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-500/20"
            >
              <Square size={16} fill="currentColor" /> 면접 종료
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto p-8 flex flex-col lg:flex-row gap-8 min-h-0">
        <div className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0">
          <div
            className={cn(
              "flex-1 rounded-[32px] p-10 flex flex-col items-center justify-center transition-all duration-500 border-2 shadow-sm",
              isAiSpeaking
                ? "bg-[#1e293b] border-[#1e293b] shadow-2xl scale-[1.02]"
                : "bg-white border-slate-100 shadow-sm",
            )}
          >
            <div className="relative">
              {isAiSpeaking && (
                <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-20" />
              )}
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center relative z-10 shadow-inner">
                <Bot
                  size={56}
                  className={isAiSpeaking ? "text-slate-800" : "text-slate-400"}
                />
              </div>
            </div>
            <h2
              className={cn(
                "mt-6 text-2xl font-black tracking-tighter",
                isAiSpeaking ? "text-white" : "text-slate-800",
              )}
            >
              AI 면접관
            </h2>
            <div
              className={cn(
                "mt-3 px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest border transition-colors",
                isAiSpeaking
                  ? "bg-blue-500/20 border-blue-400/30 text-blue-300"
                  : "bg-slate-50 border-slate-200 text-slate-400",
              )}
            >
              {isAiSpeaking ? "● 질문 중" : "● 대기 중"}
            </div>
          </div>

          <div
            className={cn(
              "flex-1 rounded-[32px] p-10 flex flex-col items-center justify-center transition-all duration-500 border-2",
              !isAiSpeaking && isConnected
                ? "bg-white border-emerald-500 shadow-xl shadow-emerald-500/10 scale-[1.02]"
                : "bg-white border-slate-100 opacity-60",
            )}
          >
            {/* 마이크 파형 반응 표시 */}
            <div className="relative">
              {/* 볼륨이 클수록 원의 크기가 커지도록 애니메이션 적용 */}
              <motion.div
                className="absolute inset-0 bg-emerald-400 rounded-full opacity-20"
                animate={{
                  scale: 1 + volume * 1.5,
                  opacity: 0.1 + volume * 0.4,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              />
              <div
                className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center relative z-10 shadow-inner transition-colors",
                  !isAiSpeaking && isConnected
                    ? "bg-emerald-50"
                    : "bg-slate-50",
                )}
              >
                {!isAiSpeaking && isConnected ? (
                  <Mic size={40} className="text-emerald-500" />
                ) : (
                  <MicOff size={40} className="text-slate-300" />
                )}
              </div>
            </div>
            <h2 className="mt-6 text-xl font-black tracking-tighter text-slate-800">
              지원자 (나)
            </h2>
            <div
              className={cn(
                "mt-3 px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest border transition-colors",
                !isAiSpeaking && isConnected
                  ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                  : "bg-slate-50 border-slate-100 text-slate-300",
              )}
            >
              {!isAiSpeaking && isConnected ? "● 답변 중" : "● 마이크 꺼짐"}
            </div>

            {/* 명시적 답변 제어 버튼 */}
            {isConnected && !isAiSpeaking && (
              <button
                onClick={toggleUserTurn}
                className={cn(
                  "mt-8 px-10 py-3 font-black rounded-2xl shadow-lg transition-all flex items-center gap-2",
                  isUserSpeaking
                    ? "bg-red-500 hover:bg-red-600 text-white"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white",
                )}
              >
                {isUserSpeaking ? (
                  <Square size={20} fill="currentColor" />
                ) : (
                  <Mic size={20} />
                )}
                {isUserSpeaking ? "답변 완료" : "답변 시작"}
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 bg-white rounded-[32px] border-2 border-slate-100 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare size={20} className="text-blue-500" />
              <h3 className="font-black text-sm uppercase tracking-widest text-slate-800">
                실시간 면접
              </h3>
            </div>
            {isAiSpeaking && (
              <span className="flex items-center gap-2 text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                <Loader2 size={12} className="animate-spin" /> 수신 중
              </span>
            )}
          </div>

          <div className="flex-1 p-8 overflow-y-auto space-y-6 scroll-smooth bg-white">
            {transcript.length === 0 && !activeAiText && !activeUserText ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 italic text-sm text-center">
                면접 시작 버튼을 누르면 AI 면접관이 첫 질문을 건넵니다.
                <br />
                대화 기록이 실시간으로 표시됩니다.
              </div>
            ) : (
              <>
                {transcript.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex gap-4 max-w-[85%]",
                      msg.role === "user"
                        ? "ml-auto flex-row-reverse"
                        : "mr-auto",
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center shrink-0 overflow-hidden",
                        msg.role === "ai"
                          ? "bg-slate-800 text-white"
                          : "bg-slate-200 text-slate-600",
                      )}
                    >
                      {msg.role === "ai" ? (
                        <Bot size={20} />
                      ) : (
                        <User size={20} />
                      )}
                    </div>
                    <div
                      className={cn(
                        "flex flex-col gap-1.5",
                        msg.role === "user" && "items-end",
                      )}
                    >
                      <span className="text-[11px] font-bold text-slate-400 px-1 uppercase tracking-tighter">
                        {msg.role === "ai" ? "AI 면접관" : "지원자"}
                      </span>
                      <div
                        className={cn(
                          "px-5 py-3 rounded-2xl whitespace-pre-wrap text-[15px] font-medium leading-relaxed shadow-sm",
                          msg.role === "ai"
                            ? "bg-[#fce07a] text-slate-900 rounded-tl-none"
                            : "bg-[#f5f5f5] text-slate-900 rounded-tr-none",
                        )}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
                {(isAiSpeaking || activeAiText) && (
                  <div className="flex gap-4 max-w-[85%] mr-auto">
                    <div className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 overflow-hidden">
                      <Bot size={20} />
                    </div>
                    <div className="flex flex-col gap-1.5 items-start">
                      <span className="text-[11px] font-bold text-slate-400 px-1 uppercase tracking-tighter">
                        AI 면접관
                      </span>
                      <div className="px-5 py-3 rounded-2xl bg-[#fce07a] text-slate-900 rounded-tl-none shadow-md">
                        {activeAiText || "입력 중..."}
                        <span className="animate-pulse ml-1 inline-block w-1.5 h-4 bg-slate-600 align-middle" />
                      </div>
                    </div>
                  </div>
                )}
                {activeUserText && (
                  <div className="flex gap-4 max-w-[85%] ml-auto flex-row-reverse">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 overflow-hidden">
                      <User size={20} />
                    </div>
                    <div className="flex flex-col gap-1.5 items-end">
                      <span className="text-[11px] font-bold text-slate-400 px-1 uppercase tracking-tighter">
                        지원자
                      </span>
                      <div className="px-5 py-3 rounded-2xl bg-[#f5f5f5] text-slate-900 rounded-tr-none border border-slate-200 border-dashed">
                        {activeUserText}
                        <span className="animate-pulse ml-1 inline-block w-1.5 h-4 bg-slate-400 align-middle" />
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

      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-black text-lg flex items-center gap-2 text-slate-800 uppercase tracking-tight">
                  <Settings size={20} /> 면접관 설정
                </h3>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="hover:bg-slate-200 p-2 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-8">
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">
                  AI 면접관 프롬프트 (System Instruction)
                </label>
                <textarea
                  value={systemInstruction}
                  onChange={(e) => setSystemInstruction(e.target.value)}
                  className="w-full h-64 p-6 border-2 border-slate-100 rounded-[24px] focus:border-blue-500 focus:ring-0 outline-none resize-none text-[15px] leading-relaxed text-slate-800 shadow-inner bg-slate-50/30"
                />
              </div>
              <div className="px-8 py-6 border-t border-slate-50 bg-slate-50/50 flex justify-end">
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-10 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-lg shadow-blue-500/20"
                >
                  저장 및 확인
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
