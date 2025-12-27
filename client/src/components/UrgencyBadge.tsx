import { cn } from "@/lib/utils";

type UrgencyLevel = "low" | "medium" | "high" | "critical" | null | undefined;

interface UrgencyBadgeProps {
  level: UrgencyLevel;
  className?: string;
}

export function UrgencyBadge({ level, className }: UrgencyBadgeProps) {
  if (!level) return <span className="text-muted-foreground italic">Pending Analysis</span>;

  const styles = {
    low: "bg-emerald-100 text-emerald-800 border-emerald-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    critical: "bg-rose-100 text-rose-800 border-rose-200 animate-pulse",
  };

  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wider",
        styles[level],
        className
      )}
    >
      {level}
    </span>
  );
}
