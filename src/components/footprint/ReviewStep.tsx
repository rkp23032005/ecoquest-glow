import React from "react";
import { Edit2, CheckCircle } from "lucide-react";
import { FormDraft, STEP_LABELS, FormStep } from "@/types/form";

interface ReviewSectionProps {
  title: string;
  step: Exclude<FormStep, "review">;
  onEdit: (step: FormStep) => void;
  children: React.ReactNode;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ title, step, onEdit, children }) => (
  <div className="rounded-xl border border-border/60 bg-card/60 overflow-hidden">
    <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-muted/30">
      <h3 className="font-semibold text-sm text-foreground">{title}</h3>
      <button
        type="button"
        onClick={() => onEdit(step)}
        className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
        aria-label={`Edit ${STEP_LABELS[step]}`}
      >
        <Edit2 className="h-3 w-3" />
        Edit
      </button>
    </div>
    <div className="px-4 py-3 space-y-1.5 text-sm text-foreground">{children}</div>
  </div>
);

const ReviewRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-start gap-4">
    <span className="text-muted-foreground text-xs flex-shrink-0">{label}</span>
    <span className="font-medium text-right">{value}</span>
  </div>
);

const TRANSPORT_LABELS: Record<string, string> = {
  petrol_car: "Petrol Car",
  diesel_car: "Diesel Car",
  cng_car: "CNG Car",
  ev_car: "Electric Car",
  two_wheeler_petrol: "Two-Wheeler (Petrol)",
  two_wheeler_ev: "Electric Two-Wheeler",
  bus: "City Bus",
  metro: "Metro Rail",
  train: "Local Train",
  auto_rickshaw: "Auto-Rickshaw",
  cycling: "Bicycle",
  walking: "Walking",
};

const DIET_LABELS: Record<string, string> = {
  vegan: "Vegan",
  vegetarian: "Vegetarian",
  eggetarian: "Eggetarian",
  non_vegetarian: "Non-Vegetarian",
};

interface ReviewStepProps {
  draft: FormDraft;
  onEdit: (step: FormStep) => void;
}

export const ReviewStep: React.FC<ReviewStepProps> = ({ draft, onEdit }) => {
  const t = draft.transport;
  const e = draft.electricity;
  const d = draft.diet;
  const tr = draft.travel;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold font-heading text-foreground mb-0.5 flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-500" />
          Review your answers
        </h2>
        <p className="text-sm text-muted-foreground">
          Check everything looks right before we calculate your footprint. You can edit any section.
        </p>
      </div>

      <ReviewSection title="🚗 Transport" step="transport" onEdit={onEdit}>
        <ReviewRow
          label="Primary mode"
          value={TRANSPORT_LABELS[t.primaryMode ?? ""] ?? "Not set"}
        />
        <ReviewRow label="Daily distance" value={`${t.kmPerDay ?? 0} km/day`} />
        <ReviewRow label="Commute days" value={`${t.daysPerWeek ?? 0} days/week`} />
        {(t.carpoolOccupancy ?? 1) > 1 && (
          <ReviewRow label="Carpool occupancy" value={`${t.carpoolOccupancy} people`} />
        )}
      </ReviewSection>

      <ReviewSection title="⚡ Home Energy" step="electricity" onEdit={onEdit}>
        <ReviewRow label="Monthly usage" value={`${e.monthlyKWh ?? 0} kWh/month`} />
        <ReviewRow label="Household size" value={`${e.householdSize ?? 1} people`} />
        <ReviewRow label="Rooftop solar" value={e.hasSolar ? `Yes (${e.solarSharePercent ?? 0}% share)` : "No"} />
        <ReviewRow label="LED lighting" value={`${e.ledSharePercent ?? 0}%`} />
      </ReviewSection>

      <ReviewSection title="🥗 Diet" step="diet" onEdit={onEdit}>
        <ReviewRow label="Diet type" value={DIET_LABELS[d.type ?? ""] ?? "Not set"} />
        {(d.meatMealsPerWeek ?? 0) > 0 && (
          <ReviewRow label="Meat/egg meals" value={`${d.meatMealsPerWeek} meals/week`} />
        )}
      </ReviewSection>

      <ReviewSection title="✈️ Travel" step="travel" onEdit={onEdit}>
        <ReviewRow
          label="Domestic flights"
          value={`${tr.shortHaulFlightsPerYear ?? 0} one-way/year`}
        />
        <ReviewRow
          label="International flights"
          value={`${tr.longHaulFlightsPerYear ?? 0} one-way/year`}
        />
        <ReviewRow label="Train travel" value={`${(tr.trainKmPerYear ?? 0).toLocaleString("en-IN")} km/year`} />
      </ReviewSection>

      <div className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-4">
        <span className="text-xl" aria-hidden="true">🌍</span>
        <p className="text-sm text-muted-foreground leading-relaxed">
          All emission factors are sourced from <strong>IPCC, CEA, ICCT, and peer-reviewed literature</strong>.
          Your data stays in your browser — nothing is sent to any server.
        </p>
      </div>
    </div>
  );
};
