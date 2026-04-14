"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GalaxyKeypad } from "./galaxy-keypad";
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

  const handleKeypadClick = useCallback((num: string) => {
    const currentDigits = phone.replace(/\D/g, "");
    if (currentDigits.length >= 11) return;
    setPhone(formatPhoneNumber(currentDigits + num));
  }, [phone]);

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
      {/* 1. 상단 영역 (Header) */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-zinc-200/60 px-8 py-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-zinc-300" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">오프라인</span>
          </div>
          <h1 className="text-xl font-black tracking-tighter mt-0.5 text-zinc-900 uppercase leading-none">
            AI 면접 <span className="text-zinc-400 opacity-40 italic font-medium">전문가</span>
          </h1>
        </div>

        {/* 상단 중앙 내비게이션 */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-zinc-100 rounded-full transition-all group"
          >
            <ArrowLeft size={16} className="text-zinc-400 group-hover:text-zinc-900" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-0.5 opacity-60">단계 01</span>
            <span className="text-xs font-black text-zinc-900 uppercase tracking-[0.2em]">지원자 등록</span>
          </div>
        </div>

        <div className="w-[120px]" /> {/* 우측 밸런스 유지용 여백 */}
      </header>

      {/* 2. 중앙 영역 (Main Content) */}
      <main className="flex-1 w-full mx-auto px-6 py-12 flex flex-col items-center justify-center min-h-0 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[400px] space-y-10"
        >
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black tracking-tighter text-zinc-900 uppercase">지원자 정보</h2>
            <p className="text-[10px] text-zinc-400 font-black uppercase tracking-[0.3em]">본인 확인 시스템</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">성함</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="성함을 입력하세요"
                    className="w-full h-16 pl-14 pr-6 bg-white border-2 border-zinc-100 rounded-2xl text-base font-bold focus:border-zinc-900 transition-all outline-none text-zinc-900 shadow-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">휴대폰 번호</label>
                <div className="relative group">
                  <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" size={18} />
                  <div 
                    tabIndex={0}
                    className="w-full h-16 pl-14 pr-6 flex items-center bg-white border-2 border-zinc-100 focus:border-zinc-900 rounded-2xl text-base font-bold text-zinc-900 shadow-sm overflow-hidden whitespace-nowrap tracking-[0.1em] transition-all outline-none cursor-text"
                  >
                    {phone}
                  </div>
                </div>
              </div>
            </div>

            <GalaxyKeypad 
              onNumberClick={handleKeypadClick} 
              onDeleteClick={handleBackspace} 
              className="pt-2 gap-3"
            />
          </div>

          <button 
            onClick={handleSubmit}
            className="w-full h-16 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 font-bold text-xl rounded-2xl shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all tracking-tight"
          >
            등록 완료
          </button>
        </motion.div>
      </main>

      {/* 3. 하단 영역 (Footer) */}
      <footer className="py-6 border-t border-zinc-100 bg-white/50 shrink-0">
        <p className="text-[10px] font-black text-zinc-400 text-center tracking-[0.3em] uppercase opacity-40">
          보안 데이터 전송 프로토콜 • 2026
        </p>
      </footer>

      {/* 성공 팝업 고도화 */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-12 max-w-sm w-full text-center shadow-[0_40px_100px_rgba(0,0,0,0.3)] space-y-8 border border-zinc-200/50"
            >
              <div className="flex justify-center">
                <div className="w-24 h-24 bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-2xl">
                  <CheckCircle2 size={48} />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black tracking-tighter text-zinc-900 uppercase">확인 완료</h3>
                <p className="text-[10px] text-zinc-400 font-black leading-relaxed uppercase tracking-[0.2em]">
                  정보가 성공적으로 확인되었습니다.
                </p>
              </div>
              <button 
                onClick={() => onNext(name)}
                className="w-full h-16 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 font-bold rounded-2xl transition-all text-lg tracking-tight"
              >
                준비 단계로 이동
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
