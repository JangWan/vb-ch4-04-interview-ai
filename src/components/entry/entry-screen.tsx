"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VibeButton } from "@/components/ui/vibe-button";
import { VibeInput } from "@/components/ui/vibe-input";
import { VibeKeypad } from "@/components/ui/vibe-keypad";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { VibeDialog } from "@/components/ui/vibe-dialog";
import { VibeHeader, VibeMain, VibeFooter } from "@/components/ui/vibe-layout";
import { ArrowLeft, CheckCircle2, User, Smartphone } from "lucide-react";

interface EntryScreenProps {
  onNext: (name: string) => void;
  onBack: () => void;
}

export function EntryScreen({ onNext, onBack }: EntryScreenProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("010-");
  const [isSuccess, setIsSuccess] = useState(false);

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

  const handleSubmit = useCallback(() => {
    if (name.length > 0 && phone.length === 13) {
      const userData = { name, phone };
      localStorage.setItem("interview_user", JSON.stringify(userData));
      setIsSuccess(true);
    } else if (name.length === 0) {
      alert("이름을 입력해주세요.");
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
    <div className="h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col overflow-hidden w-full">
      <VibeHeader>
        <div className="flex items-center gap-6">
          <button
            onClick={onBack}
            className="p-3 hover:bg-zinc-100 rounded-full transition-all group"
          >
            <ArrowLeft
              size={20}
              className="text-zinc-400 group-hover:text-zinc-900"
            />
          </button>
          <div className="flex items-center gap-3">
            <VibeBadge variant="outline">단계 01</VibeBadge>
            <h1 className="text-xl font-black tracking-tighter uppercase leading-none">
              지원자 등록
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <VibeBadge variant="default" dot>
            오프라인
          </VibeBadge>
        </div>
      </VibeHeader>

      <VibeMain className="justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[420px] mx-auto space-y-8"
        >
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">
                  성함
                </label>
                <VibeInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="성함을 입력하세요"
                  icon={<User size={20} />}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">
                  휴대폰 번호
                </label>
                <VibeInput
                  value={phone}
                  readOnly
                  placeholder="번호를 입력하세요"
                  icon={<Smartphone size={20} />}
                  className="tracking-[0.1em] cursor-default focus:ring-0"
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
          >
            등록 완료
          </VibeButton>
        </motion.div>
      </VibeMain>

      <VibeFooter>
        AI Interview Program • Security Protocol v1.5 • 2026
      </VibeFooter>

      <VibeDialog
        isOpen={isSuccess}
        onClose={() => setIsSuccess(false)}
        title="확인 완료"
        className="max-w-sm"
        footer={
          <VibeButton variant="primary" fullWidth onClick={() => onNext(name)}>
            준비 단계로 이동
          </VibeButton>
        }
      >
        <div className="flex flex-col items-center gap-6 py-2">
          <div className="w-16 h-16 bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-xl">
            <CheckCircle2 size={32} />
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-xl font-black tracking-tighter text-zinc-900 uppercase">
              정보 확인됨
            </h3>
            <p className="text-xs text-zinc-500 font-bold leading-relaxed">
              지원자의 정보가 성공적으로 시스템에
              <br />
              등록되었습니다.
            </p>
          </div>
        </div>
      </VibeDialog>
    </div>
  );
}
