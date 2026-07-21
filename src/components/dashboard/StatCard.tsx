import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  accent?: string;
}

export function StatCard({ title, value, icon: Icon, subtitle, accent }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-4 py-3.5",
        "transition-all duration-200 hover:shadow-[var(--shadow-md)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-[var(--muted-foreground)] tracking-wide uppercase">
            {title}
          </p>
          <p className="text-xl font-semibold text-[var(--foreground)] tracking-tight mt-0.5">
            {value}
          </p>
          {subtitle && (
            <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)]",
            accent === "success" ? "text-[var(--success)] bg-[var(--success-muted)]" : "",
            accent === "info" ? "text-[var(--info)] bg-[var(--info-muted)]" : "",
            accent === "warning" ? "text-[var(--warning)] bg-[var(--warning-muted)]" : "",
            accent === "danger" ? "text-[var(--danger)] bg-[var(--danger-muted)]" : "",
            !accent ? "text-[var(--primary)] bg-[var(--primary-muted)]" : ""
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

