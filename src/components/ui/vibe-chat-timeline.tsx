"use client";

import React from "react";
import { cn } from "tailwind-variants";
import { Bot, User } from "lucide-react";

export interface ChatMessage {
  role: "ai" | "user";
  text: string;
}

interface VibeChatTimelineProps {
  transcript: ChatMessage[];
  activeAiText?: string | null;
  activeUserText?: string | null;
  userName: string;
  transcriptEndRef?: React.RefObject<HTMLDivElement | null>;
}

export const VibeChatTimeline = ({
  transcript,
  activeAiText,
  activeUserText,
  userName,
  transcriptEndRef,
}: VibeChatTimelineProps) => {
  return (
    <div className="w-full p-4 space-y-6">
      {transcript.length === 0 && !activeAiText && !activeUserText ? (
        <div className="h-full flex items-center justify-center opacity-30">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-center">
            면접이 시작되면
            <br />
            대화가 여기에 표시됩니다
          </p>
        </div>
      ) : (
        <>
          {transcript.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                "flex gap-3 max-w-[98%]",
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className="w-8 h-8 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0 border border-zinc-200">
                {msg.role === "ai" ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={cn("flex flex-col gap-1", msg.role === "user" && "items-end")}>
                <div
                  className={cn(
                    "px-4 py-3 rounded-2xl text-sm font-semibold leading-relaxed shadow-sm border",
                    msg.role === "ai"
                      ? "bg-zinc-100 text-zinc-900 rounded-tl-none border-zinc-200"
                      : "bg-white text-zinc-800 rounded-tr-none border-zinc-200"
                  )}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {/* 실시간 텍스트 표시 */}
          {(activeAiText) && (
            <div className="flex gap-3 max-w-[98%] mr-auto animate-in fade-in slide-in-from-left-2">
              <div className="w-8 h-8 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0 border border-zinc-200 animate-pulse">
                <Bot size={16} />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-zinc-100 text-zinc-900 rounded-tl-none text-sm font-semibold border border-zinc-200">
                {activeAiText}
              </div>
            </div>
          )}
          {activeUserText && (
            <div className="flex gap-3 max-w-[98%] ml-auto flex-row-reverse animate-in fade-in slide-in-from-right-2">
              <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shrink-0 border border-zinc-200 border-dashed">
                <User size={16} />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white border-2 border-zinc-200 border-dashed text-zinc-800 rounded-tr-none text-sm font-semibold">
                {activeUserText}
              </div>
            </div>
          )}
          <div ref={transcriptEndRef} />
        </>
      )}
    </div>
  );
};
