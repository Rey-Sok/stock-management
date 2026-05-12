import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const variants = cva(
  "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--accent)] text-white shadow-md shadow-[color:var(--accent)]/25 hover:bg-[var(--accent-hover)] hover:shadow-lg hover:shadow-[color:var(--accent)]/20 dark:text-zinc-950 dark:shadow-none",
        outline:
          "border border-zinc-200/90 bg-[var(--card)]/90 text-[var(--card-foreground)] backdrop-blur-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900",
        ghost: "text-[var(--foreground)] hover:bg-zinc-100/90 dark:hover:bg-zinc-800/80",
        destructive: "bg-red-600 text-white shadow-sm hover:bg-red-700",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 text-xs",
        lg: "h-11 px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof variants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(variants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";
