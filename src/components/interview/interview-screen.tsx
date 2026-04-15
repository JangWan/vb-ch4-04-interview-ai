"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { useGeminiLive } from "@/hooks/use-gemini-live";
import {
  Play,
  Square,
  User,
  Bot,
  Loader2,
  MessageSquare,
  Settings,
} from "lucide-react";
import { cn } from "tailwind-variants";
import { ArrowLeft } from "lucide-react";

import {
  VibeLayout,
  VibeHeader,
  VibeMain,
  VibeFooter,
} from "@/components/ui/vibe-layout";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { VibeButton } from "@/components/ui/vibe-button";
import { VibeCard } from "@/components/ui/vibe-card";
import { VibeDialog } from "@/components/ui/vibe-dialog";
import { VibeVoicePulse } from "@/components/ui/vibe-visualizer";
import { VibeChatTimeline } from "@/components/ui/vibe-chat-timeline";

/**
 * 4단계: 실시간 면접 화면 (Vibe Compact Re-Design)
 */
export const InterviewScreen = ({
  userName,
  interviewId,
  onEnd,
  onBack,
}: {
  userName: string;
  interviewId: number;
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
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  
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
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
    
    // 대화 발생 시 로컬 스토리지 백업
    if (transcript.length > 0) {
      localStorage.setItem(`transcript_${interviewId}`, JSON.stringify(transcript));
    }
  }, [transcript, activeAiText, activeUserText, interviewId]);

  const isUserSpeaking = !isAiSpeaking && isConnected;

  const handleConnect = async () => {
    const now = new Date();
    setStartTime(now);
    
    // DB에 시작 시각 업데이트
    try {
      await fetch(`/api/interviews/${interviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startTime: now.toISOString() }),
      });
    } catch (e) {
      console.error("Failed to update startTime:", e);
    }

    connect(systemInstruction);
  };

  const handleFinish = async () => {
    if (
      confirm("면접을 종료하시겠습니까? 지금까지의 대화 내용이 저장됩니다.")
    ) {
      try {
        setIsFinishing(true);
        disconnect();
        
        const now = new Date();
        
        // 최종 데이터 저장
        const res = await fetch(`/api/interviews/${interviewId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endTime: now.toISOString(),
            transcript: transcript,
          }),
        });

        if (!res.ok) throw new Error("최종 저장에 실패했습니다.");

        // 로컬 백업 삭제
        localStorage.removeItem(`transcript_${interviewId}`);
        onEnd();
      } catch (error) {
        alert(error instanceof Error ? error.message : "저장 중 오류가 발생했습니다.");
      } finally {
        setIsFinishing(false);
      }
    }
  };

  const handleBack = () => {
    if (isConnected) {
      if (confirm("면접이 진행 중입니다. 종료하고 이전 단계로 돌아갈까요?")) {
        disconnect();
        onBack();
      }
    } else {
      onBack();
    }
  };

  return (
    <VibeLayout>
      {/* 1. 상단 영역 (VibeHeader) */}
      <VibeHeader
        title={
          <div className="flex items-center gap-3">
            <VibeButton
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="p-0 w-9 !h-9 -ml-2"
            >
              <ArrowLeft
                size={16}
                className="text-zinc-400 group-hover:text-zinc-900"
              />
            </VibeButton>
            <VibeBadge variant="outline" dot>
              단계 03
            </VibeBadge>
            <h1 className="text-xl font-black tracking-tighter uppercase">
              실시간 면접
            </h1>
          </div>
        }
      >
        <div className="flex items-center gap-2">
          <VibeButton
            variant="outline"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            disabled={isConnected}
            className="gap-2 !h-9 px-4 border-zinc-300 text-zinc-600 hover:text-zinc-900 hover:border-zinc-900 flex-none"
          >
            <Settings size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">
              설정
            </span>
          </VibeButton>

          {!isConnected ? (
            <VibeButton
              variant="primary"
              size="sm"
              onClick={handleConnect}
              disabled={isConnecting}
              className="gap-2 !h-9 px-4 min-w-[110px] flex-none shadow-none"
            >
              {isConnecting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                    대기 중
                  </span>
                </>
              ) : (
                <>
                  <Play size={14} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                    면접 시작
                  </span>
                </>
              )}
            </VibeButton>
          ) : (
            <VibeButton
              variant="danger"
              size="sm"
              onClick={handleFinish}
              className="gap-2 !h-9 px-4 min-w-[110px] flex-none shadow-none"
            >
              <Square size={14} fill="currentColor" />
              <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                종료
              </span>
            </VibeButton>
          )}
        </div>
      </VibeHeader>

      {/* 2. 중앙 영역 (VibeMain) - 컴팩트 420px */}
      <VibeMain className="justify-center py-6 h-[calc(100vh-theme(spacing.40))] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[420px] mx-auto h-full flex flex-col gap-6"
        >
          {/* 1행: 면접 카드 (Grid 2-cols) */}
          <div className="grid grid-cols-2 gap-4 shrink-0">
            {/* AI 면접관 카드 */}
            <VibeCard
              className={cn(
                "p-6 flex flex-col items-center justify-center gap-4 transition-all duration-500 aspect-square border",
                isAiSpeaking
                  ? "border-zinc-900 bg-white shadow-md"
                  : "border-zinc-200 bg-white opacity-60",
              )}
            >
              <VibeVoicePulse
                active={isAiSpeaking}
                volume={volume}
                autoPulse
                size="compact"
                icon={<Bot size={20} className="text-white" />}
              />
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  AI 면접관
                </span>
                <VibeBadge variant={isAiSpeaking ? "live" : "outline"}>
                  {isAiSpeaking ? "발화 중" : "대기 중"}
                </VibeBadge>
              </div>
            </VibeCard>

            {/* 지원자 카드 */}
            <VibeCard
              className={cn(
                "p-6 flex flex-col items-center justify-center gap-4 transition-all duration-500 aspect-square border",
                isUserSpeaking
                  ? "border-zinc-900 bg-white shadow-md"
                  : "border-zinc-200 bg-white opacity-60",
              )}
            >
              <VibeVoicePulse
                active={isUserSpeaking}
                volume={volume}
                size="compact"
                icon={<User size={20} className="text-white" />}
              />
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  {userName}
                </span>
                <VibeBadge variant={isUserSpeaking ? "live" : "outline"}>
                  {isUserSpeaking ? "답변 중" : "음소거"}
                </VibeBadge>
              </div>
            </VibeCard>
          </div>

          {/* 2행: 면접 타임라인 (채팅 앱 스타일) */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white border border-zinc-200 shadow-sm rounded-2xl min-h-0">
            {/* 고정 헤더 */}
            <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare size={14} className="text-zinc-900" />
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-900">
                  면접 타임라인
                </span>
              </div>
              {isUserSpeaking && (
                <VibeButton
                  variant="ghost"
                  size="sm"
                  onClick={sendTurnEndSignal}
                  className="h-7 px-3 text-[10px] font-black text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                >
                  [ 답변 완료 ]
                </VibeButton>
              )}
            </div>

            {/* 스크롤 영역: flex-1과 min-h-0으로 헤더 제외 나머지 영역 점유 및 내부 스크롤 활성화 */}
            <div className="flex-1 min-h-0 w-full overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-zinc-100">
              <VibeChatTimeline
                transcript={transcript}
                activeAiText={activeAiText}
                activeUserText={activeUserText}
                userName={userName}
                transcriptEndRef={transcriptEndRef}
              />
            </div>
          </div>
        </motion.div>
      </VibeMain>

      <VibeFooter>
        AI Interview Program • Security Protocol v1.5 • 2026
      </VibeFooter>

      {/* 설정 다이얼로그 (VibeDialog 적용) */}
      <VibeDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        title="면접 시스템 설정"
        className="max-w-md"
        footer={
          <VibeButton
            variant="primary"
            fullWidth
            size="md"
            onClick={() => setIsSettingsOpen(false)}
          >
            설정 저장 및 닫기
          </VibeButton>
        }
      >
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] pl-1">
              시스템 지시문 (System Instruction)
            </label>
            <textarea
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              placeholder="면접관의 페르소나와 규칙을 입력하세요..."
              className="w-full h-64 p-6 bg-zinc-50 border border-zinc-200 rounded-[2rem] focus:border-zinc-900 focus:bg-white outline-none resize-none text-sm font-bold leading-relaxed text-zinc-800 transition-all shadow-inner"
            />
            <p className="text-[10px] font-bold text-zinc-400 tracking-widest pl-2">
              * 면접 시작 전에만 수정 가능하며, Gemini Live 모델의 핵심 동작을
              정의합니다.
            </p>
          </div>
        </div>
      </VibeDialog>
    </VibeLayout>
  );
};
