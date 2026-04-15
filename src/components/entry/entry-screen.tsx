"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { VibeButton } from "@/components/ui/vibe-button";
import { VibeInput } from "@/components/ui/vibe-input";
import { VibeKeypad } from "@/components/ui/vibe-keypad";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { VibeDialog } from "@/components/ui/vibe-dialog";
import {
  VibeLayout,
  VibeHeader,
  VibeMain,
  VibeFooter,
} from "@/components/ui/vibe-layout";
import { ArrowLeft, CheckCircle2, User, Smartphone } from "lucide-react";

interface EntryScreenProps {
  onNext: (userId: number, name: string) => void;
  onBack: () => void;
}

/**
 * 1단계: 지원자 등록 화면 (Vibe Layout 적용)
 */
export function EntryScreen({ onNext, onBack }: EntryScreenProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("010-");
  const [isSuccess, setIsSuccess] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatPhoneNumber = (digits: string) => {
    let val = digits.replace(/\D/g, "");
    if (!val.startsWith("010")) val = "010" + val;
    val = val.slice(0, 11);

    if (val.length <= 3) return val;
    if (val.length <= 7) return `${val.slice(0, 3)}-${val.slice(3)}`;
    return `${val.slice(0, 3)}-${val.slice(3, 7)}-${val.slice(7)}`;
  };

  const handleKeypadClick = useCallback(
    (num: string) => {
      const currentDigits = phone.replace(/\D/g, "");
      if (currentDigits.length >= 11) return;
      setPhone(formatPhoneNumber(currentDigits + num));
    },
    [phone],
  );

  const handleBackspace = useCallback(() => {
    const currentDigits = phone.replace(/\D/g, "");
    if (currentDigits.length <= 3) return;
    setPhone(formatPhoneNumber(currentDigits.slice(0, -1)));
  }, [phone]);

  const handleSubmit = useCallback(async () => {
    if (name.length > 0 && phone.length === 13) {
      try {
        setIsSubmitting(true);
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, phoneNumber: phone }),
        });

        if (!res.ok) throw new Error("등록에 실패했습니다.");

        const user = await res.json();
        setUserId(user.id);
        setIsSuccess(true);
      } catch (error) {
        alert(error instanceof Error ? error.message : "등록 중 오류가 발생했습니다.");
      } finally {
        setIsSubmitting(false);
      }
    } else if (name.length === 0) {
      alert("성함을 입력해주세요.");
    } else {
      alert("정확한 전화번호 11자리를 입력해주세요.");
    }
  }, [name, phone]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSuccess) return;
      if (e.key >= "0" && e.key <= "9") {
        handleKeypadClick(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Enter") {
        handleSubmit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSuccess, handleKeypadClick, handleBackspace, handleSubmit]);

  return (
    <VibeLayout>
      {/* 1. 상단 영역 (VibeHeader) */}
      <VibeHeader
        title={
          <div className="flex items-center gap-3">
            <VibeButton
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-2 -ml-2"
            >
              <ArrowLeft
                size={18}
                className="text-zinc-400 group-hover:text-zinc-900"
              />
            </VibeButton>
            <VibeBadge variant="outline" dot>
              단계 01
            </VibeBadge>
            <h1 className="text-xl font-black tracking-tighter uppercase leading-none">
              지원자 정보
            </h1>
          </div>
        }
      ></VibeHeader>

      {/* 2. 중앙 영역 (VibeMain) */}
      <VibeMain className="justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[420px] mx-auto space-y-8"
        >
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 pl-1">
                  성함 (Name)
                </label>
                <VibeInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="성함을 입력하세요"
                  icon={<User size={20} className="text-zinc-400" />}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 pl-1">
                  휴대폰 번호 (Phone)
                </label>
                <VibeInput
                  value={phone}
                  readOnly
                  placeholder="휴대폰 번호를 입력하세요"
                  icon={<Smartphone size={20} className="text-zinc-400" />}
                  className="tracking-widest cursor-default focus:ring-0"
                />
              </div>
            </div>

            <VibeKeypad
              onNumberClick={handleKeypadClick}
              onDeleteClick={handleBackspace}
              className="pt-2"
            />
          </div>

          <VibeButton
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSubmit}
            className="h-16 text-lg"
          >
            등록하기
          </VibeButton>
        </motion.div>
      </VibeMain>

      {/* 3. 하단 영역 (VibeFooter) */}
      <VibeFooter>
        AI Interview Program • Security Protocol v1.5 • 2026
      </VibeFooter>

      {/* 성공 다이얼로그 */}
      <VibeDialog
        isOpen={isSuccess}
        onClose={() => setIsSuccess(false)}
        title="지원자 정보 등록"
        className="max-w-sm"
        footer={
          <VibeButton
            variant="primary"
            fullWidth
            size="lg"
            onClick={() => userId && onNext(userId, name)}
          >
            면접 환경 체크 단계로 이동
          </VibeButton>
        }
      >
        <div className="flex flex-col items-center gap-6 py-4">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-2xl"
          >
            <CheckCircle2 size={40} />
          </motion.div>
          <div className="text-center space-y-2">
            <h3 className="text-xl font-black tracking-tighter text-zinc-900 uppercase">
              정보 확인됨
            </h3>
            <p className="text-sm text-zinc-500 font-bold leading-relaxed px-4">
              지원자님의 정보가 시스템에 안전하게 등록되었습니다. 면접을 위한
              면접 환경 체크 단계로 이동합니다.
            </p>
          </div>
        </div>
      </VibeDialog>
    </VibeLayout>
  );
}
