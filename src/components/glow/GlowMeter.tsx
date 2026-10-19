import React, { useId } from "react";
import { GlowState } from "@/lib/glow";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Flame, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlowMeterProps {
  glowState: GlowState;
  size?: "sm" | "md" | "lg";
  showDetails?: boolean;
  className?: string;
}

export const GlowMeter: React.FC<GlowMeterProps> = ({
  glowState,
  size = "md",
  showDetails = true,
  className,
}) => {
  const filterId = useId();
  const gradId = useId();

  const { score, level, progressToNext, intensity } = glowState;

  // Size dimensions
  const dimensions = {
    sm: { viewBoxSize: 180, radius: 64, strokeWidth: 10, centerIconSize: 24 },
    md: { viewBoxSize: 240, radius: 88, strokeWidth: 14, centerIconSize: 32 },
    lg: { viewBoxSize: 300, radius: 112, strokeWidth: 18, centerIconSize: 40 },
  }[size];

  const circumference = 2 * Math.PI * dimensions.radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center select-none",
        className
      )}
      role="meter"
      aria-label="Glow Level Meter"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${level.name} Level, Glow Score ${score}%`}
    >
      {/* SVG Radial Glow Circle */}
      <div className="relative flex items-center justify-center">
        {/* Ambient Glowing Halo */}
        <div
          className="absolute rounded-full pointer-events-none transition-all duration-700 ease-out animate-pulse motion-reduce:animate-none"
          style={{
            width: `${dimensions.viewBoxSize * 1.05}px`,
            height: `${dimensions.viewBoxSize * 1.05}px`,
            backgroundColor: level.glowColor,
            filter: `blur(${Math.round(20 * intensity)}px)`,
            opacity: Math.min(0.85, 0.3 + intensity * 0.5),
          }}
          aria-hidden="true"
        />

        <svg
          width={dimensions.viewBoxSize}
          height={dimensions.viewBoxSize}
          viewBox={`0 0 ${dimensions.viewBoxSize} ${dimensions.viewBoxSize}`}
          className="relative overflow-visible"
        >
          <defs>
            {/* Glow Filter */}
            <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur
                stdDeviation={Math.round(6 * intensity)}
                result="blur"
              />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Gradient for Progress Arc */}
            <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#84cc16" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Background Track Circle */}
          <circle
            cx={dimensions.viewBoxSize / 2}
            cy={dimensions.viewBoxSize / 2}
            r={dimensions.radius}
            fill="none"
            stroke="currentColor"
            className="text-muted/30"
            strokeWidth={dimensions.strokeWidth}
          />

          {/* Animated Glow Progress Arc */}
          <circle
            cx={dimensions.viewBoxSize / 2}
            cy={dimensions.viewBoxSize / 2}
            r={dimensions.radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={dimensions.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter={`url(#${filterId})`}
            className="transition-all duration-1000 ease-out motion-reduce:transition-none"
            transform={`rotate(-90 ${dimensions.viewBoxSize / 2} ${dimensions.viewBoxSize / 2})`}
          />

          {/* Inner Decorative Pulsing Ring */}
          <circle
            cx={dimensions.viewBoxSize / 2}
            cy={dimensions.viewBoxSize / 2}
            r={dimensions.radius * 0.75}
            fill="none"
            stroke={level.primaryColor}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="opacity-40 animate-[spin_30s_linear_infinite] motion-reduce:animate-none"
          />
        </svg>

        {/* Center Content Inside SVG */}
        <div className="absolute flex flex-col items-center justify-center pointer-events-none space-y-0.5">
          <Flame
            className="text-amber-500 transition-all duration-500 animate-pulse motion-reduce:animate-none"
            style={{
              width: `${dimensions.centerIconSize}px`,
              height: `${dimensions.centerIconSize}px`,
              color: level.primaryColor,
            }}
            aria-hidden="true"
          />
          <span className="text-3xl sm:text-4xl font-extrabold font-heading text-foreground tabular-nums tracking-tight">
            {score}%
          </span>
          <span
            className="text-[11px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${level.primaryColor}20`,
              color: level.primaryColor,
            }}
          >
            {level.name}
          </span>
        </div>
      </div>

      {/* Details Under the Meter */}
      {showDetails && (
        <div className="mt-4 space-y-1.5 max-w-xs mx-auto">
          <div className="flex items-center justify-center gap-1.5">
            <Badge variant={level.badgeVariant} className="text-xs px-2.5 py-0.5 font-semibold">
              <Sparkles className="h-3 w-3 mr-1" />
              {level.name} Tier
            </Badge>
            {level.nextLevelName && (
              <span className="text-xs text-muted-foreground">
                ({progressToNext}% to {level.nextLevelName})
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {level.description}
          </p>
        </div>
      )}
    </div>
  );
};
