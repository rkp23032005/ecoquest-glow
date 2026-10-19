import React from "react";
import { Link } from "react-router-dom";
import { BenchmarkComparison } from "@/types";
import { BENCHMARKS } from "@/data/benchmarks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart2, ExternalLink, Info, CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComparisonBarProps {
  comparison: BenchmarkComparison;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({ comparison }) => {
  const { userTotalKg, indiaAverageKg, globalAverageKg, parisTargetKg } = comparison;

  // Find max value to calibrate 100% width of progress bars
  const maxValue = Math.max(userTotalKg, globalAverageKg, 5000);

  const getWidthPercent = (value: number) => {
    return Math.min(100, Math.round((value / maxValue) * 100));
  };

  const isBelowParis = userTotalKg <= parisTargetKg;
  const isBelowIndia = userTotalKg <= indiaAverageKg;

  const userPercent = getWidthPercent(userTotalKg);
  const parisPercent = getWidthPercent(parisTargetKg);
  const indiaPercent = getWidthPercent(indiaAverageKg);
  const globalPercent = getWidthPercent(globalAverageKg);

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-md">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="text-xl font-heading font-bold flex items-center gap-2 text-foreground">
              <BarChart2 className="h-5 w-5 text-teal-500" />
              How You Compare
            </CardTitle>
            <CardDescription>
              Comparing your annual carbon footprint with national, global, and climate targets.
            </CardDescription>
          </div>

          <Link
            to="/methodology"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
          >
            <span>Methodology & Sources</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-2">
        {/* Comparison Insight Callout */}
        <div
          className={cn(
            "flex items-start gap-3 p-4 rounded-2xl border text-sm",
            isBelowParis
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : isBelowIndia
              ? "border-leaf/30 bg-leaf/10 text-emerald-800 dark:text-emerald-200"
              : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
          )}
        >
          {isBelowParis ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <p className="font-semibold">
              {isBelowParis
                ? "Excellent! You are within the Paris Agreement 1.5°C Target."
                : isBelowIndia
                ? "Great! You are below the Indian national average."
                : `Your emissions are ${comparison.ratioToIndiaAverage}× the Indian national average.`}
            </p>
            <p className="text-xs opacity-90 leading-relaxed">
              {isBelowParis
                ? "Your lifestyle currently emits under 2.0 tonnes/year, matching what every human must achieve by 2030."
                : `To reach the 2030 Paris Climate Target (2,000 kg), your emissions would need to reduce by ${Math.max(0, comparison.deltaToParisTargetKg).toLocaleString("en-IN")} kg CO₂e.`}
            </p>
          </div>
        </div>

        {/* Comparison Bars */}
        <div className="space-y-4">
          {/* 1. User */}
          <div className="space-y-1.5 p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 shadow-[0_0_15px_rgba(163,230,53,0.1)]">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">You (Annual Footprint)</span>
                <Badge variant="glow" className="text-[10px] px-2 py-0">Your Result</Badge>
              </div>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {(userTotalKg / 1000).toFixed(2)} t ({userTotalKg.toLocaleString("en-IN")} kg)
              </span>
            </div>
            <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-lime-400 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${userPercent}%` }}
                role="progressbar"
                aria-valuenow={userTotalKg}
                aria-valuemin={0}
                aria-valuemax={maxValue}
                aria-label={`Your emissions: ${userTotalKg} kg`}
              />
            </div>
          </div>

          {/* 2. Paris Target */}
          <div className="space-y-1.5 p-3 rounded-xl border border-border/50 bg-card/30">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">
                  Paris 1.5°C Target (2030)
                </span>
                <Badge variant="outline" className="text-[10px] px-2 py-0 border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                  Global Goal
                </Badge>
              </div>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {(parisTargetKg / 1000).toFixed(1)} t ({parisTargetKg.toLocaleString("en-IN")} kg)
              </span>
            </div>
            <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500/80 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${parisPercent}%` }}
                role="none"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
              <span>UNEP Emissions Gap Report & IPCC AR6</span>
              <Link to="/methodology" className="hover:underline flex items-center gap-1">
                Source <Info className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* 3. India Average */}
          <div className="space-y-1.5 p-3 rounded-xl border border-border/50 bg-card/30">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">
                  India National Per-Capita Average
                </span>
                <Badge variant="outline" className="text-[10px] px-2 py-0">
                  Benchmark
                </Badge>
              </div>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {(indiaAverageKg / 1000).toFixed(1)} t ({indiaAverageKg.toLocaleString("en-IN")} kg)
              </span>
            </div>
            <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500/80 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${indiaPercent}%` }}
                role="none"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
              <span>{BENCHMARKS.indiaAverage.source} ({BENCHMARKS.indiaAverage.year})</span>
              <Link to="/methodology" className="hover:underline flex items-center gap-1">
                Source <Info className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* 4. Global Average */}
          <div className="space-y-1.5 p-3 rounded-xl border border-border/50 bg-card/30">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">
                  Global Per-Capita Average
                </span>
                <Badge variant="outline" className="text-[10px] px-2 py-0">
                  Global Mean
                </Badge>
              </div>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {(globalAverageKg / 1000).toFixed(1)} t ({globalAverageKg.toLocaleString("en-IN")} kg)
              </span>
            </div>
            <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500/80 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${globalPercent}%` }}
                role="none"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
              <span>{BENCHMARKS.globalAverage.source} ({BENCHMARKS.globalAverage.year})</span>
              <Link to="/methodology" className="hover:underline flex items-center gap-1">
                Source <Info className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
