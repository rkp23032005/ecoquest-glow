import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFootprint } from "@/hooks/useFootprint";
import { applyScenario, calculateFootprint } from "@/lib/calculations";
import { calculateFinancialEstimates } from "@/lib/financialEstimates";
import { scenarioToQuests, saveQuestsToStorage } from "@/lib/scenarioToQuests";
import { UserHabits, HabitChanges, Scenario } from "@/types";
import { SavedScenario, MAX_SAVED_SCENARIOS, SAVED_SCENARIOS_STORAGE_KEY } from "@/types/simulator";
import { INDIAN_AVERAGE_DEFAULTS, draftToHabits } from "@/types/form";
import { SimulatorControls } from "@/components/simulator/SimulatorControls";
import { SimulatorComparison } from "@/components/simulator/SimulatorComparison";
import { SavedScenariosModal } from "@/components/simulator/SavedScenariosModal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sliders, Zap, RotateCcw } from "lucide-react";

const SIMULATOR_CHANGES_STORAGE_KEY = "ecoquest_simulator_changes";

export const Simulator: React.FC = () => {
  const navigate = useNavigate();
  const { habits: storedHabits, hasData, saveHabits } = useFootprint();

  // If no habits exist, default to Indian Average so user can simulate immediately
  const baselineHabits: UserHabits = useMemo(() => {
    if (storedHabits) return storedHabits;
    return draftToHabits(INDIAN_AVERAGE_DEFAULTS);
  }, [storedHabits]);

  // Current active scenario changes in the simulator (persisted in localStorage)
  const [changes, setChanges] = useState<HabitChanges>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(SIMULATOR_CHANGES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as HabitChanges) : {};
    } catch {
      return {};
    }
  });

  // BUG 4 FIX: Clamp persisted changes so they can't exceed the current baseline.
  // This prevents impossible negative deltas if the user re-did the questionnaire
  // with fewer flights/train km than the previously stored simulator state.
  useEffect(() => {
    setChanges((prev) => {
      if (!prev.travel) return prev;
      const travel = { ...prev.travel };
      let changed = false;

      if (
        travel.shortHaulFlightsPerYear !== undefined &&
        travel.shortHaulFlightsPerYear > baselineHabits.travel.shortHaulFlightsPerYear
      ) {
        travel.shortHaulFlightsPerYear = baselineHabits.travel.shortHaulFlightsPerYear;
        changed = true;
      }
      if (
        travel.longHaulFlightsPerYear !== undefined &&
        travel.longHaulFlightsPerYear > baselineHabits.travel.longHaulFlightsPerYear
      ) {
        travel.longHaulFlightsPerYear = baselineHabits.travel.longHaulFlightsPerYear;
        changed = true;
      }

      return changed ? { ...prev, travel } : prev;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baselineHabits]);

  // Saved scenarios (up to 3, stored in localStorage)
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(SAVED_SCENARIOS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedScenario[]) : [];
    } catch {
      return [];
    }
  });

  // Modal states
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [scenarioNameInput, setScenarioNameInput] = useState("");

  // Persist changes across page refresh
  useEffect(() => {
    try {
      localStorage.setItem(SIMULATOR_CHANGES_STORAGE_KEY, JSON.stringify(changes));
    } catch {
      // storage quota or error
    }
  }, [changes]);

  // Persist saved scenarios
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_SCENARIOS_STORAGE_KEY, JSON.stringify(savedScenarios));
    } catch {
      // storage quota or error
    }
  }, [savedScenarios]);

  // 1. Calculate baseline footprint
  const baselineFootprint = useMemo(() => {
    return calculateFootprint(baselineHabits);
  }, [baselineHabits]);

  // 2. Pure applyScenario computation (memoized, holds state only)
  const simulatedScenario: Scenario = useMemo(() => {
    try {
      return applyScenario(baselineHabits, changes);
    } catch {
      // Fallback to baseline if an invalid state is encountered
      return {
        habitChanges: {},
        deltaKg: 0,
        deltaPercent: 0,
        resultingFootprint: baselineFootprint,
      };
    }
  }, [baselineHabits, changes, baselineFootprint]);

  // 3. Merged simulated habits for financial estimates
  const simulatedHabits: UserHabits = useMemo(() => {
    return {
      transport: { ...baselineHabits.transport, ...(changes.transport || {}) },
      electricity: { ...baselineHabits.electricity, ...(changes.electricity || {}) },
      diet: { ...baselineHabits.diet, ...(changes.diet || {}) },
      travel: { ...baselineHabits.travel, ...(changes.travel || {}) },
    };
  }, [baselineHabits, changes]);

  // 4. Financial estimates (solar payback, EV fuel savings, etc.)
  const financialEstimates = useMemo(() => {
    return calculateFinancialEstimates(baselineHabits, simulatedHabits, changes);
  }, [baselineHabits, simulatedHabits, changes]);

  // Handlers
  const handleReset = useCallback(() => {
    setChanges({});
    localStorage.removeItem(SIMULATOR_CHANGES_STORAGE_KEY);
    toast.info("Simulator reset to baseline habits.");
  }, []);

  const handleOpenSaveDialog = useCallback(() => {
    if (savedScenarios.length >= MAX_SAVED_SCENARIOS) {
      toast.warning(`Maximum ${MAX_SAVED_SCENARIOS} scenarios stored. Delete one to save a new one.`);
      setIsCompareOpen(true);
      return;
    }
    const defaultName = `Eco Plan (${simulatedScenario.deltaPercent}% Saved)`;
    setScenarioNameInput(defaultName);
    setIsSaveModalOpen(true);
  }, [savedScenarios.length, simulatedScenario.deltaPercent]);

  const handleConfirmSaveScenario = useCallback(() => {
    const trimmed = scenarioNameInput.trim() || `Plan ${savedScenarios.length + 1}`;
    const newScenario: SavedScenario = {
      id: `sc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
      habitChanges: changes,
      deltaKg: simulatedScenario.deltaKg,
      deltaPercent: simulatedScenario.deltaPercent,
      resultingTotalKg: simulatedScenario.resultingFootprint.totalKgPerYear,
      resultingFootprint: simulatedScenario.resultingFootprint,
    };

    setSavedScenarios((prev) => [...prev, newScenario].slice(0, MAX_SAVED_SCENARIOS));
    setIsSaveModalOpen(false);
    toast.success(`Saved "${trimmed}" successfully!`);
  }, [scenarioNameInput, savedScenarios.length, changes, simulatedScenario]);

  const handleDeleteScenario = useCallback((id: string) => {
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
    toast.info("Scenario deleted.");
  }, []);

  const handleLoadScenario = useCallback((loadedChanges: HabitChanges) => {
    setChanges(loadedChanges);
    toast.success("Loaded scenario into simulator!");
  }, []);

  const handleTurnIntoQuests = useCallback(() => {
    if (simulatedScenario.deltaKg <= 0) {
      toast.info("Adjust the sliders to reduce your footprint before creating quests!");
      return;
    }

    const createdQuests = scenarioToQuests(
      baselineHabits,
      simulatedHabits,
      changes,
      simulatedScenario.deltaKg
    );

    if (createdQuests.length === 0) {
      toast.info("No specific behavioral changes detected to turn into quests.");
      return;
    }

    const added = saveQuestsToStorage(createdQuests);
    toast.success(
      `Created ${createdQuests.length} new EcoQuests based on your simulated choices!`,
      {
        description: "Your quests have been saved and are ready to track in Quests.",
        action: {
          label: "View Quests",
          onClick: () => navigate("/quests"),
        },
      }
    );
  }, [simulatedScenario.deltaKg, baselineHabits, simulatedHabits, changes, navigate]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-b border-border/40 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-700 dark:text-lime-300 text-xs font-semibold mb-2">
            <Sliders className="h-3.5 w-3.5" />
            What-If Lifestyle Simulator
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
            Simulate Your Climate Impact
          </h1>
          <p className="text-sm text-muted-foreground">
            Test real-world habit changes with instant recalculations powered by our pure carbon engine.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {!hasData && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                saveHabits(draftToHabits(INDIAN_AVERAGE_DEFAULTS));
                toast.success("Loaded Indian National Average as your baseline!");
              }}
              className="text-xs font-semibold gap-1.5"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span>Use Indian Average</span>
            </Button>
          )}

          <Button
            asChild
            variant="outline"
            size="sm"
            className="text-xs font-semibold"
          >
            <Link to="/calculator">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Recalculate Baseline
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Controls (7 cols on desktop) */}
        <div className="lg:col-span-7">
          <SimulatorControls
            baseline={baselineHabits}
            changes={changes}
            onChange={setChanges}
            onReset={handleReset}
          />
        </div>

        {/* Right Side: Live Before vs After, Financials, Actions (5 cols on desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <SimulatorComparison
            baselineFootprint={baselineFootprint}
            simulatedScenario={simulatedScenario}
            financialEstimates={financialEstimates}
            savedCount={savedScenarios.length}
            onSaveScenario={handleOpenSaveDialog}
            onOpenCompare={() => setIsCompareOpen(true)}
            onTurnIntoQuests={handleTurnIntoQuests}
          />
        </div>
      </div>

      {/* Save Scenario Dialog */}
      <Dialog open={isSaveModalOpen} onOpenChange={setIsSaveModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Scenario</DialogTitle>
            <DialogDescription>
              Give this lifestyle plan a name to compare it side-by-side or reload it later.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="scenario-name">Plan Name</Label>
              <Input
                id="scenario-name"
                value={scenarioNameInput}
                onChange={(e) => setScenarioNameInput(e.target.value)}
                placeholder="e.g. Solar + EV Commute"
                maxLength={40}
                autoFocus
              />
            </div>

            <div className="p-3 rounded-xl bg-muted/40 text-xs text-muted-foreground flex justify-between">
              <span>Potential Savings:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round(simulatedScenario.deltaKg).toLocaleString("en-IN")} kg CO₂e / yr (-{simulatedScenario.deltaPercent}%)
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsSaveModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="glow"
              onClick={handleConfirmSaveScenario}
            >
              Save Scenario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Side-by-Side Compare Modal */}
      <SavedScenariosModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        baselineFootprint={baselineFootprint}
        savedScenarios={savedScenarios}
        onLoadScenario={handleLoadScenario}
        onDeleteScenario={handleDeleteScenario}
      />
    </div>
  );
};

export default Simulator;
