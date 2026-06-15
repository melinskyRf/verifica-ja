import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/fraud-utils";

interface ScoreGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  className?: string;
}

export function ScoreGauge({ score, riskLevel, className }: ScoreGaugeProps) {
  const clamped = Math.min(Math.max(score, 0), 100);
  const color =
    riskLevel === "safe" ? "var(--safe)" : riskLevel === "warning" ? "var(--warning)" : "var(--danger)";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tabular-nums" style={{ color }}>
          {score}
        </span>
        <span className="text-sm text-muted-foreground">/ 100</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
