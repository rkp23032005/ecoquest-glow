import React, { useState } from "react";
import { Car, Bike, Bus, Train, Zap, Footprints, PersonStanding } from "lucide-react";
import { TransportMode } from "@/types";
import { TransportDraft, StepErrors } from "@/types/form";
import { SliderInput } from "@/components/ui/slider-input";
import { cn } from "@/lib/utils";

interface TransportOption {
  mode: TransportMode;
  label: string;
  emoji: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TRANSPORT_OPTIONS: TransportOption[] = [
  { mode: "two_wheeler_petrol", label: "Two-Wheeler (Petrol)", emoji: "🛵", hint: "Scooter or motorcycle, most popular in India", icon: Bike },
  { mode: "two_wheeler_ev", label: "Electric Two-Wheeler", emoji: "⚡", hint: "EV scooter or e-bike", icon: Bike },
  { mode: "metro", label: "Metro Rail", emoji: "🚇", hint: "Delhi, Mumbai, Bangalore Metro etc.", icon: Train },
  { mode: "bus", label: "City Bus (DTC / MSRTC / etc.)", emoji: "🚌", hint: "Government or private city bus", icon: Bus },
  { mode: "auto_rickshaw", label: "Auto-Rickshaw (CNG)", emoji: "🛺", hint: "Including Ola/Uber Auto", icon: Car },
  { mode: "petrol_car", label: "Petrol Car", emoji: "🚗", hint: "BS-VI petrol hatchback or sedan", icon: Car },
  { mode: "diesel_car", label: "Diesel Car", emoji: "🚙", hint: "SUV or diesel sedan", icon: Car },
  { mode: "cng_car", label: "CNG Car", emoji: "🚖", hint: "CNG-powered taxi or personal car", icon: Car },
  { mode: "ev_car", label: "Electric Car", emoji: "🔋", hint: "Charged on home/office charging point", icon: Zap },
  { mode: "train", label: "Local / Suburban Train", emoji: "🚆", hint: "Mumbai local, MEMU, suburban rail", icon: Train },
  { mode: "cycling", label: "Bicycle 🌱", emoji: "🚲", hint: "Zero emissions, great for short trips", icon: Footprints },
  { mode: "walking", label: "Walking 🌱", emoji: "🚶", hint: "Zero emissions", icon: PersonStanding },
];

interface TransportStepProps {
  draft: TransportDraft;
  errors: StepErrors;
  onChange: (changes: Partial<TransportDraft>) => void;
  showValidation: boolean;
}

const carModes: TransportMode[] = ["petrol_car", "diesel_car", "cng_car", "ev_car"];

export const TransportStep: React.FC<TransportStepProps> = ({
  draft,
  errors,
  onChange,
  showValidation,
}) => {
  const [showCarpool, setShowCarpool] = useState<boolean>(
    carModes.includes(draft.primaryMode ?? "petrol_car") && (draft.carpoolOccupancy ?? 1) > 1
  );

  const handleModeSelect = (mode: TransportMode): void => {
    onChange({ primaryMode: mode });
    if (!carModes.includes(mode)) {
      onChange({ primaryMode: mode, carpoolOccupancy: 1 });
      setShowCarpool(false);
    } else {
      onChange({ primaryMode: mode });
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-bold font-heading text-foreground mb-0.5">
          How do you get around every day?
        </h2>
        <p className="text-sm text-muted-foreground">
          Select your <strong>primary daily commute mode</strong> — the one you use most.
        </p>
      </div>

      {/* Mode selector grid */}
      <fieldset>
        <legend className="sr-only">Select your primary transport mode</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {TRANSPORT_OPTIONS.map((opt) => {
            const isSelected = draft.primaryMode === opt.mode;
            return (
              <label
                key={opt.mode}
                htmlFor={`mode_${opt.mode}`}
                className={cn(
                  "relative flex flex-col items-start gap-1 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:bg-muted/50 select-none",
                  isSelected
                    ? "border-emerald-500 bg-emerald-500/10 dark:bg-emerald-900/25 shadow-[0_0_14px_rgba(163,230,53,0.2)]"
                    : "border-border/70 bg-card/50 hover:border-emerald-400/40"
                )}
              >
                <input
                  type="radio"
                  id={`mode_${opt.mode}`}
                  name="primaryMode"
                  value={opt.mode}
                  checked={isSelected}
                  onChange={() => handleModeSelect(opt.mode)}
                  className="sr-only"
                />
                <span className="text-2xl leading-none" aria-hidden="true">{opt.emoji}</span>
                <span className={cn(
                  "text-sm font-semibold leading-snug",
                  isSelected ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"
                )}>
                  {opt.label}
                </span>
                <span className="text-[11px] text-muted-foreground leading-snug">{opt.hint}</span>
                {isSelected && (
                  <span className="absolute top-2 right-2 h-3 w-3 rounded-full bg-emerald-500" aria-hidden="true" />
                )}
              </label>
            );
          })}
        </div>
        {showValidation && errors.primaryMode && (
          <p className="mt-2 text-xs text-destructive" role="alert">{errors.primaryMode}</p>
        )}
      </fieldset>

      {/* Carpool toggle for car modes */}
      {carModes.includes(draft.primaryMode ?? "walking") && (
        <div className="flex items-center gap-3 pt-1 border-t border-border/40">
          <input
            type="checkbox"
            id="carpool_toggle"
            checked={showCarpool}
            onChange={(e) => {
              setShowCarpool(e.target.checked);
              if (!e.target.checked) onChange({ carpoolOccupancy: 1 });
            }}
            className="h-4 w-4 rounded border-border accent-emerald-600 cursor-pointer"
          />
          <label htmlFor="carpool_toggle" className="text-sm text-foreground cursor-pointer">
            I share this ride with others (carpool / family)
          </label>
        </div>
      )}
      {showCarpool && carModes.includes(draft.primaryMode ?? "walking") && (
        <SliderInput
          label="Number of co-passengers (including you)"
          description="Divides emissions per head — e.g. 3 people in one car = 1/3 each"
          value={draft.carpoolOccupancy ?? 2}
          min={1}
          max={6}
          step={1}
          unit="people"
          onChange={(v) => onChange({ carpoolOccupancy: v })}
        />
      )}

      {/* Commute distance */}
      <SliderInput
        label="Daily commute distance (one way)"
        description="Total km you travel to reach your workplace, college, or regular destination"
        value={draft.kmPerDay ?? 15}
        min={0}
        max={100}
        step={1}
        unit="km/day"
        onChange={(v) => onChange({ kmPerDay: v })}
        glow={!errors.kmPerDay}
      />
      {showValidation && errors.kmPerDay && (
        <p className="text-xs text-destructive -mt-4" role="alert">{errors.kmPerDay}</p>
      )}

      {/* Days per week */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground block">
          Commute days per week
        </label>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => onChange({ daysPerWeek: day })}
              className={cn(
                "h-10 w-10 rounded-xl border-2 text-sm font-semibold transition-all duration-150",
                draft.daysPerWeek === day
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-[0_0_10px_rgba(163,230,53,0.3)]"
                  : "border-border/70 bg-card/50 hover:border-emerald-400/50 text-foreground"
              )}
              aria-label={`${day} day${day > 1 ? "s" : ""} per week`}
              aria-pressed={draft.daysPerWeek === day}
            >
              {day}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange({ daysPerWeek: 0 })}
            className={cn(
              "h-10 px-3 rounded-xl border-2 text-sm font-semibold transition-all duration-150",
              draft.daysPerWeek === 0
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-border/70 bg-card/50 hover:border-emerald-400/50 text-foreground"
            )}
            aria-pressed={draft.daysPerWeek === 0}
          >
            WFH
          </button>
        </div>
        {showValidation && errors.daysPerWeek && (
          <p className="text-xs text-destructive" role="alert">{errors.daysPerWeek}</p>
        )}
      </div>
    </div>
  );
};
