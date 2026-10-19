import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // Current value
  max?: number; // Max value, default 100
  label?: string; // Optional label displayed above
  showValue?: boolean; // Whether to display current/max value text
  unit?: string; // e.g. "%", "kg", "kWh"
  glow?: boolean; // Luminous eco glow effect
  variant?: "default" | "eco" | "glow" | "warning" | "destructive";
  size?: "sm" | "md" | "lg";
}

const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      max = 100,
      label,
      showValue = false,
      unit = "%",
      glow = false,
      variant = "default",
      size = "md",
      className,
      ...props
    },
    ref
  ) => {
    const clampedValue = Math.min(Math.max(0, value), max);
    const percentage = max > 0 ? (clampedValue / max) * 100 : 0;

    const sizeClasses = {
      sm: "h-2",
      md: "h-3.5",
      lg: "h-5",
    }[size];

    const variantFillClasses = {
      default: "bg-primary",
      eco: "bg-gradient-to-r from-emerald-600 to-emerald-400",
      glow: "bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.5)]",
      warning: "bg-gradient-to-r from-amber-500 to-yellow-400",
      destructive: "bg-gradient-to-r from-red-600 to-rose-400",
    }[variant];

    return (
      <div className={cn("w-full space-y-1.5", className)} ref={ref} {...props}>
        {(label || showValue) && (
          <div className="flex items-center justify-between text-xs font-medium text-foreground">
            {label && <span>{label}</span>}
            {showValue && (
              <span className="text-muted-foreground font-mono">
                {Math.round(clampedValue)}
                {unit ? ` ${unit}` : ""} {max !== 100 ? `/ ${max} ${unit}` : ""}
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-valuenow={Math.round(clampedValue)}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label || "Progress"}
          className={cn(
            "relative w-full overflow-hidden rounded-full bg-muted/70 border border-border/40",
            sizeClasses
          )}
        >
          <div
            className={cn(
              "h-full transition-all duration-500 ease-out rounded-full",
              variantFillClasses,
              glow && "animate-pulse-subtle"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);
ProgressBar.displayName = "ProgressBar";

export { ProgressBar };
