import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  id: string;
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: StepperStep[];
  currentStepIndex: number;
  onStepClick?: (stepIndex: number) => void;
  allowStepClick?: boolean;
}

export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      steps,
      currentStepIndex,
      onStepClick,
      allowStepClick = false,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <nav aria-label="Progress Stepper" ref={ref} className={cn("w-full py-4", className)} {...props}>
        <ol className="flex items-center justify-between w-full">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isUpcoming = index > currentStepIndex;
            const Icon = step.icon;

            const isClickable = allowStepClick && (isCompleted || isCurrent) && onStepClick;

            return (
              <li
                key={step.id}
                className={cn(
                  "relative flex flex-1 items-center",
                  index === steps.length - 1 ? "flex-none" : ""
                )}
                aria-current={isCurrent ? "step" : undefined}
              >
                <div
                  role={isClickable ? "button" : undefined}
                  tabIndex={isClickable ? 0 : undefined}
                  onClick={() => isClickable && onStepClick(index)}
                  onKeyDown={(e) => {
                    if (isClickable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onStepClick(index);
                    }
                  }}
                  className={cn(
                    "group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-1 transition-all",
                    isClickable ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  {/* Step circle */}
                  <div
                    className={cn(
                      "flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-semibold transition-all duration-300",
                      isCompleted &&
                        "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500",
                      isCurrent &&
                        "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-4 ring-emerald-500/20 shadow-[0_0_15px_rgba(163,230,53,0.3)]",
                      isUpcoming && "border-border bg-muted/50 text-muted-foreground"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                    ) : Icon ? (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>

                  {/* Step Title */}
                  <div className="mt-2 hidden sm:block">
                    <span
                      className={cn(
                        "text-xs font-medium tracking-tight block transition-colors",
                        isCurrent && "text-emerald-600 dark:text-emerald-400 font-bold",
                        isCompleted && "text-foreground",
                        isUpcoming && "text-muted-foreground"
                      )}
                    >
                      {step.title}
                    </span>
                    {step.description && (
                      <span className="text-[10px] text-muted-foreground hidden md:block">
                        {step.description}
                      </span>
                    )}
                  </div>
                </div>

                {/* Connecting track line */}
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "h-0.5 w-full mx-2 sm:mx-4 transition-colors duration-300 rounded",
                      index < currentStepIndex
                        ? "bg-emerald-600 dark:bg-emerald-500"
                        : "bg-border/60"
                    )}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
);

Stepper.displayName = "Stepper";
