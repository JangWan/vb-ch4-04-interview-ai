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
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-zinc-300 dark:bg-zinc-800 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm flex flex-col gap-3">
        <div className="flex items-center justify-between px-2">
          <button onClick={onBack} className="p-2 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 rounded-full transition-colors group">
            <ArrowLeft className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" size={18} />
          </button>
          <h2 className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-400">Identity Verification</h2>
          <div className="w-10" />
        </div>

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
            <div className="flex flex-col gap-3">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">Legal Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" size={16} />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="성함"
                    className="w-full h-11 pl-11 pr-4 bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 rounded-xl text-sm font-bold focus:ring-2 focus:ring-zinc-900/5 transition-all outline-none text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 pl-1">Phone</label>
                <div className="relative group">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" size={16} />
                  <div className="w-full h-11 pl-11 pr-4 flex items-center bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 rounded-xl text-sm font-black tracking-[0.05em] text-zinc-900 dark:text-zinc-100 shadow-inner overflow-hidden whitespace-nowrap">
                    {phone}
                  </div>
                </div>
              </div>
            </div>

            <GalaxyKeypad 
              onNumberClick={handleKeypadClick} 
              onDeleteClick={handleBackspace} 
              className="pt-1 gap-2"
            />
          </div>

          <button 
            onClick={handleSubmit}
            className="w-full h-14 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black font-black text-lg rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] hover:scale-[1.01] active:scale-[0.98] transition-all"
          >
            정보 등록 완료
          </button>
        </motion.div>
      </div>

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
                onClick={() => onNext(name)}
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
