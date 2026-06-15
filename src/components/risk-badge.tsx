import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/fraud-utils";
import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const config = {
  safe: { label: "Seguro", Icon: ShieldCheck, color: "text-safe" },
  warning: { label: "Atenção", Icon: ShieldAlert, color: "text-warning" },
  danger: { label: "Alto risco", Icon: ShieldX, color: "text-danger" },
} as const;

const sizes = {
  sm: "text-xs gap-1.5",
  md: "text-sm gap-2",
  lg: "text-base gap-2",
} as const;

const iconSizes = { sm: 14, md: 16, lg: 18 };

export function RiskBadge({ level, size = "md", className }: RiskBadgeProps) {
  const { label, Icon, color } = config[level];
  return (
    <span className={cn("inline-flex items-center font-medium", color, sizes[size], className)}>
      <Icon size={iconSizes[size]} />
      {label}
    </span>
  );
}
