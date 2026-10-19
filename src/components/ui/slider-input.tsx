import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderInputProps {
  id?: string;
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  unitPosition?: "suffix" | "prefix";
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
  glow?: boolean;
}

export const SliderInput = React.forwardRef<HTMLDivElement, SliderInputProps>(
  (
    {
      id,
      label,
      description,
      value,
      min,
      max,
      step = 1,
      unit,
      unitPosition = "suffix",
      onChange,
      disabled = false,
      className,
      glow = false,
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    const formattedValue =
      unitPosition === "prefix"
        ? `${unit} ${new Intl.NumberFormat("en-IN").format(value)}`
        : `${new Intl.NumberFormat("en-IN").format(value)} ${unit}`;

    return (
      <div
        ref={ref}
        className={cn(
          "space-y-3 rounded-xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm transition-all duration-200 hover:border-emerald-500/30",
          glow && "shadow-[0_0_15px_rgba(163,230,53,0.15)] border-emerald-500/40",
          disabled && "opacity-60 pointer-events-none",
          className
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <label
              htmlFor={inputId}
              className="text-sm font-semibold tracking-tight text-foreground cursor-pointer"
            >
              {label}
            </label>
            {description && (
              <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
            )}
          </div>
          <div className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-sm font-semibold">
            {formattedValue}
          </div>
        </div>

        <div className="pt-2">
          <SliderPrimitive.Root
            id={inputId}
            value={[value]}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onValueChange={(vals) => {
              if (vals[0] !== undefined) {
                onChange(vals[0]);
              }
            }}
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={formattedValue}
            className="relative flex w-full touch-none select-none items-center cursor-pointer"
          >
            <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-muted">
              <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-emerald-600 to-emerald-400 dark:from-emerald-500 dark:to-lime-400" />
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              className={cn(
                "block h-5 w-5 rounded-full border-2 border-primary bg-background shadow-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none",
                glow && "border-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.5)]"
              )}
            />
          </SliderPrimitive.Root>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-1">
          <span>
            {min} {unit}
          </span>
          <span>
            {max} {unit}
          </span>
        </div>
      </div>
    );
  }
);

SliderInput.displayName = "SliderInput";
