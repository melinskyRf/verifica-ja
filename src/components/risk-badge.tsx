import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/fraud-utils";
import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const config = {
  safe: { label: "SEGURO", Icon: ShieldCheck, bg: "bg-safe text-safe-foreground" },
  warning: { label: "ATENÇÃO", Icon: ShieldAlert, bg: "bg-warning text-warning-foreground" },
  danger: { label: "ALTO RISCO", Icon: ShieldX, bg: "bg-danger text-danger-foreground" },
} as const;

const sizes = {
  sm: "px-2.5 py-1 text-xs gap-1.5",
  md: "px-3.5 py-1.5 text-sm gap-2",
  lg: "px-5 py-2.5 text-base gap-2.5",
} as const;

const iconSizes = { sm: 14, md: 16, lg: 20 };

export function RiskBadge({ level, size = "md", className }: RiskBadgeProps) {
  const { label, Icon, bg } = config[level];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold tracking-wide uppercase",
        bg,
        sizes[size],
        className,
      )}
    >
      <Icon size={iconSizes[size]} />
      {label}
    </span>
  );
}
