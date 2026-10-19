import React from "react";
import { Plane, Train } from "lucide-react";
import { TravelDraft, StepErrors } from "@/types/form";
import { SliderInput } from "@/components/ui/slider-input";

interface TravelStepProps {
  draft: TravelDraft;
  errors: StepErrors;
  onChange: (changes: Partial<TravelDraft>) => void;
  showValidation: boolean;
}

export const TravelStep: React.FC<TravelStepProps> = ({
  draft,
  errors,
  onChange,
  showValidation,
}) => {
  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-bold font-heading text-foreground mb-0.5">
          Flights & long-distance travel
        </h2>
        <p className="text-sm text-muted-foreground">
          Aviation is carbon-intensive. A single return flight to London emits more than an average Indian's
          entire 2-year footprint. Count both personal and work travel.
        </p>
      </div>

      {/* Short haul flights */}
      <div className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground">
          <Plane className="h-4 w-4 text-sky-500" />
          <h3 className="font-semibold text-sm">Domestic / Short-Haul Flights</h3>
        </div>
        <p className="text-xs text-muted-foreground -mt-2 leading-relaxed">
          Under ~1,500 km per flight segment — Delhi↔Mumbai, Bangalore↔Kolkata, typical domestic routes.
          Count <strong>one-way segments</strong>: a Delhi–Mumbai return trip = 2.
        </p>
        <SliderInput
          label="Domestic / short-haul one-way flights per year"
          description="Include work travel. Indian domestic flyers average 2–4 segments/year."
          value={draft.shortHaulFlightsPerYear ?? 0}
          min={0}
          max={40}
          step={1}
          unit="flights"
          onChange={(v) => onChange({ shortHaulFlightsPerYear: v })}
          glow={!errors.shortHaulFlightsPerYear}
        />
        {showValidation && errors.shortHaulFlightsPerYear && (
          <p className="text-xs text-destructive" role="alert">{errors.shortHaulFlightsPerYear}</p>
        )}
      </div>

      {/* Long haul flights */}
      <div className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground">
          <Plane className="h-4 w-4 text-violet-500" />
          <h3 className="font-semibold text-sm">International / Long-Haul Flights</h3>
        </div>
        <p className="text-xs text-muted-foreground -mt-2 leading-relaxed">
          Over ~1,500 km per segment — India↔Gulf, India↔Europe, India↔USA.
          A Delhi–London return = <strong>2 segments</strong> (or 4 if with a layover — count actual flight legs).
        </p>
        <SliderInput
          label="International / long-haul one-way flights per year"
          description="Each intercontinental flight emits ~1.5–2.5 tCO₂e per passenger."
          value={draft.longHaulFlightsPerYear ?? 0}
          min={0}
          max={20}
          step={1}
          unit="flights"
          onChange={(v) => onChange({ longHaulFlightsPerYear: v })}
          glow={!errors.longHaulFlightsPerYear}
        />
        {showValidation && errors.longHaulFlightsPerYear && (
          <p className="text-xs text-destructive" role="alert">{errors.longHaulFlightsPerYear}</p>
        )}
      </div>

      {/* Train travel */}
      <div className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground">
          <Train className="h-4 w-4 text-emerald-500" />
          <h3 className="font-semibold text-sm">Inter-City Train Travel 🌱</h3>
        </div>
        <p className="text-xs text-muted-foreground -mt-2 leading-relaxed">
          Indian Railways is one of the world's lowest-emission rail networks thanks to extensive electrification.
          A Mumbai–Delhi Rajdhani trip ≈ 1,400 km one way.
        </p>
        <SliderInput
          label="Total inter-city train km per year"
          description="Count one-way distances. A 1,400 km Rajdhani trip = 1,400 km one way."
          value={draft.trainKmPerYear ?? 0}
          min={0}
          max={30000}
          step={100}
          unit="km/year"
          onChange={(v) => onChange({ trainKmPerYear: v })}
          glow={!errors.trainKmPerYear}
        />
        {showValidation && errors.trainKmPerYear && (
          <p className="text-xs text-destructive" role="alert">{errors.trainKmPerYear}</p>
        )}
      </div>

      {/* Zero travel note */}
      {draft.shortHaulFlightsPerYear === 0 &&
        draft.longHaulFlightsPerYear === 0 &&
        draft.trainKmPerYear === 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-4">
            <span className="text-xl" aria-hidden="true">🌱</span>
            <p className="text-sm text-muted-foreground">
              No flight travel — that's excellent for your footprint! You can always update this if you
              take trips during the year.
            </p>
          </div>
        )}
    </div>
  );
};
