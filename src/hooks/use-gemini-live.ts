"use client";

import { useCallback, useRef, useState, useEffect } from "react";
import {
  GoogleGenAI,
  Modality,
  type LiveServerMessage,
  type LiveConnectConfig,
} from "@google/genai";
import { AudioStreamer } from "@/lib/audio-streamer";
import { AudioPlayer } from "@/lib/audio-player";
import { type ChatMessage } from "@/types";

export function useGeminiLive() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [activeAiText, setActiveAiText] = useState("");
  const [activeUserText, setActiveUserText] = useState("");
  const [volume, setVolume] = useState(0);

  const sessionRef = useRef<any>(null);
  const streamerRef = useRef<AudioStreamer | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  const isAiSpeakingRef = useRef(false);
  const activeAiTextRef = useRef("");
  const activeUserTextRef = useRef("");

  const setAiSpeakingState = (isSpeaking: boolean) => {
    isAiSpeakingRef.current = isSpeaking;
    setIsAiSpeaking(isSpeaking);
    if (streamerRef.current) {
      streamerRef.current.isMuted = isSpeaking;
    }
  };

  const commitUserText = () => {
    if (activeUserTextRef.current.trim()) {
      const textToCommit = activeUserTextRef.current.trim();
      activeUserTextRef.current = "";
      setActiveUserText("");
      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        const timestamp = new Date().toISOString();
        if (last && last.role === "user") {
          return [
            ...prev.slice(0, -1),
            { ...last, text: last.text + "\n" + textToCommit, timestamp },
          ];
        }
        return [...prev, { role: "user", text: textToCommit, timestamp }];
      });
    }
  };

  const commitAiText = (appendStr: string = "") => {
    if (activeAiTextRef.current.trim() || appendStr) {
      const textToCommit = activeAiTextRef.current.trim() + appendStr;
      activeAiTextRef.current = "";
      setActiveAiText("");
      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        const timestamp = new Date().toISOString();
        if (last && last.role === "ai") {
          return [
            ...prev.slice(0, -1),
            { ...last, text: last.text + "\n" + textToCommit, timestamp },
          ];
        }
        return [...prev, { role: "ai", text: textToCommit, timestamp }];
      });
    }
  };

  const disconnect = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamerRef.current) {
      streamerRef.current.stop();
      streamerRef.current = null;
    }
    if (playerRef.current) {
      playerRef.current.stop();
      playerRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsAiSpeaking(false);
    setAiSpeakingState(false);
    setVolume(0);
  }, []);

  const connect = async (systemInstruction: string) => {
    try {
      setIsConnecting(true);
      setError(null);
      setTranscript([]);
      setActiveAiText("");
      setActiveUserText("");
      setIsAiSpeaking(false);

      activeAiTextRef.current = "";
      activeUserTextRef.current = "";
      isAiSpeakingRef.current = false;

      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey: apiKey! });

      playerRef.current = new AudioPlayer();
      playerRef.current.init();

      const sessionPromise = ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);

            sessionPromise.then((session) => {
              session.sendRealtimeInput({ text: "면접을 시작하세요." });
            });

            streamerRef.current = new AudioStreamer(
              (base64Data) => {
                sessionPromise.then((session) => {
                  if (base64Data) {
                    session.sendRealtimeInput({
                      audio: {
                        data: base64Data,
                        mimeType: "audio/pcm;rate=16000",
                      },
                    });
                  }
                });
              },
              (vol) => {
                setVolume(vol);
              },
            );
            streamerRef.current.start();
          },
          onmessage: async (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            // 1. 오디오 처리
            const base64Audio = content.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              playerRef.current?.playBase64(base64Audio);
              if (!isAiSpeakingRef.current) {
                setAiSpeakingState(true);
                commitUserText();
              }
            }

            // 2. AI 텍스트 처리
            const modelText =
              content.modelTurn?.parts?.find((p: any) => p.text)?.text ||
              content.outputTranscription?.text;
            if (modelText) {
              activeAiTextRef.current += modelText;
              setActiveAiText(activeAiTextRef.current);
              if (!isAiSpeakingRef.current) {
                setAiSpeakingState(true);
                commitUserText();
              }
            }

            // 3. 인터럽트 및 턴 완료 처리
            if (content.interrupted) {
              playerRef.current?.interrupt();
              setAiSpeakingState(false);
              commitAiText(" (중단됨)");
            } else if (content.turnComplete) {
              setAiSpeakingState(false);
              commitAiText();
            }

            // 4. 사용자 STT 처리
            const inputTranscription = content.inputTranscription;
            if (inputTranscription) {
              if (inputTranscription.text) {
                activeUserTextRef.current += inputTranscription.text;
                setActiveUserText(activeUserTextRef.current);
              }
              if (inputTranscription.finished) {
                commitUserText();
              }
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error("Live API Error:", e);
            disconnect();
          },
          onclose: (e: CloseEvent) => {
            console.log("Closed:", e);
            disconnect();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: systemInstruction,
          outputAudioTranscription: { enabled: true },
          inputAudioTranscription: { enabled: true },
        } as LiveConnectConfig,
      });

      sessionRef.current = await sessionPromise;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "면접 세션 연결에 실패했습니다.",
      );
      setIsConnecting(false);
    }
  };

  const sendTurnEndSignal = () => {
    if (sessionRef.current) {
      commitUserText();
      sessionRef.current.sendRealtimeInput({
        text: "답변을 마쳤습니다. 다음 질문을 해주세요.",
      });

    }
  };

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return {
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
  };
}
