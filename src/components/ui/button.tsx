import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
          {
            "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_16px_35px_-16px_rgba(37,99,235,0.85)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-16px_rgba(37,99,235,0.95)]":
              variant === "default",
            "bg-[var(--danger)] text-[var(--danger-foreground)] shadow-[0_16px_35px_-16px_rgba(239,68,68,0.82)] hover:-translate-y-0.5":
              variant === "destructive",
            "border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[var(--foreground)] shadow-sm":
              variant === "outline",
            "bg-[var(--muted)] text-[var(--foreground)] hover:opacity-80 shadow-sm":
              variant === "secondary",
            "hover:bg-[var(--muted)] text-[var(--muted-foreground)]": variant === "ghost",
            "text-[var(--primary)] underline-offset-4 hover:underline": variant === "link",
          },
          {
            "h-9 px-4 py-2": size === "default",
            "h-8 rounded-xl px-3 text-xs": size === "sm",
            "h-11 rounded-2xl px-8": size === "lg",
            "h-9 w-9": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };

