import React, { useState } from "react";
import {
  Sparkles,
  Leaf,
  Zap,
  Car,
  Utensils,
  Plane,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SliderInput } from "@/components/ui/slider-input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Stepper, StepperStep } from "@/components/ui/stepper";
import { SimpleTooltip } from "@/components/ui/simple-tooltip";
import { EmptyState } from "@/components/ui/empty-state";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useTheme } from "@/hooks/useTheme";

export const DevShowcase: React.FC = () => {
  const { theme } = useTheme();

  // State for interactive primitives
  const [sliderVal1, setSliderVal1] = useState(25);
  const [sliderVal2, setSliderVal2] = useState(250);
  const [progressVal, setProgressVal] = useState(65);
  const [toggleVal, setToggleVal] = useState("daily");
  const [currentStep, setCurrentStep] = useState(1);

  const steps: StepperStep[] = [
    { id: "transport", title: "Transport", description: "Commute & transit", icon: Car },
    { id: "electricity", title: "Power", description: "Grid & solar", icon: Zap },
    { id: "diet", title: "Diet", description: "Food habits", icon: Utensils },
    { id: "travel", title: "Travel", description: "Flights & trains", icon: Plane },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Design System & Primitive Showcase</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
            EcoQuest Component Library
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visual QA testbed for all reusable UI primitives in light and dark mode.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">Current: {theme}</span>
          <ThemeToggle className="border border-border/60" />
        </div>
      </div>

      {/* 1. Color Palette & Typography */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground flex items-center gap-2">
          <Leaf className="h-5 w-5 text-emerald-500" />
          <span>1. Color Palette & Typography</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-4 rounded-xl bg-primary text-primary-foreground space-y-1 shadow-sm">
            <div className="text-xs font-mono opacity-80">Primary</div>
            <div className="text-sm font-bold font-heading">Forest Green</div>
          </div>
          <div className="p-4 rounded-xl bg-secondary text-secondary-foreground space-y-1 shadow-sm border border-border/50">
            <div className="text-xs font-mono opacity-80">Secondary</div>
            <div className="text-sm font-bold font-heading">Soft Mint</div>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 text-emerald-950 space-y-1 shadow-glow font-semibold">
            <div className="text-xs font-mono opacity-80">Accent / Glow</div>
            <div className="text-sm font-bold font-heading">Luminous Lime</div>
          </div>
          <div className="p-4 rounded-xl bg-card text-card-foreground border border-border space-y-1 shadow-sm">
            <div className="text-xs font-mono opacity-80">Surface</div>
            <div className="text-sm font-bold font-heading">Card / Sand</div>
          </div>
          <div className="p-4 rounded-xl bg-muted text-muted-foreground space-y-1">
            <div className="text-xs font-mono opacity-80">Muted</div>
            <div className="text-sm font-bold font-heading">Subtle Shade</div>
          </div>
        </div>
      </section>

      {/* 2. Buttons */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">2. Button Variants & Sizes</h2>
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
          <CardContent className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="default">Primary Default</Button>
              <Button variant="glow">
                <Sparkles className="h-4 w-4" />
                Luminous Glow
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
            </div>

            <div className="border-t border-border/40 pt-4 flex flex-wrap items-center gap-3">
              <Button size="sm" variant="glow">Small Button</Button>
              <Button size="default" variant="glow">Default Size</Button>
              <Button size="lg" variant="glow">Large Action</Button>
              <Button size="icon" variant="outline" aria-label="Refresh">
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button disabled variant="glow">Disabled State</Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 3. Badges */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">3. Badges & Tags</h2>
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
          <CardContent className="pt-6 flex flex-wrap items-center gap-3">
            <Badge variant="default">Default Primary</Badge>
            <Badge variant="glow">
              <Sparkles className="h-3 w-3" />
              Luminous Glow
            </Badge>
            <Badge variant="success">
              <CheckCircle className="h-3 w-3" />
              Below Paris Target
            </Badge>
            <Badge variant="warning">
              <AlertTriangle className="h-3 w-3" />
              Moderate Footprint
            </Badge>
            <Badge variant="secondary">Secondary Tag</Badge>
            <Badge variant="outline">Outline Tag</Badge>
            <Badge variant="destructive">High Carbon</Badge>
          </CardContent>
        </Card>
      </section>

      {/* 4. Progress Bars */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">4. Progress Bar System</h2>
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
          <CardContent className="pt-6 space-y-6">
            <ProgressBar
              value={progressVal}
              label="Glow Level Progress"
              showValue
              unit="%"
              variant="glow"
              glow
            />
            <ProgressBar
              value={82}
              label="Rooftop Solar Displacement"
              showValue
              unit="%"
              variant="eco"
              size="sm"
            />
            <ProgressBar
              value={45}
              max={150}
              label="Annual Paris Target Cap"
              showValue
              unit="kg"
              variant="default"
              size="lg"
            />

            <div className="pt-2 flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Adjust Demo:</span>
              <Button size="sm" variant="outline" onClick={() => setProgressVal(Math.max(0, progressVal - 15))}>
                -15%
              </Button>
              <Button size="sm" variant="outline" onClick={() => setProgressVal(Math.min(100, progressVal + 15))}>
                +15%
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 5. SliderInput */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">5. Labelled SliderInput</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SliderInput
            label="Daily Commute Distance"
            description="Round trip daily travel for work or college"
            value={sliderVal1}
            min={0}
            max={100}
            step={1}
            unit="km/day"
            onChange={setSliderVal1}
            glow
          />
          <SliderInput
            label="Monthly Electricity Bill"
            description="Average domestic consumption across all meters"
            value={sliderVal2}
            min={0}
            max={1000}
            step={10}
            unit="kWh"
            onChange={setSliderVal2}
          />
        </div>
      </section>

      {/* 6. Stepper */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">6. Accessible Stepper</h2>
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
          <CardContent className="pt-6 space-y-4">
            <Stepper
              steps={steps}
              currentStepIndex={currentStep}
              onStepClick={setCurrentStep}
              allowStepClick
            />
            <div className="flex justify-between items-center pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              >
                Previous Step
              </Button>
              <Button
                size="sm"
                variant="glow"
                disabled={currentStep === steps.length - 1}
                onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
              >
                Next Step
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 7. ToggleGroup & Tooltips */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">7. ToggleGroup & Tooltips</h2>
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
          <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Reporting Frequency Toggle
              </span>
              <ToggleGroup
                type="single"
                value={toggleVal}
                onValueChange={(val) => val && setToggleVal(val)}
                className="justify-start border border-border/60 p-1 rounded-xl bg-muted/40"
              >
                <ToggleGroupItem value="daily" aria-label="Daily view" className="text-xs px-3">
                  Daily
                </ToggleGroupItem>
                <ToggleGroupItem value="monthly" aria-label="Monthly view" className="text-xs px-3">
                  Monthly
                </ToggleGroupItem>
                <ToggleGroupItem value="yearly" aria-label="Yearly view" className="text-xs px-3">
                  Yearly
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="flex items-center gap-4">
              <SimpleTooltip content="Based on official CEA 2023 grid baseline data">
                <Button variant="outline" size="sm" className="gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Hover for Source Tooltip
                </Button>
              </SimpleTooltip>

              <SimpleTooltip content="Interactive help for Indian households">
                <Button variant="ghost" size="icon" aria-label="Help">
                  <HelpCircle className="h-5 w-5 text-muted-foreground" />
                </Button>
              </SimpleTooltip>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 8. Card Variations */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">8. Card Component Variations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-border/60 bg-card shadow-sm">
            <CardHeader>
              <CardTitle>Standard Elevation Card</CardTitle>
              <CardDescription>Clean border with muted backdrop</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Ideal for secondary metrics, form inputs, and informational panels.
            </CardContent>
            <CardFooter className="border-t border-border/40 pt-4 text-xs text-muted-foreground">
              Footer meta information
            </CardFooter>
          </Card>

          <Card className="border-emerald-500/40 bg-card/80 shadow-glow backdrop-blur-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-emerald-600 dark:text-emerald-400">
                  Glow-Accent Card
                </CardTitle>
                <Badge variant="glow">Active Quest</Badge>
              </div>
              <CardDescription>Highlighted card for milestones & simulators</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Highlighted with luminous radial borders and subtle pulse keyframes.
            </CardContent>
            <CardFooter className="border-t border-emerald-500/20 pt-4">
              <Button size="sm" variant="glow" className="w-full">
                Simulate Action
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* 9. EmptyState */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-heading text-foreground">9. EmptyState Component</h2>
        <EmptyState
          icon={Sparkles}
          title="No Quests Completed Yet"
          description="Take on your first climate action quest to log verified kg-CO₂ savings and ignite your Glow Meter."
          action={{
            label: "Explore Available Quests",
            href: "/quests",
            variant: "glow",
          }}
        />
      </section>
    </div>
  );
};

export default DevShowcase;
