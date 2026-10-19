import React from "react";
import { FootprintResult, Scenario, UserHabits, Category } from "@/types";
import { FinancialEstimate } from "@/lib/financialEstimates";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingDown,
  Sparkles,
  BookmarkPlus,
  Compass,
  Layers,
  IndianRupee,
  Info,
  Car,
  Zap,
  Salad,
  Plane,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SimulatorComparisonProps {
  baselineFootprint: FootprintResult;
  simulatedScenario: Scenario;
  financialEstimates: FinancialEstimate[];
  savedCount: number;
  onSaveScenario: () => void;
  onOpenCompare: () => void;
  onTurnIntoQuests: () => void;
}

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ className?: string }>> = {
  transport: Car,
  electricity: Zap,
  diet: Salad,
  travel: Plane,
};

const CATEGORY_COLORS: Record<Category, string> = {
  transport: "#10b981",
  electricity: "#f59e0b",
  diet: "#84cc16",
  travel: "#0ea5e9",
};

export const SimulatorComparison: React.FC<SimulatorComparisonProps> = ({
  baselineFootprint,
  simulatedScenario,
  financialEstimates,
  savedCount,
  onSaveScenario,
  onOpenCompare,
  onTurnIntoQuests,
}) => {
  const { deltaKg, deltaPercent, resultingFootprint } = simulatedScenario;
  const isSaving = deltaKg > 0;

  const baselineTonnes = baselineFootprint.totalKgPerYear / 1000;
  const simulatedTonnes = resultingFootprint.totalKgPerYear / 1000;

  const categories: Category[] = ["transport", "electricity", "diet", "travel"];

  return (
    <div className="space-y-6">
      {/* 1. HERO BEFORE VS AFTER CARD */}
      <div className="rounded-3xl border border-border/60 bg-gradient-to-b from-card/90 to-card/60 p-6 sm:p-7 backdrop-blur-md shadow-lg space-y-6 relative overflow-hidden">
        {/* Glow backdrop */}
        <div
          className={cn(
            "absolute -top-16 -right-16 w-64 h-64 blur-3xl pointer-events-none rounded-full transition-colors duration-500",
            isSaving
              ? "bg-emerald-500/20"
              : "bg-muted/20"
          )}
          aria-hidden="true"
        />

        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-4 w-4" />
            Live What-If Simulation
          </div>
          {isSaving && (
            <Badge variant="glow" className="text-xs px-2.5 py-0.5">
              -{deltaPercent}% Reduction
            </Badge>
          )}
        </div>

        {/* Big Before vs After Metrics */}
        <div className="grid grid-cols-2 gap-4 items-center">
          {/* Baseline */}
          <div className="space-y-1 p-3.5 rounded-2xl border border-border/50 bg-card/40">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide block">
              Baseline Footprint
            </span>
            <div className="flex items-baseline gap-1 text-2xl sm:text-3xl font-extrabold font-heading text-muted-foreground">
              <span>{baselineTonnes.toFixed(2)}</span>
              <span className="text-xs font-semibold">t/yr</span>
            </div>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {baselineFootprint.totalKgPerYear.toLocaleString("en-IN")} kg CO₂e
            </p>
          </div>

          {/* Simulated Result */}
          <div
            className={cn(
              "space-y-1 p-3.5 rounded-2xl border transition-all duration-300",
              isSaving
                ? "border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_20px_rgba(163,230,53,0.15)]"
                : "border-border/50 bg-card/40"
            )}
          >
            <span className="text-[11px] font-semibold text-foreground uppercase tracking-wide block">
              Simulated Footprint
            </span>
            <div className="flex items-baseline gap-1 text-2xl sm:text-3xl font-extrabold font-heading text-emerald-600 dark:text-emerald-400">
              <span className="tabular-nums">{simulatedTonnes.toFixed(2)}</span>
              <span className="text-xs font-semibold">t/yr</span>
            </div>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {resultingFootprint.totalKgPerYear.toLocaleString("en-IN")} kg CO₂e
            </p>
          </div>
        </div>

        {/* CO2 Savings Callout Banner */}
        <div
          className={cn(
            "rounded-2xl p-4 flex items-center justify-between border transition-all duration-300",
            isSaving
              ? "border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 to-lime-500/15"
              : "border-border/40 bg-muted/20"
          )}
        >
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Annual CO₂ Prevented
            </span>
            <div className="flex items-center gap-2">
              <TrendingDown className={cn("h-5 w-5", isSaving ? "text-emerald-500" : "text-muted-foreground")} />
              <span className="text-2xl font-black font-heading text-foreground tabular-nums">
                {isSaving ? Math.round(deltaKg).toLocaleString("en-IN") : "0"}{" "}
                <span className="text-sm font-semibold text-muted-foreground">kg CO₂e / yr</span>
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Drop
            </span>
            <span className={cn(
              "text-xl font-bold font-heading tabular-nums",
              isSaving ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
            )}>
              {isSaving ? `-${deltaPercent}%` : "0%"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. CATEGORICAL BREAKDOWN COMPARISON */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading font-bold flex items-center gap-2 text-foreground">
            <Layers className="h-4 w-4 text-emerald-500" />
            Category Impact Comparison
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            const beforeVal = baselineFootprint.byCategory[cat];
            const afterVal = resultingFootprint.byCategory[cat];
            const catDelta = beforeVal - afterVal;
            const maxCat = Math.max(beforeVal, afterVal, 1);

            return (
              <div key={cat} className="space-y-1.5 p-3 rounded-xl border border-border/40 bg-card/30">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-foreground capitalize">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{cat}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground line-through tabular-nums text-[11px]">
                      {beforeVal.toLocaleString("en-IN")} kg
                    </span>
                    <span className="font-mono font-bold text-foreground tabular-nums">
                      {afterVal.toLocaleString("en-IN")} kg
                    </span>
                    {catDelta > 0 && (
                      <Badge variant="eco" className="text-[10px] py-0 px-1 font-mono">
                        -{catDelta.toLocaleString("en-IN")} kg
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Progress bars: Before vs After */}
                <div className="space-y-1">
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden flex">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.round((afterVal / maxCat) * 100))}%`,
                        backgroundColor: CATEGORY_COLORS[cat],
                      }}
                      role="none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 3. REALISTIC FINANCIAL ESTIMATES (if any lever modified) */}
      {financialEstimates.length > 0 && (
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading font-bold flex items-center gap-2 text-foreground">
              <IndianRupee className="h-4 w-4 text-emerald-500" />
              Estimated Financial Savings & Payback
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            {financialEstimates.map((est) => (
              <div
                key={est.id}
                className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-foreground">{est.title}</h4>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-heading">
                      ~₹{est.annualSavingsInr.toLocaleString("en-IN")}/yr
                    </span>
                    {est.paybackYears !== undefined && (
                      <span className="block text-[10px] text-muted-foreground">
                        {est.paybackYears} yr payback
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {est.description}
                </p>

                <div className="flex items-start gap-1 text-[10px] text-muted-foreground/80 pt-1 border-t border-border/30">
                  <Info className="h-3 w-3 flex-shrink-0 mt-0.5" />
                  <span>{est.assumptions}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 4. ACTIONS: SAVE SCENARIO, COMPARE, TURN INTO QUESTS */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Save Scenario Button */}
          <Button
            type="button"
            variant="outline"
            onClick={onSaveScenario}
            disabled={!isSaving}
            className="w-full text-xs font-semibold gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>Save Scenario ({savedCount}/3)</span>
          </Button>

          {/* Compare Saved Scenarios */}
          <Button
            type="button"
            variant="outline"
            onClick={onOpenCompare}
            disabled={savedCount === 0}
            className="w-full text-xs font-semibold gap-1.5"
          >
            <Layers className="h-4 w-4" />
            <span>Compare Saved ({savedCount})</span>
          </Button>
        </div>

        {/* Turn these into quests CTA */}
        <Button
          type="button"
          variant="glow"
          onClick={onTurnIntoQuests}
          disabled={!isSaving}
          className="w-full font-bold text-xs sm:text-sm py-5 gap-2 shadow-md"
        >
          <Compass className="h-4 w-4" />
          <span>Turn These Changes Into Quests 🎯</span>
        </Button>
      </div>
    </div>
  );
};
