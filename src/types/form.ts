import { UserHabits, TransportHabits, ElectricityHabits, DietHabits, TravelHabits } from "@/types";

/**
 * The draft form state uses mutable (non-readonly) versions of the habits,
 * with all fields optional so the form can start empty and fill in progressively.
 */
export type TransportDraft = Partial<Omit<TransportHabits, "carpoolOccupancy">> & {
  carpoolOccupancy?: number;
};

export type ElectricityDraft = Partial<ElectricityHabits>;

export type DietDraft = Partial<DietHabits>;

export type TravelDraft = Partial<TravelHabits>;

export interface FormDraft {
  transport: TransportDraft;
  electricity: ElectricityDraft;
  diet: DietDraft;
  travel: TravelDraft;
}

export type FormStep = "transport" | "electricity" | "diet" | "travel" | "review";

export const FORM_STEPS: FormStep[] = ["transport", "electricity", "diet", "travel", "review"];

export const STEP_LABELS: Record<FormStep, string> = {
  transport: "Transport",
  electricity: "Home Energy",
  diet: "Diet",
  travel: "Travel",
  review: "Review",
};

export const STEP_DESCRIPTIONS: Record<FormStep, string> = {
  transport: "How do you get around every day?",
  electricity: "Electricity & energy at home",
  diet: "What's on your plate?",
  travel: "Flights & long-distance travel",
  review: "Confirm and calculate",
};

/** Sensible defaults for an average Indian urban household */
export const INDIAN_AVERAGE_DEFAULTS: FormDraft = {
  transport: {
    primaryMode: "two_wheeler_petrol",
    kmPerDay: 20,
    daysPerWeek: 5,
    carpoolOccupancy: 1,
  },
  electricity: {
    monthlyKWh: 200,
    householdSize: 4,
    hasSolar: false,
    solarSharePercent: 0,
    ledSharePercent: 70,
  },
  diet: {
    type: "non_vegetarian",
    meatMealsPerWeek: 3,
  },
  travel: {
    shortHaulFlightsPerYear: 2,
    longHaulFlightsPerYear: 0,
    trainKmPerYear: 1500,
  },
};

/** Empty form draft for fresh start */
export const EMPTY_DRAFT: FormDraft = {
  transport: {},
  electricity: {},
  diet: {},
  travel: {},
};

/** Per-step field validation returning string errors, empty object = valid */
export type StepErrors = Partial<Record<string, string>>;

export function validateTransportStep(d: TransportDraft): StepErrors {
  const errs: StepErrors = {};
  if (!d.primaryMode) errs.primaryMode = "Please select your primary mode of transport.";
  if (d.kmPerDay === undefined || d.kmPerDay === null)
    errs.kmPerDay = "Enter your daily commute distance.";
  else if (d.kmPerDay < 0) errs.kmPerDay = "Distance cannot be negative.";
  else if (d.kmPerDay > 500) errs.kmPerDay = "Distance exceeds 500 km/day — please double-check.";
  if (d.daysPerWeek === undefined || d.daysPerWeek === null)
    errs.daysPerWeek = "Select how many days per week you commute.";
  else if (d.daysPerWeek < 0 || d.daysPerWeek > 7)
    errs.daysPerWeek = "Days per week must be between 0 and 7.";
  return errs;
}

export function validateElectricityStep(d: ElectricityDraft): StepErrors {
  const errs: StepErrors = {};
  if (d.monthlyKWh === undefined || d.monthlyKWh === null)
    errs.monthlyKWh = "Enter your monthly electricity consumption.";
  else if (d.monthlyKWh < 0) errs.monthlyKWh = "kWh cannot be negative.";
  else if (d.monthlyKWh > 10000) errs.monthlyKWh = "Value seems too high — please check your bill.";
  if (!d.householdSize || d.householdSize < 1)
    errs.householdSize = "At least 1 person must be in the household.";
  if (typeof d.hasSolar !== "boolean") errs.hasSolar = "Please indicate if you have solar panels.";
  if (d.ledSharePercent === undefined || d.ledSharePercent === null)
    errs.ledSharePercent = "Specify your LED lighting percentage.";
  return errs;
}

export function validateDietStep(d: DietDraft): StepErrors {
  const errs: StepErrors = {};
  if (!d.type) errs.type = "Please select your diet type.";
  if (d.meatMealsPerWeek === undefined || d.meatMealsPerWeek === null)
    errs.meatMealsPerWeek = "Enter number of meat meals per week (enter 0 if none).";
  else if (d.meatMealsPerWeek < 0) errs.meatMealsPerWeek = "Cannot be negative.";
  return errs;
}

export function validateTravelStep(d: TravelDraft): StepErrors {
  const errs: StepErrors = {};
  if (d.shortHaulFlightsPerYear === undefined || d.shortHaulFlightsPerYear === null)
    errs.shortHaulFlightsPerYear = "Enter number of domestic / short-haul flights (0 if none).";
  else if (d.shortHaulFlightsPerYear < 0) errs.shortHaulFlightsPerYear = "Cannot be negative.";
  if (d.longHaulFlightsPerYear === undefined || d.longHaulFlightsPerYear === null)
    errs.longHaulFlightsPerYear = "Enter number of international / long-haul flights (0 if none).";
  else if (d.longHaulFlightsPerYear < 0) errs.longHaulFlightsPerYear = "Cannot be negative.";
  if (d.trainKmPerYear === undefined || d.trainKmPerYear === null)
    errs.trainKmPerYear = "Enter km of inter-city train travel per year (0 if none).";
  else if (d.trainKmPerYear < 0) errs.trainKmPerYear = "Cannot be negative.";
  return errs;
}

export function getStepErrors(step: FormStep, draft: FormDraft): StepErrors {
  switch (step) {
    case "transport":
      return validateTransportStep(draft.transport);
    case "electricity":
      return validateElectricityStep(draft.electricity);
    case "diet":
      return validateDietStep(draft.diet);
    case "travel":
      return validateTravelStep(draft.travel);
    case "review":
      return {};
  }
}

/** Convert a completed FormDraft to a valid UserHabits — only call after full validation. */
export function draftToHabits(draft: FormDraft): UserHabits {
  const t = draft.transport;
  const e = draft.electricity;
  const d = draft.diet;
  const tr = draft.travel;

  return {
    transport: {
      primaryMode: t.primaryMode!,
      kmPerDay: t.kmPerDay!,
      daysPerWeek: t.daysPerWeek!,
      carpoolOccupancy: t.carpoolOccupancy,
    },
    electricity: {
      monthlyKWh: e.monthlyKWh!,
      householdSize: e.householdSize!,
      hasSolar: e.hasSolar!,
      solarSharePercent: e.solarSharePercent,
      ledSharePercent: e.ledSharePercent!,
    },
    diet: {
      type: d.type!,
      meatMealsPerWeek: d.meatMealsPerWeek!,
    },
    travel: {
      shortHaulFlightsPerYear: tr.shortHaulFlightsPerYear!,
      longHaulFlightsPerYear: tr.longHaulFlightsPerYear!,
      trainKmPerYear: tr.trainKmPerYear!,
    },
  };
}

/** Check if the draft is complete enough to convert to UserHabits */
export function isDraftComplete(draft: FormDraft): boolean {
  return (
    Object.keys(validateTransportStep(draft.transport)).length === 0 &&
    Object.keys(validateElectricityStep(draft.electricity)).length === 0 &&
    Object.keys(validateDietStep(draft.diet)).length === 0 &&
    Object.keys(validateTravelStep(draft.travel)).length === 0
  );
}
