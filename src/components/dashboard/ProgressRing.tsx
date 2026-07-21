interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  valueLabel?: string;
}

export function ProgressRing({
  percentage,
  size = 100,
  strokeWidth = 6,
  valueLabel,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none"
          stroke="var(--muted)"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="fill-none transition-all duration-1000 ease-out"
          stroke="var(--primary)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-lg font-semibold text-[var(--foreground)]">
          {percentage}%
        </span>
        {valueLabel && (
          <span className="text-[10px] text-[var(--muted-foreground)]">{valueLabel}</span>
        )}
      </div>
    </div>
  );
}

