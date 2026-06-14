import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/fraud-utils";

interface ScoreGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  size?: number;
  className?: string;
}

export function ScoreGauge({ score, riskLevel, size = 220, className }: ScoreGaugeProps) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  // 270° arc; full arc length = 0.75 * c
  const arcLen = c * 0.75;
  const filled = (Math.min(Math.max(score, 0), 100) / 100) * arcLen;
  const colorToken =
    riskLevel === "safe" ? "var(--safe)" : riskLevel === "warning" ? "var(--warning)" : "var(--danger)";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-[135deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLen} ${c}`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colorToken}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          style={{ transition: "stroke-dasharray 800ms cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold tabular-nums tracking-tight" style={{ color: colorToken }}>
          {score}
        </span>
        <span className="text-xs uppercase tracking-widest text-muted-foreground mt-1">/ 100</span>
      </div>
    </div>
  );
}
