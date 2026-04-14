import { forwardRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "tailwind-variants";

const inputVariants = tv({
  slots: {
    base: "relative group w-full",
    input: [
      "w-full h-16 px-6 bg-white border-2 border-zinc-100 rounded-1xl text-base font-bold",
      "text-zinc-900 placeholder:text-zinc-300 outline-none transition-all shadow-sm",
      "focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5",
      "disabled:opacity-50 disabled:bg-zinc-50",
    ],
    iconWrapper:
      "absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 transition-colors",
  },
  variants: {
    hasIcon: {
      true: {
        input: "pl-14",
      },
    },
    error: {
      true: {
        input: "border-red-200 focus:border-red-500 focus:ring-red-500/5",
      },
    },
  },
});

export interface InputProps
  extends
    React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {
  icon?: React.ReactNode;
}

const VibeInput = forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, error, ...props }, ref) => {
    const { base, input, iconWrapper } = inputVariants({
      hasIcon: !!icon,
      error,
    });

    return (
      <div className={base()}>
        {icon && <div className={iconWrapper()}>{icon}</div>}
        <input ref={ref} className={cn(input(), className)} {...props} />
      </div>
    );
  },
);

VibeInput.displayName = "VibeInput";

export { VibeInput };
