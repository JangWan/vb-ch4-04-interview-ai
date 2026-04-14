import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import { tv } from "tailwind-variants";

const dialogVariants = tv({
  slots: {
    overlay: "fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/40 backdrop-blur-md",
    content: "bg-white rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-2xl overflow-hidden border border-zinc-200/50 flex flex-col",
    header: "px-10 py-8 border-b border-zinc-100 flex justify-between items-center bg-white",
    title: "font-black text-xl text-zinc-900 uppercase tracking-tighter",
    closeButton: "hover:bg-zinc-100 p-3 rounded-full transition-colors",
    body: "p-10 flex-1 overflow-y-auto",
    footer: "px-10 py-8 bg-zinc-50/50 border-t border-zinc-100 flex justify-end gap-4",
  }
});

interface VibeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * 프로젝트 표준 모달/다이얼로그 컴포넌트
 */
export function VibeDialog({ isOpen, onClose, title, children, footer, className }: VibeDialogProps) {
  const { overlay, content, header, title: titleStyle, closeButton, body, footer: footerStyle } = dialogVariants();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className={overlay()}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={content({ className })}
          >
            <div className={header()}>
              <h3 className={titleStyle()}>
                {title}
              </h3>
              <button onClick={onClose} className={closeButton()}>
                <X size={20} />
              </button>
            </div>
            <div className={body()}>
              {children}
            </div>
            {footer && (
              <div className={footerStyle()}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
