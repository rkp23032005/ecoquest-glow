import React from "react";
import { UserHabits, HabitChanges, TransportMode, DietType } from "@/types";
import { SliderInput } from "@/components/ui/slider-input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  RotateCcw,
  Car,
  Zap,
  Salad,
  Plane,
  Sun,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SimulatorControlsProps {
  baseline: UserHabits;
  changes: HabitChanges;
  onChange: (updatedChanges: HabitChanges) => void;
  onReset: () => void;
}

const TRANSPORT_SWITCH_OPTIONS: Array<{
  mode: TransportMode;
  label: string;
  emoji: string;
}> = [
  { mode: "metro", label: "Metro Rail", emoji: "🚇" },
  { mode: "ev_car", label: "Electric Car", emoji: "🔋" },
  { mode: "two_wheeler_ev", label: "EV Two-Wheeler", emoji: "⚡" },
  { mode: "bus", label: "City Bus", emoji: "🚌" },
  { mode: "cycling", label: "Bicycle", emoji: "🚲" },
  { mode: "walking", label: "Walking", emoji: "🚶" },
];

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  baseline,
  changes,
  onChange,
  onReset,
}) => {
  // Helper to update a section
  const updateTransport = (partial: Partial<UserHabits["transport"]>) => {
    onChange({
      ...changes,
      transport: {
        ...(changes.transport || {}),
        ...partial,
      },
    });
  };

  const updateElectricity = (partial: Partial<UserHabits["electricity"]>) => {
    onChange({
      ...changes,
      electricity: {
        ...(changes.electricity || {}),
        ...partial,
      },
    });
  };

  const updateDiet = (partial: Partial<UserHabits["diet"]>) => {
    onChange({
      ...changes,
      diet: {
        ...(changes.diet || {}),
        ...partial,
      },
    });
  };

  const updateTravel = (partial: Partial<UserHabits["travel"]>) => {
    onChange({
      ...changes,
      travel: {
        ...(changes.travel || {}),
        ...partial,
      },
    });
  };

  // Current simulated values
  const currentTransportMode =
    changes.transport?.primaryMode ?? baseline.transport.primaryMode;
  const currentCommuteDays =
    changes.transport?.daysPerWeek ?? baseline.transport.daysPerWeek;
  const currentCarpool =
    changes.transport?.carpoolOccupancy ?? (baseline.transport.carpoolOccupancy || 1);

  const currentHasSolar =
    changes.electricity?.hasSolar ?? baseline.electricity.hasSolar;
  const currentSolarShare =
    changes.electricity?.solarSharePercent ??
    (baseline.electricity.solarSharePercent || 70);
  const currentLedShare =
    changes.electricity?.ledSharePercent ?? baseline.electricity.ledSharePercent;
  const currentMonthlyKWh =
    changes.electricity?.monthlyKWh ?? baseline.electricity.monthlyKWh;

  const currentDietType = changes.diet?.type ?? baseline.diet.type;
  const currentMeatMeals =
    changes.diet?.meatMealsPerWeek ?? baseline.diet.meatMealsPerWeek;

  const currentShortHaul =
    changes.travel?.shortHaulFlightsPerYear ?? baseline.travel.shortHaulFlightsPerYear;
  const currentLongHaul =
    changes.travel?.longHaulFlightsPerYear ?? baseline.travel.longHaulFlightsPerYear;
  const currentTrainKm =
    changes.travel?.trainKmPerYear ?? baseline.travel.trainKmPerYear;

  // Whether the user has any flights in their baseline
  const hasFlights =
    baseline.travel.shortHaulFlightsPerYear > 0 ||
    baseline.travel.longHaulFlightsPerYear > 0;

  const hasModifications = Object.keys(changes).length > 0;

  return (
    <div className="space-y-6">
      {/* Header & Reset */}
      <div className="flex items-center justify-between pb-2 border-b border-border/40">
        <div>
          <h2 className="text-xl font-bold font-heading text-foreground">
            Lifestyle Levers
          </h2>
          <p className="text-xs text-muted-foreground">
            Adjust the sliders below to simulate personal reductions.
          </p>
        </div>

        {hasModifications && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="text-xs gap-1.5 border-border/70 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* 1. TRANSPORT LEVERS */}
      <div className="rounded-2xl border border-border/60 bg-card/60 p-4 sm:p-5 space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Car className="h-4 w-4" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Transport & Commute</h3>
          </div>
          {changes.transport && (
            <Badge variant="eco" className="text-[10px] py-0 px-1.5">
              Modified
            </Badge>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground block">
            Switch Commute Mode (Baseline:{" "}
            <span className="text-foreground capitalize">
              {baseline.transport.primaryMode.replace(/_/g, " ")}
            </span>
            )
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => updateTransport({ primaryMode: baseline.transport.primaryMode })}
              className={cn(
                "flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold transition-all",
                currentTransportMode === baseline.transport.primaryMode
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "border-border/60 bg-card/40 hover:bg-muted/40 text-muted-foreground"
              )}
            >
              <Check className={cn("h-3.5 w-3.5", currentTransportMode === baseline.transport.primaryMode ? "opacity-100" : "opacity-0")} />
              <span>Keep Baseline</span>
            </button>

            {TRANSPORT_SWITCH_OPTIONS.filter((opt) => opt.mode !== baseline.transport.primaryMode).map(
              (opt) => {
                const isSelected = currentTransportMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => updateTransport({ primaryMode: opt.mode })}
                    className={cn(
                      "flex items-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all",
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-[0_0_10px_rgba(163,230,53,0.2)]"
                        : "border-border/60 bg-card/40 hover:bg-muted/40 text-muted-foreground"
                    )}
                  >
                    <span>{opt.emoji}</span>
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Commute Days / WFH */}
        {baseline.transport.daysPerWeek > 0 && (
          <SliderInput
            label="Commute Days per Week (WFH Toggle)"
            description={`Reduce in-office commute days. Baseline: ${baseline.transport.daysPerWeek} days/week.`}
            value={currentCommuteDays}
            min={0}
            max={baseline.transport.daysPerWeek}
            step={1}
            unit="days/wk"
            onChange={(v) => updateTransport({ daysPerWeek: v })}
            glow={currentCommuteDays < baseline.transport.daysPerWeek}
          />
        )}

        {/* Carpool Occupancy (if car mode) */}
        {currentTransportMode.includes("car") && (
          <SliderInput
            label="Carpool Passengers"
            description="Splits car emissions across passengers. Baseline: 1 (solo)."
            value={currentCarpool}
            min={1}
            max={5}
            step={1}
            unit="people"
            onChange={(v) => updateTransport({ carpoolOccupancy: v })}
            glow={currentCarpool > 1}
          />
        )}
      </div>

      {/* 2. ELECTRICITY LEVERS */}
      <div className="rounded-2xl border border-border/60 bg-card/60 p-4 sm:p-5 space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Zap className="h-4 w-4" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Home Energy & Solar</h3>
          </div>
          {changes.electricity && (
            <Badge variant="warning" className="text-[10px] py-0 px-1.5">
              Modified
            </Badge>
          )}
        </div>

        {/* Solar Toggle */}
        <div className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-card/30">
          <div className="flex items-center gap-2.5">
            <Sun className="h-4 w-4 text-amber-500" />
            <div>
              <span className="text-xs font-bold text-foreground block">
                Rooftop Solar PV Panels
              </span>
              <span className="text-[11px] text-muted-foreground">
                Displaces coal-heavy grid electricity with clean solar
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateElectricity({ hasSolar: !currentHasSolar })}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
              currentHasSolar
                ? "border-amber-500 bg-amber-500 text-white shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                : "border-border text-muted-foreground hover:bg-muted/40"
            )}
          >
            {currentHasSolar ? "Solar Active ☀️" : "No Solar"}
          </button>
        </div>

        {/* Solar Share Slider (if solar active) */}
        {currentHasSolar && (() => {
          // If solar was already active in baseline, min = existing share (can only improve it).
          // If it's newly toggled on in the simulator, min = 10 (user picks how much).
          const baselineSolarShare = baseline.electricity.hasSolar
            ? (baseline.electricity.solarSharePercent ?? 70)
            : 10;
          return (
            <SliderInput
              label="Solar Generation Coverage"
              description={`Share of home electricity supplied by rooftop solar (PM Surya Ghar benchmark ~70-80%). ${baseline.electricity.hasSolar ? `Baseline: ${baselineSolarShare}%.` : "Newly installed."}`}
              value={currentSolarShare}
              min={baselineSolarShare}
              max={100}
              step={5}
              unit="%"
              onChange={(v) => updateElectricity({ solarSharePercent: v })}
              glow={currentSolarShare > baselineSolarShare}
            />
          );
        })()}

        {/* LED Share */}
        {baseline.electricity.ledSharePercent < 100 && (
          <SliderInput
            label="LED Lighting Adoption"
            description={`Upgrade remaining light fittings to 9W LEDs. Baseline: ${baseline.electricity.ledSharePercent}%.`}
            value={currentLedShare}
            min={baseline.electricity.ledSharePercent}
            max={100}
            step={5}
            unit="%"
            onChange={(v) => updateElectricity({ ledSharePercent: v })}
            glow={currentLedShare > baseline.electricity.ledSharePercent}
          />
        )}

        {/* Energy Conservation (kWh Reduction) */}
        <SliderInput
          label="Household Energy Conservation"
          description={`Set AC to 24°C and curb standby draw. Baseline: ${baseline.electricity.monthlyKWh} kWh/mo.`}
          value={currentMonthlyKWh}
          min={Math.round(baseline.electricity.monthlyKWh * 0.5)}
          max={baseline.electricity.monthlyKWh}
          step={10}
          unit="kWh/mo"
          onChange={(v) => updateElectricity({ monthlyKWh: v })}
          glow={currentMonthlyKWh < baseline.electricity.monthlyKWh}
        />
      </div>

      {/* 3. DIET LEVERS */}
      <div className="rounded-2xl border border-border/60 bg-card/60 p-4 sm:p-5 space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-lime-500/10 text-lime-600 dark:text-lime-400">
              <Salad className="h-4 w-4" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Diet & Nutrition</h3>
          </div>
          {changes.diet && (
            <Badge variant="glow" className="text-[10px] py-0 px-1.5">
              Modified
            </Badge>
          )}
        </div>

        {/* Diet Type Switch */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground block">
            Dietary Shift (Baseline:{" "}
            <span className="text-foreground capitalize">{baseline.diet.type}</span>)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { type: baseline.diet.type, label: `Keep (${baseline.diet.type})` },
              { type: "vegetarian" as DietType, label: "Vegetarian 🥗" },
              { type: "eggetarian" as DietType, label: "Eggetarian 🥚" },
              { type: "vegan" as DietType, label: "Vegan 🌿" },
            ]
              .filter(
                (item, idx, arr) =>
                  arr.findIndex((i) => i.type === item.type) === idx
              )
              .map((opt) => {
                const isSelected = currentDietType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() =>
                      updateDiet({
                        type: opt.type,
                        meatMealsPerWeek:
                          opt.type === "vegan" || opt.type === "vegetarian"
                            ? 0
                            : currentMeatMeals,
                      })
                    }
                    className={cn(
                      "p-2.5 rounded-xl border text-xs font-semibold transition-all text-center capitalize",
                      isSelected
                        ? "border-lime-500 bg-lime-500/15 text-lime-700 dark:text-lime-300 shadow-[0_0_10px_rgba(132,204,22,0.2)]"
                        : "border-border/60 bg-card/40 hover:bg-muted/40 text-muted-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Meat Meals per week (if non-veg or eggetarian) */}
        {(currentDietType === "non_vegetarian" || currentDietType === "eggetarian") &&
          baseline.diet.meatMealsPerWeek > 0 && (
            <SliderInput
              label="Meat / Egg Meals per Week"
              description={`Target meatless weekdays. Baseline: ${baseline.diet.meatMealsPerWeek} meals/wk.`}
              value={currentMeatMeals}
              min={0}
              max={baseline.diet.meatMealsPerWeek}
              step={1}
              unit="meals/wk"
              onChange={(v) => updateDiet({ meatMealsPerWeek: v })}
              glow={currentMeatMeals < baseline.diet.meatMealsPerWeek}
            />
          )}
      </div>

      {/* 4. TRAVEL LEVERS */}
      <div className="rounded-2xl border border-border/60 bg-card/60 p-4 sm:p-5 space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Plane className="h-4 w-4" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Aviation & Travel</h3>
          </div>
          {changes.travel && (
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-sky-500/40 text-sky-600">
              Modified
            </Badge>
          )}
        </div>

        {/* Short-haul Flights */}
        {baseline.travel.shortHaulFlightsPerYear > 0 && (
          <SliderInput
            label="Domestic / Short-Haul Flights"
            description={`Reduce domestic flights. Baseline: ${baseline.travel.shortHaulFlightsPerYear} one-way flights/yr.`}
            value={currentShortHaul}
            min={0}
            max={baseline.travel.shortHaulFlightsPerYear}
            step={1}
            unit="flights"
            onChange={(v) => updateTravel({ shortHaulFlightsPerYear: v })}
            glow={currentShortHaul < baseline.travel.shortHaulFlightsPerYear}
          />
        )}

        {/* Long-haul Flights */}
        {baseline.travel.longHaulFlightsPerYear > 0 && (
          <SliderInput
            label="International / Long-Haul Flights"
            description={`Combine or eliminate flights. Baseline: ${baseline.travel.longHaulFlightsPerYear} one-way flights/yr.`}
            value={currentLongHaul}
            min={0}
            max={baseline.travel.longHaulFlightsPerYear}
            step={1}
            unit="flights"
            onChange={(v) => updateTravel({ longHaulFlightsPerYear: v })}
            glow={currentLongHaul < baseline.travel.longHaulFlightsPerYear}
          />
        )}

        {/* Train travel — two modes depending on whether user has flights */}
        {hasFlights ? (
          // Substitution mode: increase train km to replace flights
          <SliderInput
            label="Replace Flights with Train Travel"
            description={`Shift intercity trips to Indian Railways instead of flying. Baseline: ${baseline.travel.trainKmPerYear.toLocaleString("en-IN")} km/yr. Increasing this reduces your aviation footprint.`}
            value={currentTrainKm}
            min={baseline.travel.trainKmPerYear}
            max={baseline.travel.trainKmPerYear + 10000}
            step={200}
            unit="km/yr"
            onChange={(v) => updateTravel({ trainKmPerYear: v })}
            glow={currentTrainKm > baseline.travel.trainKmPerYear}
          />
        ) : baseline.travel.trainKmPerYear > 0 ? (
          // Reduction mode: user has no flights, allow cutting back train travel
          <SliderInput
            label="Inter-City Train Travel"
            description={`Reduce train trips if not needed. Baseline: ${baseline.travel.trainKmPerYear.toLocaleString("en-IN")} km/yr. You have no flights, so lowering this reduces total travel emissions.`}
            value={currentTrainKm}
            min={0}
            max={baseline.travel.trainKmPerYear}
            step={200}
            unit="km/yr"
            onChange={(v) => updateTravel({ trainKmPerYear: v })}
            glow={currentTrainKm < baseline.travel.trainKmPerYear}
          />
        ) : null}
      </div>
    </div>
  );
};
