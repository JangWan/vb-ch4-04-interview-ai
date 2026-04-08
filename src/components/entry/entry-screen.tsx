"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GalaxyKeypad } from "./galaxy-keypad";
import { cn } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, User, Smartphone } from "lucide-react";

interface EntryScreenProps {
  onNext: () => void;
  onBack: () => void;
}

/**
 * 정보 입력 및 온보딩 메인 스크린 (디자인 시스템 통합 버전)
 * 
 * - 기능: 이름 및 전화번호 수집, '010-' 고정 로직, 키보드 입력 지원
 * - 디자인: Input Field Standard (PRD 6.4) 적용 및 PC 원스크린 최적화
 */
export function EntryScreen({ onNext, onBack }: EntryScreenProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("010-"); // 010- 기본값 고정
  const [isSuccess, setIsSuccess] = useState(false);

  // 전화번호 자동 하이픈 로직
  const formatPhoneNumber = (digits: string) => {
    let val = digits.replace(/\D/g, "");
    if (!val.startsWith("010")) val = "010" + val;
    val = val.slice(0, 11);

    if (val.length <= 3) return val;
    if (val.length <= 7) return `${val.slice(0, 3)}-${val.slice(3)}`;
    return `${val.slice(0, 3)}-${val.slice(3, 7)}-${val.slice(7)}`;
  };

  const handleKeypadClick = (num: string) => {
    const currentDigits = phone.replace(/\D/g, "");
    if (currentDigits.length >= 11) return;
    setPhone(formatPhoneNumber(currentDigits + num));
  };

  const handleBackspace = () => {
    const currentDigits = phone.replace(/\D/g, "");
    if (currentDigits.length <= 3) return;
    setPhone(formatPhoneNumber(currentDigits.slice(0, -1)));
  };

  // 물리 키보드 입력 연동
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
  }, [phone, name, isSuccess]);

  const handleSubmit = () => {
    if (name.length > 0 && phone.length === 13) {
      setIsSuccess(true);
    } else if (name.length === 0) {
      alert("이름을 입력해주세요.");
    } else {
      alert("정확한 전화번호 11자리를 입력해주세요.");
    }
  };

  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      
      {/* 배경 장식 */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-zinc-300 dark:bg-zinc-800 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm flex flex-col gap-3">
        {/* 상단 헤더: 간격 축소 */}
        <div className="flex items-center justify-between px-2">
          <button onClick={onBack} className="p-2 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 rounded-full transition-colors group">
            <ArrowLeft className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" size={18} />
          </button>
          <h2 className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-400">Identity Verification</h2>
          <div className="w-10" />
        </div>

        {/* 메인 폼 카드: PC 한 화면 최적화를 위해 패딩 및 간격 정밀 조정 */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 dark:bg-zinc-900/40 backdrop-blur-2xl border border-zinc-300/40 dark:border-zinc-700/40 rounded-[2.5rem] p-7 shadow-2xl space-y-5"
        >
          <div className="text-center space-y-0.5">
            <h1 className="text-2xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100">지원자 등록</h1>
            <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-black uppercase tracking-[0.2em]">Applicant Onboarding System</p>
          </div>

          <div className="space-y-4">
            {/* [표준 입력창] 이름 입력 */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">Legal Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" size={16} />
                <input 
                  type="text" 
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="성함을 입력하세요"
                  className="w-full h-12 pl-11 pr-4 bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 rounded-xl text-base font-bold focus:ring-2 focus:ring-zinc-900/5 transition-all outline-none text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            {/* [표준 입력창] 전화번호 입력: 이름 입력창과 스타일 100% 통합 */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">Mobile Identification</label>
              <div className="relative group cursor-pointer" onClick={() => document.getElementById('name-input')?.focus()}>
                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" size={16} />
                <div className="w-full h-12 pl-11 pr-4 flex items-center bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 rounded-xl text-base font-black tracking-[0.1em] text-zinc-900 dark:text-zinc-100 shadow-inner">
                  {phone}
                </div>
              </div>
            </div>

            {/* 갤럭시 키패드: 간격 최적화 */}
            <GalaxyKeypad 
              onNumberClick={handleKeypadClick} 
              onDeleteClick={handleBackspace} 
              className="pt-1 gap-2.5"
            />
          </div>

          {/* 등록 버튼: 디자인 가이드 그림자 적용 및 한 화면 노출 보장 */}
          <button 
            onClick={handleSubmit}
            className="w-full h-14 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black font-black text-lg rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] hover:scale-[1.01] active:scale-[0.98] transition-all"
          >
            정보 등록 완료
          </button>
        </motion.div>
      </div>

      {/* 성공 팝업 */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-900/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-white/20 rounded-[2.5rem] p-10 max-w-sm w-full text-center shadow-2xl space-y-6"
            >
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-zinc-900 dark:bg-zinc-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="text-white dark:text-black" size={40} />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100">등록 완료</h3>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-black leading-relaxed uppercase tracking-wider">
                  Data Successfully Synchronized
                </p>
              </div>
              <button 
                onClick={onNext}
                className="w-full h-14 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black font-black rounded-xl hover:opacity-90 transition-opacity"
              >
                다음 단계로
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
