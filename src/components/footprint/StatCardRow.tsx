import React, { useEffect, useState } from "react";
import { FootprintResult, Equivalents, Category } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Trees,
  Car,
  Zap,
  Salad,
  Plane,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardRowProps {
  result: FootprintResult;
  equivalents: Equivalents;
}

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ className?: string }>> = {
  transport: Car,
  electricity: Zap,
  diet: Salad,
  travel: Plane,
};

const CATEGORY_NAMES: Record<Category, string> = {
  transport: "Transport",
  electricity: "Home Energy",
  diet: "Diet",
  travel: "Travel",
};

export const StatCardRow: React.FC<StatCardRowProps> = ({ result, equivalents }) => {
  const targetTonnes = result.totalKgPerYear / 1000;
  const [animatedTonnes, setAnimatedTonnes] = useState(0);

  // Smooth count-up animation for the headline number
  useEffect(() => {
    let startTimestamp: number | null = null;
    const durationMs = 1200;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / durationMs, 1);
      // Easing function (easeOutQuad)
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      setAnimatedTonnes(targetTonnes * easedProgress);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setAnimatedTonnes(targetTonnes);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [targetTonnes]);

  // Determine top-emitting category
  const categories: Category[] = ["transport", "electricity", "diet", "travel"];
  let topCategory: Category = "transport";
  let topAmount = -1;

  for (const cat of categories) {
    if (result.byCategory[cat] > topAmount) {
      topAmount = result.byCategory[cat];
      topCategory = cat;
    }
  }

  const TopCatIcon = CATEGORY_ICONS[topCategory];
  const topPercentage = result.categoryPercentages[topCategory];

  // Benchmark status styling
  const comparison = result.comparison;
  const isBelowIndiaAvg = comparison.userTotalKg <= comparison.indiaAverageKg;
  const isBelowParis = comparison.userTotalKg <= comparison.parisTargetKg;

  return (
    <div className="space-y-6">
      {/* Animated Headline Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-b from-card/90 to-card/60 p-6 sm:p-8 backdrop-blur-md text-center shadow-lg">
        {/* Glow accent in background */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-emerald-500/15 dark:bg-emerald-500/20 blur-3xl pointer-events-none rounded-full"
          aria-hidden="true"
        />

        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-2">
            {isBelowParis ? (
              <Badge variant="glow" className="text-xs px-3 py-1 font-semibold">
                <Sparkles className="h-3 w-3 mr-1" />
                Paris 1.5°C Compatible!
              </Badge>
            ) : isBelowIndiaAvg ? (
              <Badge variant="eco" className="text-xs px-3 py-1 font-semibold">
                Below National Average ✨
              </Badge>
            ) : (
              <Badge variant="warning" className="text-xs px-3 py-1 font-semibold">
                {comparison.ratioToIndiaAverage}× Indian Average
              </Badge>
            )}
          </div>

          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Your Annual Carbon Footprint
          </p>

          <div className="flex items-baseline justify-center gap-2">
            <span
              className="text-5xl sm:text-7xl font-extrabold font-heading tracking-tight bg-gradient-to-r from-emerald-600 via-teal-500 to-lime-500 dark:from-emerald-400 dark:via-teal-300 dark:to-lime-400 bg-clip-text text-transparent tabular-nums"
              aria-label={`${targetTonnes.toFixed(2)} tonnes CO2 equivalent per year`}
            >
              {animatedTonnes.toFixed(2)}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-muted-foreground">
              t CO₂e / yr
            </span>
          </div>

          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            That's approximately{" "}
            <span className="font-semibold text-foreground">
              {new Intl.NumberFormat("en-IN").format(result.totalKgPerYear)} kg
            </span>{" "}
            of greenhouse gas emissions released each year across your lifestyle.
          </p>
        </div>
      </div>

      {/* 4 StatCards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Monthly Average */}
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm hover:border-emerald-500/30 transition-all">
          <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-3">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">Monthly</span>
              <Calendar className="h-4 w-4 text-emerald-500" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-heading text-foreground tabular-nums">
                {result.perMonth.toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">kg CO₂e per month</p>
            </div>
          </CardContent>
        </Card>

        {/* Daily Average */}
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm hover:border-emerald-500/30 transition-all">
          <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-3">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">Daily</span>
              <Clock className="h-4 w-4 text-teal-500" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-heading text-foreground tabular-nums">
                {result.perDay.toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">kg CO₂e per day</p>
            </div>
          </CardContent>
        </Card>

        {/* Top Emitting Category */}
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm hover:border-emerald-500/30 transition-all">
          <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-3">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">Top Source</span>
              <TopCatIcon className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold font-heading text-foreground truncate">
                {CATEGORY_NAMES[topCategory]}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {topPercentage}% of total
                </span>
                <span className="text-[11px] text-muted-foreground">
                  ({result.byCategory[topCategory].toLocaleString("en-IN")} kg)
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trees Equivalent */}
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm hover:border-emerald-500/30 transition-all">
          <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-3">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">Trees Needed</span>
              <Trees className="h-4 w-4 text-lime-500" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-heading text-foreground tabular-nums">
                {equivalents.treesPerYear.toLocaleString("en-IN")}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                mature trees to offset (21 kg/tree)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
