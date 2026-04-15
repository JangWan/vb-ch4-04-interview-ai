import { forwardRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { motion, type HTMLMotionProps } from "motion/react";
import { twMerge } from "tailwind-merge";

const buttonVariants = tv({
  base: "inline-flex items-center justify-center rounded-2xl font-black transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none tracking-tighter uppercase",
  variants: {
    variant: {
      primary:
        "bg-zinc-700 text-white hover:bg-zinc-600 shadow-xl shadow-zinc-700/10",
      secondary:
        "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900",
      outline:
        "bg-transparent border-2 border-zinc-200 text-zinc-400 hover:border-zinc-900 hover:text-zinc-900",
      ghost:
        "bg-transparent text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900",
      danger: "bg-red-50 text-red-600 hover:bg-red-100",
    },
    size: {
      sm: "h-10 px-4 text-[10px]",
      md: "h-14 px-7 text-sm",
      lg: "h-18 px-10 text-lg",
      icon: "h-14 w-14",
    },
    fullWidth: {
      true: "w-full",
    },
  },
  defaultVariants: {
    variant: "secondary",
    size: "md",
  },
});

export interface ButtonProps
  extends
    Omit<HTMLMotionProps<"button">, "children">,
    VariantProps<typeof buttonVariants> {
  children?: React.ReactNode;
}

const VibeButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className={twMerge(buttonVariants({ variant, size, fullWidth }), className)}
        {...props}
      />
    );
  },
);

VibeButton.displayName = "VibeButton";

export { VibeButton, buttonVariants };
