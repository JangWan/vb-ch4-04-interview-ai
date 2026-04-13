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

/**
 * image.png 레이아웃 + 수동 답변 제어 로직
 */
export const InterviewScreen = ({ userName, onEnd }: { userName: string, onEnd: () => void }) => {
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
    "2. 누락 시 재질문: 질문이 여러 개였는데 답변이 일부 누락되었다면, 절대로 다음 주제로 넘어가지 마세요. \"답변 감사합니다. 그런데 아직 답변하지 않으신 [누락된 항목]에 대해서도 말씀해 주시겠어요?\"와 같이 구체적으로 지목하며 다시 질문하세요.\n" +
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
    if (window.confirm("면접을 종료하시겠습니까? 지금까지의 대화 내용이 저장됩니다.")) {
      disconnect();
      onEnd();
    }
  };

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
            onClick={() => {
              console.log("Settings button clicked");
              setIsSettingsOpen(true);
            }}
            disabled={isConnecting || isConnected}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold rounded-xl transition-all disabled:opacity-50 z-50"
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
              onClick={handleFinish}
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
            <div className="relative flex items-center justify-center w-20 h-20 overflow-visible">
              {/* AI 면접관 동그라미 파형 (자동 애니메이션) */}
              <MicPulse isActive={isAiSpeaking} volume={volume} color="bg-blue-400" autoPulse={true} />
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center relative z-10 shadow-inner">
                <Bot
                  size={32}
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
            {/* 지원자 마이크 실시간 볼륨 파형 보강 */}
            <div className="relative flex items-center justify-center w-20 h-20">
              <MicPulse 
                isActive={isUserSpeaking} 
                volume={isUserSpeaking ? volume : 0} 
                color="bg-emerald-400" 
              />
              {/* 아이콘 크기 동일화 */}
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center relative z-10 shadow-inner">
                {!isAiSpeaking && isConnected ? (
                  <Mic size={32} className="text-emerald-500" />
                ) : (
                  <MicOff size={32} className="text-slate-300" />
                )}
              </div>
            </div>
            <h2 className="mt-6 text-xl font-black tracking-tighter text-slate-800">
              {userName}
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

            {/* 슬림화된 수동 답변 완료 버튼 (자동 전환 보조용) */}
            {isConnected && !isAiSpeaking && isUserSpeaking && (
              <button
                onClick={toggleUserTurn}
                className="mt-4 px-4 py-1.5 text-[10px] font-bold text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-200 rounded-lg transition-all bg-white/50"
              >
                수동 답변 완료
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
