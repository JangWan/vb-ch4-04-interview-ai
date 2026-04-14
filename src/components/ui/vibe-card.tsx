import { forwardRef } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const cardVariants = tv({
  slots: {
    base: "rounded-[10px] border border-zinc-200/50 bg-white transition-all duration-500 overflow-hidden",
    header:
      "px-10 py-7 border-b border-zinc-100/50 flex items-center justify-between",
    content: "p-10",
    footer: "px-10 py-7 border-t border-zinc-100/50 bg-zinc-50/50",
  },
  variants: {
    variant: {
      default: {
        base: "shadow-none",
      },
      elevated: {
        base: "shadow-2xl shadow-zinc-900/5 border-zinc-200/50",
      },
      active: {
        base: "bg-white border-zinc-900 shadow-xl scale-[1.02]",
      },
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface VibeCardProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

const VibeCard = forwardRef<HTMLDivElement, VibeCardProps>(
  ({ className, variant, header, footer, children, ...props }, ref) => {
    const {
      base,
      header: headerStyle,
      content: contentStyle,
      footer: footerStyle,
    } = cardVariants({ variant });

    return (
      <div ref={ref} className={base({ className })} {...props}>
        {header && <div className={headerStyle()}>{header}</div>}
        <div className={contentStyle()}>{children}</div>
        {footer && <div className={footerStyle()}>{footer}</div>}
      </div>
    );
  },
);

VibeCard.displayName = "VibeCard";

export { VibeCard };
