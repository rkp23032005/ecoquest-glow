import React from "react";
import { SavedScenario } from "@/types/simulator";
import { FootprintResult, HabitChanges } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Upload, TrendingDown, Layers } from "lucide-react";

interface SavedScenariosModalProps {
  isOpen: boolean;
  onClose: () => void;
  baselineFootprint: FootprintResult;
  savedScenarios: SavedScenario[];
  onLoadScenario: (changes: HabitChanges) => void;
  onDeleteScenario: (id: string) => void;
}

export const SavedScenariosModal: React.FC<SavedScenariosModalProps> = ({
  isOpen,
  onClose,
  baselineFootprint,
  savedScenarios,
  onLoadScenario,
  onDeleteScenario,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
        <DialogHeader className="space-y-1.5 pb-4 border-b border-border/50">
          <DialogTitle className="text-xl font-heading font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-500" />
            Side-by-Side Scenario Comparison
          </DialogTitle>
          <DialogDescription>
            Compare your baseline footprint with up to 3 saved what-if simulations.
          </DialogDescription>
        </DialogHeader>

        {/* Side-by-Side Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4">
          {/* Baseline Column */}
          <div className="rounded-2xl border-2 border-border/80 bg-muted/20 p-4 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <Badge variant="outline" className="text-[10px] uppercase font-bold">
                Baseline
              </Badge>
              <h3 className="font-bold text-sm text-foreground">Current Habits</h3>
              <div className="space-y-0.5">
                <span className="text-2xl font-black font-heading text-foreground">
                  {(baselineFootprint.totalKgPerYear / 1000).toFixed(2)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">t CO₂e/yr</span>
              </div>
            </div>

            {/* Categorical Breakdown */}
            <div className="space-y-2 text-xs border-t border-border/40 pt-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">🚗 Transport</span>
                <span className="font-mono font-semibold">
                  {baselineFootprint.byCategory.transport.toLocaleString("en-IN")} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">⚡ Electricity</span>
                <span className="font-mono font-semibold">
                  {baselineFootprint.byCategory.electricity.toLocaleString("en-IN")} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">🥗 Diet</span>
                <span className="font-mono font-semibold">
                  {baselineFootprint.byCategory.diet.toLocaleString("en-IN")} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">✈️ Travel</span>
                <span className="font-mono font-semibold">
                  {baselineFootprint.byCategory.travel.toLocaleString("en-IN")} kg
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-card text-center text-[11px] text-muted-foreground">
              Reference Baseline
            </div>
          </div>

          {/* Saved Scenarios */}
          {savedScenarios.map((sc, idx) => (
            <div
              key={sc.id}
              className="rounded-2xl border-2 border-emerald-500/40 bg-card/70 p-4 space-y-4 flex flex-col justify-between shadow-md"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="glow" className="text-[10px]">
                    Plan #{idx + 1}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => onDeleteScenario(sc.id)}
                    className="text-muted-foreground hover:text-destructive p-1 rounded-md transition-colors"
                    title="Delete scenario"
                    aria-label={`Delete ${sc.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="font-bold text-sm text-foreground truncate" title={sc.name}>
                  {sc.name}
                </h3>

                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black font-heading text-emerald-600 dark:text-emerald-400">
                      {(sc.resultingTotalKg / 1000).toFixed(2)}
                    </span>
                    <span className="text-xs text-muted-foreground">t/yr</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <TrendingDown className="h-3.5 w-3.5" />
                    <span>-{sc.deltaPercent}% ({Math.round(sc.deltaKg).toLocaleString("en-IN")} kg)</span>
                  </div>
                </div>
              </div>

              {/* Categorical Breakdown */}
              <div className="space-y-2 text-xs border-t border-border/40 pt-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">🚗 Transport</span>
                  <span className="font-mono font-semibold">
                    {sc.resultingFootprint.byCategory.transport.toLocaleString("en-IN")} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">⚡ Electricity</span>
                  <span className="font-mono font-semibold">
                    {sc.resultingFootprint.byCategory.electricity.toLocaleString("en-IN")} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">🥗 Diet</span>
                  <span className="font-mono font-semibold">
                    {sc.resultingFootprint.byCategory.diet.toLocaleString("en-IN")} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">✈️ Travel</span>
                  <span className="font-mono font-semibold">
                    {sc.resultingFootprint.byCategory.travel.toLocaleString("en-IN")} kg
                  </span>
                </div>
              </div>

              {/* Load Action */}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onLoadScenario(sc.habitChanges);
                  onClose();
                }}
                className="w-full text-xs font-semibold gap-1.5 hover:border-emerald-500/50 hover:bg-emerald-500/10"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Load in Simulator</span>
              </Button>
            </div>
          ))}

          {/* Empty slots placeholders */}
          {Array.from({ length: Math.max(0, 3 - savedScenarios.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="rounded-2xl border-2 border-dashed border-border/50 p-6 flex flex-col items-center justify-center text-center text-muted-foreground space-y-2 min-h-[220px]"
            >
              <span className="text-xs font-medium">Empty Slot</span>
              <p className="text-[11px] max-w-[140px] leading-relaxed">
                Save another scenario to compare side by side
              </p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
