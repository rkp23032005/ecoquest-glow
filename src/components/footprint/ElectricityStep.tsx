import React from "react";
import { Sun, Lightbulb } from "lucide-react";
import { ElectricityDraft, StepErrors } from "@/types/form";
import { SliderInput } from "@/components/ui/slider-input";
import { cn } from "@/lib/utils";

interface ElectricityStepProps {
  draft: ElectricityDraft;
  errors: StepErrors;
  onChange: (changes: Partial<ElectricityDraft>) => void;
  showValidation: boolean;
}

export const ElectricityStep: React.FC<ElectricityStepProps> = ({
  draft,
  errors,
  onChange,
  showValidation,
}) => {
  const hasSolar = draft.hasSolar === true;

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-bold font-heading text-foreground mb-0.5">
          Electricity & energy at home
        </h2>
        <p className="text-sm text-muted-foreground">
          Check your DISCOM bill for exact units. Many apps (BESCOM, MSEDCL) show monthly kWh.
        </p>
      </div>

      {/* Monthly kWh */}
      <div className="space-y-1.5">
        <SliderInput
          label="Monthly electricity consumption"
          description="Find this on your electricity bill under 'Units Consumed'. Average Indian household: 120–250 kWh/month."
          value={draft.monthlyKWh ?? 150}
          min={0}
          max={2000}
          step={10}
          unit="kWh/month"
          onChange={(v) => onChange({ monthlyKWh: v })}
          glow={!errors.monthlyKWh}
        />
        {showValidation && errors.monthlyKWh && (
          <p className="text-xs text-destructive" role="alert">{errors.monthlyKWh}</p>
        )}
      </div>

      {/* Household size */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground block">
          Household size (people sharing this electricity bill)
        </label>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5, 6].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onChange({ householdSize: size })}
              className={cn(
                "h-10 w-10 rounded-xl border-2 text-sm font-semibold transition-all duration-150",
                draft.householdSize === size
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-[0_0_10px_rgba(163,230,53,0.3)]"
                  : "border-border/70 bg-card/50 hover:border-emerald-400/50 text-foreground"
              )}
              aria-pressed={draft.householdSize === size}
              aria-label={`${size} ${size === 1 ? "person" : "people"}`}
            >
              {size === 6 ? "6+" : size}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Your share is the total bill divided by household size.</p>
        {showValidation && errors.householdSize && (
          <p className="text-xs text-destructive" role="alert">{errors.householdSize}</p>
        )}
      </div>

      {/* Solar panels */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground block">
          Do you have rooftop solar panels?
        </label>
        <div className="flex gap-3">
          {[
            { label: "Yes, we have solar! ☀️", value: true },
            { label: "No solar panels", value: false },
          ].map(({ label, value }) => (
            <button
              key={String(value)}
              type="button"
              onClick={() => onChange({ hasSolar: value })}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-semibold transition-all duration-150",
                draft.hasSolar === value
                  ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 dark:bg-amber-900/25 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                  : "border-border/70 bg-card/50 hover:border-amber-400/40 text-foreground"
              )}
              aria-pressed={draft.hasSolar === value}
            >
              <Sun className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        {showValidation && errors.hasSolar && (
          <p className="text-xs text-destructive" role="alert">{errors.hasSolar}</p>
        )}
      </div>

      {/* Solar share — only shown when hasSolar */}
      {hasSolar && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4 space-y-4 transition-all">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <Sun className="h-4 w-4" />
            <span className="text-sm font-semibold">Solar details</span>
          </div>
          <SliderInput
            label="What share of your electricity comes from solar?"
            description="Typically 20–60% for a well-sized rooftop system in India"
            value={draft.solarSharePercent ?? 30}
            min={0}
            max={100}
            step={5}
            unit="%"
            onChange={(v) => onChange({ solarSharePercent: v })}
          />
        </div>
      )}

      {/* LED lighting share */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="h-4 w-4 text-glow" />
          <label className="text-sm font-semibold text-foreground">LED lighting adoption</label>
        </div>
        <SliderInput
          label=""
          description="India's Ujala scheme (9W LED bulbs) has driven >80% adoption in many cities. 100% if you've replaced all bulbs."
          value={draft.ledSharePercent ?? 60}
          min={0}
          max={100}
          step={10}
          unit="% LED"
          onChange={(v) => onChange({ ledSharePercent: v })}
        />
        {showValidation && errors.ledSharePercent && (
          <p className="text-xs text-destructive" role="alert">{errors.ledSharePercent}</p>
        )}
      </div>
    </div>
  );
};
