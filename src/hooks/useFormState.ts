import { useCallback, useMemo } from "react";
import {
  FormDraft,
  FormStep,
  FORM_STEPS,
  EMPTY_DRAFT,
  INDIAN_AVERAGE_DEFAULTS,
  TransportDraft,
  ElectricityDraft,
  DietDraft,
  TravelDraft,
  StepErrors,
  getStepErrors,
  isDraftComplete,
  draftToHabits,
} from "@/types/form";
import { UserHabits } from "@/types";
import { useLocalStorage } from "./useLocalStorage";
import { calculateFootprint } from "@/lib/calculations";

const DRAFT_KEY = "ecoquest_form_draft";
const STEP_KEY = "ecoquest_form_step";

export interface UseFormStateReturn {
  // Current data
  draft: FormDraft;
  currentStep: FormStep;
  currentStepIndex: number;
  totalSteps: number;

  // Computed live estimate
  liveEstimateKg: number | null;

  // Errors for current step
  stepErrors: StepErrors;

  // Validation
  isCurrentStepValid: boolean;
  isDraftComplete: boolean;

  // Navigation
  canGoNext: boolean;
  canGoBack: boolean;
  goNext: () => void;
  goBack: () => void;
  goToStep: (step: FormStep) => void;

  // Update handlers
  updateTransport: (changes: Partial<TransportDraft>) => void;
  updateElectricity: (changes: Partial<ElectricityDraft>) => void;
  updateDiet: (changes: Partial<DietDraft>) => void;
  updateTravel: (changes: Partial<TravelDraft>) => void;

  // Utilities
  useIndianDefaults: () => void;
  resetForm: () => void;
  getCompletedHabits: () => UserHabits | null;
}

export function useFormState(): UseFormStateReturn {
  const [draft, setDraft, clearDraft] = useLocalStorage<FormDraft>(DRAFT_KEY, EMPTY_DRAFT);
  const [currentStep, setCurrentStep, clearStep] = useLocalStorage<FormStep>(STEP_KEY, "transport");

  const currentStepIndex = FORM_STEPS.indexOf(currentStep);
  const totalSteps = FORM_STEPS.length;

  // Live estimate from partial draft using safe defaults for missing fields
  const liveEstimateKg = useMemo((): number | null => {
    try {
      // Merge partial draft with defaults to always produce a calculable habits object
      const merged: FormDraft = {
        transport: { ...INDIAN_AVERAGE_DEFAULTS.transport, ...draft.transport },
        electricity: { ...INDIAN_AVERAGE_DEFAULTS.electricity, ...draft.electricity },
        diet: { ...INDIAN_AVERAGE_DEFAULTS.diet, ...draft.diet },
        travel: { ...INDIAN_AVERAGE_DEFAULTS.travel, ...draft.travel },
      };
      const habits = draftToHabits(merged);
      const result = calculateFootprint(habits);
      return result.totalKgPerYear;
    } catch {
      return null;
    }
  }, [draft]);

  // Per-step validation
  const stepErrors = useMemo(
    (): StepErrors => getStepErrors(currentStep, draft),
    [currentStep, draft]
  );

  const isCurrentStepValid = useMemo(
    () => Object.keys(stepErrors).length === 0,
    [stepErrors]
  );

  const complete = useMemo(() => isDraftComplete(draft), [draft]);

  // Navigation
  const canGoNext = currentStep !== "review" && isCurrentStepValid;
  const canGoBack = currentStepIndex > 0;

  const goNext = useCallback((): void => {
    if (!canGoNext) return;
    const nextStep = FORM_STEPS[currentStepIndex + 1];
    if (nextStep) setCurrentStep(nextStep);
  }, [canGoNext, currentStepIndex, setCurrentStep]);

  const goBack = useCallback((): void => {
    if (!canGoBack) return;
    const prevStep = FORM_STEPS[currentStepIndex - 1];
    if (prevStep) setCurrentStep(prevStep);
  }, [canGoBack, currentStepIndex, setCurrentStep]);

  const goToStep = useCallback(
    (step: FormStep): void => {
      setCurrentStep(step);
    },
    [setCurrentStep]
  );

  // Draft updaters — merge not replace so partial fills are preserved
  const updateTransport = useCallback(
    (changes: Partial<TransportDraft>): void => {
      setDraft((prev) => ({ ...prev, transport: { ...prev.transport, ...changes } }));
    },
    [setDraft]
  );

  const updateElectricity = useCallback(
    (changes: Partial<ElectricityDraft>): void => {
      setDraft((prev) => ({ ...prev, electricity: { ...prev.electricity, ...changes } }));
    },
    [setDraft]
  );

  const updateDiet = useCallback(
    (changes: Partial<DietDraft>): void => {
      setDraft((prev) => ({ ...prev, diet: { ...prev.diet, ...changes } }));
    },
    [setDraft]
  );

  const updateTravel = useCallback(
    (changes: Partial<TravelDraft>): void => {
      setDraft((prev) => ({ ...prev, travel: { ...prev.travel, ...changes } }));
    },
    [setDraft]
  );

  const useIndianDefaults = useCallback((): void => {
    setDraft(INDIAN_AVERAGE_DEFAULTS);
    setCurrentStep("transport");
  }, [setDraft, setCurrentStep]);

  const resetForm = useCallback((): void => {
    clearDraft();
    clearStep();
  }, [clearDraft, clearStep]);

  const getCompletedHabits = useCallback((): UserHabits | null => {
    if (!complete) return null;
    try {
      return draftToHabits(draft);
    } catch {
      return null;
    }
  }, [complete, draft]);

  return {
    draft,
    currentStep,
    currentStepIndex,
    totalSteps,
    liveEstimateKg,
    stepErrors,
    isCurrentStepValid,
    isDraftComplete: complete,
    canGoNext,
    canGoBack,
    goNext,
    goBack,
    goToStep,
    updateTransport,
    updateElectricity,
    updateDiet,
    updateTravel,
    useIndianDefaults,
    resetForm,
    getCompletedHabits,
  };
}
