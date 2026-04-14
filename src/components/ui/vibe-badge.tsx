import { tv, type VariantProps } from "tailwind-variants";

const badgeVariants = tv({
  base: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border transition-all",
  variants: {
    variant: {
      default: "bg-zinc-100/50 border-zinc-200/50 text-zinc-400",
      live: "bg-emerald-50 border-emerald-200 text-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.1)]",
      warning: "bg-amber-50 border-amber-200 text-amber-600",
      error: "bg-red-50 border-red-200 text-red-600",
      outline: "bg-transparent border-zinc-200 text-zinc-300",
    },
    dot: {
      true: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function VibeBadge({
  className,
  variant,
  dot,
  children,
  ...props
}: BadgeProps) {
  return (
    <div className={badgeVariants({ variant, className })} {...props}>
      {dot && (
        <div
          className={`w-1.5 h-1.5 rounded-full animate-pulse ${
            variant === "live" ? "bg-emerald-500" : "bg-zinc-300"
          }`}
        />
      )}
      {children}
    </div>
  );
}
