import React from "react";
import { Leaf, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveEstimateBarProps {
  estimateKg: number | null;
  /** India average for comparison reference */
  indiaAverageKg?: number;
}

const INDIA_AVERAGE_KG = 1800;

export const LiveEstimateBar: React.FC<LiveEstimateBarProps> = ({
  estimateKg,
  indiaAverageKg = INDIA_AVERAGE_KG,
}) => {
  if (estimateKg === null) return null;

  const tonne = estimateKg / 1000;
  const ratio = estimateKg / indiaAverageKg;
  const isBelow = estimateKg < indiaAverageKg;
  const diff = Math.abs(estimateKg - indiaAverageKg);
  const diffT = (diff / 1000).toFixed(1);

  // Clamp bar fill between 0 and 100%
  const fillPercent = Math.min(100, Math.round((estimateKg / (indiaAverageKg * 2)) * 100));

  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3.5 flex flex-col gap-2.5 transition-all duration-500",
        isBelow
          ? "border-emerald-400/40 bg-emerald-500/5 dark:bg-emerald-900/20"
          : "border-amber-400/40 bg-amber-500/5 dark:bg-amber-900/20"
      )}
      aria-live="polite"
      aria-label={`Live estimate: ${tonne.toFixed(2)} tonnes CO2 per year`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Leaf className={cn("h-4 w-4", isBelow ? "text-emerald-500" : "text-amber-500")} />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Your estimate so far
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className={cn(
            "text-2xl font-bold font-heading tabular-nums",
            isBelow ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
          )}>
            {tonne.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground">t CO₂/yr</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "absolute left-0 top-0 h-full rounded-full transition-all duration-700 ease-out",
            isBelow
              ? "bg-gradient-to-r from-emerald-400 to-green-500"
              : "bg-gradient-to-r from-amber-400 to-orange-500"
          )}
          style={{ width: `${fillPercent}%` }}
          role="none"
        />
        {/* India average marker */}
        <div
          className="absolute top-0 h-full w-0.5 bg-foreground/30"
          style={{ left: "50%" }}
          aria-hidden="true"
        />
      </div>

      {/* Comparison text */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {isBelow ? (
          <>
            <TrendingDown className="h-3 w-3 text-emerald-500" />
            <span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{diffT} t</span>
              {" "}below India average ({(indiaAverageKg / 1000).toFixed(1)} t/yr) ✨
            </span>
          </>
        ) : (
          <span>
            <span className="font-semibold text-amber-600 dark:text-amber-400">{diffT} t</span>
            {" "}above India average — that's {ratio.toFixed(1)}× the average
          </span>
        )}
      </div>
    </div>
  );
};
