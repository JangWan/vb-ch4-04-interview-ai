import { forwardRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const textareaVariants = tv({
  base: [
    "w-full min-h-[120px] p-6 bg-white border-2 border-zinc-100 rounded-[10px] text-base font-bold",
    "text-zinc-900 placeholder:text-zinc-300 outline-none transition-all shadow-inner resize-none",
    "focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5",
    "disabled:opacity-50 disabled:bg-zinc-50",
  ],
});

export interface TextareaProps
  extends
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {}

const VibeTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={textareaVariants({ className })}
        {...props}
      />
    );
  },
);

VibeTextarea.displayName = "VibeTextarea";

export { VibeTextarea };
