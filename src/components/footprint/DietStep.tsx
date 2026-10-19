import React from "react";
import { DietType } from "@/types";
import { DietDraft, StepErrors } from "@/types/form";
import { SliderInput } from "@/components/ui/slider-input";
import { cn } from "@/lib/utils";

interface DietOption {
  type: DietType;
  label: string;
  emoji: string;
  description: string;
  co2hint: string;
}

const DIET_OPTIONS: DietOption[] = [
  {
    type: "vegan",
    label: "Vegan",
    emoji: "🌿",
    description: "No animal products of any kind",
    co2hint: "Lowest carbon diet",
  },
  {
    type: "vegetarian",
    label: "Vegetarian",
    emoji: "🥗",
    description: "No meat or fish, includes dairy and eggs",
    co2hint: "~50% less than non-veg",
  },
  {
    type: "eggetarian",
    label: "Eggetarian",
    emoji: "🥚",
    description: "Vegetarian + eggs, popular in India",
    co2hint: "Low impact",
  },
  {
    type: "non_vegetarian",
    label: "Non-Vegetarian",
    emoji: "🍗",
    description: "Includes chicken, mutton, fish, eggs",
    co2hint: "Higher impact — varies by frequency",
  },
];

interface DietStepProps {
  draft: DietDraft;
  errors: StepErrors;
  onChange: (changes: Partial<DietDraft>) => void;
  showValidation: boolean;
}

export const DietStep: React.FC<DietStepProps> = ({
  draft,
  errors,
  onChange,
  showValidation,
}) => {
  const isNonVeg = draft.type === "non_vegetarian" || draft.type === "eggetarian";

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-bold font-heading text-foreground mb-0.5">
          What's on your plate?
        </h2>
        <p className="text-sm text-muted-foreground">
          Food accounts for ~25% of an average Indian's carbon footprint. Your diet type makes a big difference.
        </p>
      </div>

      {/* Diet type selector */}
      <fieldset>
        <legend className="text-sm font-semibold text-foreground mb-3 block">
          What best describes your diet?
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DIET_OPTIONS.map((opt) => {
            const isSelected = draft.type === opt.type;
            return (
              <label
                key={opt.type}
                htmlFor={`diet_${opt.type}`}
                className={cn(
                  "relative flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none",
                  isSelected
                    ? "border-leaf bg-leaf/10 dark:bg-leaf/20 shadow-[0_0_14px_rgba(101,163,13,0.2)]"
                    : "border-border/70 bg-card/50 hover:bg-muted/50 hover:border-leaf/40"
                )}
              >
                <input
                  type="radio"
                  id={`diet_${opt.type}`}
                  name="dietType"
                  value={opt.type}
                  checked={isSelected}
                  onChange={() => {
                    onChange({
                      type: opt.type,
                      meatMealsPerWeek: opt.type === "vegan" || opt.type === "vegetarian" ? 0 : (draft.meatMealsPerWeek ?? 3),
                    });
                  }}
                  className="sr-only"
                />
                <span className="text-3xl leading-none flex-shrink-0" aria-hidden="true">{opt.emoji}</span>
                <div className="min-w-0">
                  <div className={cn(
                    "font-semibold text-sm",
                    isSelected ? "text-leaf dark:text-green-300" : "text-foreground"
                  )}>
                    {opt.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{opt.description}</div>
                  <div className={cn(
                    "text-[11px] mt-1 font-medium",
                    isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  )}>
                    🌍 {opt.co2hint}
                  </div>
                </div>
                {isSelected && (
                  <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-leaf flex-shrink-0" aria-hidden="true" />
                )}
              </label>
            );
          })}
        </div>
        {showValidation && errors.type && (
          <p className="mt-2 text-xs text-destructive" role="alert">{errors.type}</p>
        )}
      </fieldset>

      {/* Meat meals per week — shown for non-veg / eggetarian */}
      {isNonVeg && (
        <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-4 transition-all">
          <SliderInput
            label="Meat/egg meals per week"
            description={
              draft.type === "eggetarian"
                ? "Count meals that include eggs — e.g. omelette breakfast, egg curry"
                : "Count meals with chicken, mutton, fish, prawns, or eggs. Indian average: 2–4 meals/week."
            }
            value={draft.meatMealsPerWeek ?? 3}
            min={0}
            max={21}
            step={1}
            unit="meals/week"
            onChange={(v) => onChange({ meatMealsPerWeek: v })}
          />
          {showValidation && errors.meatMealsPerWeek && (
            <p className="text-xs text-destructive" role="alert">{errors.meatMealsPerWeek}</p>
          )}
        </div>
      )}

      {/* Informational note for veg/vegan */}
      {(draft.type === "vegan" || draft.type === "vegetarian") && (
        <div className="flex items-start gap-3 rounded-xl border border-leaf/30 bg-leaf/5 p-4">
          <span className="text-xl" aria-hidden="true">🌱</span>
          <div className="text-sm text-muted-foreground leading-relaxed">
            A plant-based diet is one of the highest-impact changes an individual can make for the planet.
            Your food footprint is already among the lowest categories!
          </div>
        </div>
      )}
    </div>
  );
};
