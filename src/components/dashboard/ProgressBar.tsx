interface ProgressBarProps {
  completed: number;
  total: number;
}

export function ProgressBar({ completed, total }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary)] transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
        <span>{completed} / {total} credit hours</span>
        <span className="font-medium text-[var(--foreground)]">{percentage}% complete</span>
      </div>
    </div>
  );
}

