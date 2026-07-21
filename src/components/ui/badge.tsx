import * as React from "react";
import { cn } from "@/lib/utils";
import { Difficulty, Status } from "@/types/course";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info";
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
          {
            "bg-[var(--primary-muted)] text-[var(--primary)]": variant === "default",
            "bg-[var(--muted)] text-[var(--muted-foreground)]": variant === "secondary",
            "bg-[var(--danger-muted)] text-[var(--danger)]": variant === "destructive",
            "border border-[var(--border)] text-[var(--muted-foreground)]": variant === "outline",
            "bg-[var(--success-muted)] text-[var(--success)]": variant === "success",
            "bg-[var(--warning-muted)] text-[var(--warning)]": variant === "warning",
            "bg-[var(--info-muted)] text-[var(--info)]": variant === "info",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const colors: Record<Difficulty, string> = {
    Easy: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    Normal: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    Medium: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    Hard: "bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400",
    "Very Hard": "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-tight",
        colors[difficulty]
      )}
    >
      {difficulty}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  const colors: Record<string, string> = {
    Completed: "bg-[var(--success-muted)] text-[var(--success)]",
    Registered: "bg-[var(--info-muted)] text-[var(--info)]",
    "Not Started": "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
    Dropped: "bg-[var(--danger-muted)] text-[var(--danger)]",
    Withdrawn: "bg-[var(--warning-muted)] text-[var(--warning)]",
    Failed: "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400",
  };

  const icons: Record<string, string> = {
    Completed: "✓",
    Registered: "●",
    "Not Started": "○",
    Dropped: "✕",
    Withdrawn: "△",
    Failed: "✗",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-tight",
        colors[status]
      )}
    >
      <span className="text-[10px]">{icons[status]}</span>
      {status}
    </span>
  );
}

export { Badge };

