import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, RefreshCw, Zap, ChevronRight } from "lucide-react";
import { useFormState } from "@/hooks/useFormState";
import { FORM_STEPS, STEP_LABELS, STEP_DESCRIPTIONS, FormStep } from "@/types/form";
import { TransportStep } from "@/components/footprint/TransportStep";
import { ElectricityStep } from "@/components/footprint/ElectricityStep";
import { DietStep } from "@/components/footprint/DietStep";
import { TravelStep } from "@/components/footprint/TravelStep";
import { ReviewStep } from "@/components/footprint/ReviewStep";
import { LiveEstimateBar } from "@/components/footprint/LiveEstimateBar";
import { cn } from "@/lib/utils";

const STEP_EMOJIS: Record<FormStep, string> = {
  transport: "🚗",
  electricity: "⚡",
  diet: "🥗",
  travel: "✈️",
  review: "✅",
};

export const Calculator: React.FC = () => {
  const navigate = useNavigate();
  const {
    draft,
    currentStep,
    currentStepIndex,
    totalSteps,
    liveEstimateKg,
    stepErrors,
    isCurrentStepValid,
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
    isDraftComplete,
  } = useFormState();

  // Only show validation messages once user tries to go next
  const [showValidation, setShowValidation] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const stepContainerRef = React.useRef<HTMLDivElement>(null);

  // Manage focus on step transition
  React.useEffect(() => {
    if (stepContainerRef.current) {
      stepContainerRef.current.focus();
    }
  }, [currentStep]);

  const handleNext = (): void => {
    if (!isCurrentStepValid) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);
    goNext();
  };

  const handleBack = (): void => {
    setShowValidation(false);
    goBack();
  };

  const handleCalculate = (): void => {
    const habits = getCompletedHabits();
    if (!habits) {
      setShowValidation(true);
      return;
    }
    // Store result and navigate
    localStorage.setItem("ecoquest_result_habits", JSON.stringify(habits));
    navigate("/results");
  };

  const handleQuickFill = (): void => {
    useIndianDefaults();
    setShowValidation(false);
  };

  const handleReset = (): void => {
    setIsResetting(true);
    setTimeout(() => {
      resetForm();
      setShowValidation(false);
      setIsResetting(false);
    }, 300);
  };

  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  const renderStep = (): React.ReactNode => {
    switch (currentStep) {
      case "transport":
        return (
          <TransportStep
            draft={draft.transport}
            errors={stepErrors}
            onChange={updateTransport}
            showValidation={showValidation}
          />
        );
      case "electricity":
        return (
          <ElectricityStep
            draft={draft.electricity}
            errors={stepErrors}
            onChange={updateElectricity}
            showValidation={showValidation}
          />
        );
      case "diet":
        return (
          <DietStep
            draft={draft.diet}
            errors={stepErrors}
            onChange={updateDiet}
            showValidation={showValidation}
          />
        );
      case "travel":
        return (
          <TravelStep
            draft={draft.travel}
            errors={stepErrors}
            onChange={updateTravel}
            showValidation={showValidation}
          />
        );
      case "review":
        return <ReviewStep draft={draft} onEdit={goToStep} />;
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Carbon Footprint Calculator
            </div>
            <h1 className="text-3xl font-bold font-heading text-foreground">
              Know your impact 🌍
            </h1>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Answer 4 quick sections. Your data stays on your device — nothing is sent anywhere.
            </p>
          </div>

          {/* Quick fill button */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleQuickFill}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10",
                "text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20",
                "transition-all duration-150"
              )}
              title="Fill all fields with average Indian household values for a quick demo"
            >
              <Zap className="h-4 w-4" />
              Use average Indian household
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={isResetting}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border/60 text-xs text-muted-foreground hover:text-foreground hover:border-border transition-all"
              aria-label="Reset all answers"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isResetting && "animate-spin")} />
              Reset
            </button>
          </div>

          {/* Progress bar + step tabs */}
          <div className="space-y-3">
            {/* Progress bar */}
            <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-lime-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
                role="progressbar"
                aria-valuenow={currentStepIndex + 1}
                aria-valuemin={1}
                aria-valuemax={totalSteps}
                aria-label={`Step ${currentStepIndex + 1} of ${totalSteps}`}
              />
            </div>

            {/* Step tabs */}
            <nav aria-label="Questionnaire steps">
              <ol className="flex items-center gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                {FORM_STEPS.map((step, idx) => {
                  const isActive = step === currentStep;
                  const isDone = idx < currentStepIndex;
                  const isClickable = idx <= currentStepIndex;
                  return (
                    <li key={step} className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => isClickable && goToStep(step)}
                        disabled={!isClickable}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200",
                          isActive
                            ? "bg-emerald-500 text-white shadow-[0_0_12px_rgba(163,230,53,0.35)]"
                            : isDone
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 cursor-pointer"
                            : "bg-muted/60 text-muted-foreground cursor-not-allowed"
                        )}
                        aria-current={isActive ? "step" : undefined}
                        aria-label={`${STEP_LABELS[step]} step${isDone ? " (completed)" : ""}`}
                      >
                        <span aria-hidden="true">{STEP_EMOJIS[step]}</span>
                        <span className="hidden sm:inline">{STEP_LABELS[step]}</span>
                      </button>
                      {idx < FORM_STEPS.length - 1 && (
                        <ChevronRight className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          {/* Live estimate */}
          <LiveEstimateBar estimateKg={liveEstimateKg} />

          {/* Step description */}
          <div className="text-xs text-muted-foreground text-center">
            Step {currentStepIndex + 1} of {totalSteps} — {STEP_DESCRIPTIONS[currentStep]}
          </div>

          {/* Form card */}
          <div
            ref={stepContainerRef}
            tabIndex={-1}
            aria-label={`${STEP_LABELS[currentStep]}: ${STEP_DESCRIPTIONS[currentStep]}`}
            className={cn(
              "rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm shadow-lg p-6 sm:p-8 transition-all duration-300 focus:outline-none",
              isResetting && "opacity-0 scale-95"
            )}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (currentStep === "review") {
                  handleCalculate();
                } else {
                  handleNext();
                }
              }}
              noValidate
            >
              {renderStep()}

              {/* Navigation */}
              <div className={cn(
                "flex items-center mt-8 pt-6 border-t border-border/40",
                canGoBack ? "justify-between" : "justify-end"
              )}>
                {canGoBack && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border/70 bg-card text-sm font-semibold text-foreground hover:bg-muted/50 transition-all duration-150"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                )}

                {currentStep !== "review" ? (
                  <button
                    type="submit"
                    className={cn(
                      "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                      "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md hover:shadow-[0_0_18px_rgba(163,230,53,0.35)]",
                      !isCurrentStepValid && showValidation && "opacity-70"
                    )}
                    aria-disabled={!isCurrentStepValid && showValidation}
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!isDraftComplete}
                    className={cn(
                      "flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold transition-all duration-200",
                      isDraftComplete
                        ? "bg-gradient-to-r from-emerald-600 to-lime-500 text-white shadow-lg hover:shadow-[0_0_24px_rgba(163,230,53,0.5)] hover:scale-105"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                  >
                    <span>Calculate my footprint</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Methodology note */}
          <p className="text-center text-xs text-muted-foreground">
            Emission factors sourced from IPCC AR6, CEA 2023, ICCT India, and FAOSTAT.{" "}
            <a href="/methodology" className="underline underline-offset-2 hover:text-foreground">
              View methodology
            </a>
          </p>
      </div>
    </div>
  );
};

export default Calculator;
