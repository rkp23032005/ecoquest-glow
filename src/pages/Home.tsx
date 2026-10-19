import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AWARENESS_FACTS } from "@/data/awarenessFacts";
import {
  ArrowRight,
  Sparkles,
  Calculator,
  Sliders,
  Compass,
  Flame,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Zap,
  TrendingDown,
} from "lucide-react";

export const Home: React.FC = () => {
  return (
    <div className="space-y-16 py-6 sm:py-10 max-w-5xl mx-auto">
      {/* 1. HERO SECTION */}
      <section className="text-center space-y-6 max-w-3xl mx-auto relative">
        {/* Glow ambient background aura */}
        <div
          className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 bg-emerald-500/15 dark:bg-emerald-500/20 blur-3xl rounded-full pointer-events-none"
          aria-hidden="true"
        />

        {/* Hero Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold backdrop-blur-sm shadow-sm">
          <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse" />
          <span>India-Calibrated Carbon Intelligence</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold font-heading text-foreground tracking-tight leading-[1.15]">
          Measure, Simulate & <br />
          <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 bg-clip-text text-transparent">
            Ignite Your Climate Glow
          </span>
        </h1>

        {/* One-Line Value Proposition */}
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Personal carbon footprint calculator and what-if lifestyle simulator calibrated specifically for Indian homes, commutes, and diets.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
          <Button
            asChild
            size="lg"
            variant="glow"
            className="w-full sm:w-auto font-bold text-sm shadow-lg hover:scale-105 transition-transform"
          >
            <Link to="/calculator" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span>Calculate Your Footprint</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full sm:w-auto border-border/80 text-sm font-semibold hover:bg-muted/50"
          >
            <Link to="/simulator" className="flex items-center gap-2">
              <Sliders className="h-4 w-4" />
              <span>Try What-If Simulator</span>
            </Link>
          </Button>
        </div>

        {/* Trust Chips */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 pt-4 text-[11px] sm:text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>100% In-Browser Private</span>
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>CEA 2023 Grid Factors</span>
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>Zero Sign-Up Required</span>
          </span>
        </div>
      </section>

      {/* 2. HOW IT WORKS (3 STEPS) */}
      <section className="space-y-6 pt-4">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
            How EcoQuest Glow Works
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            A simple 3-step loop from awareness to personal climate action.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm p-6 relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <Calculator className="h-5 w-5" />
                </div>
                <Badge variant="outline" className="text-[10px] font-bold">Step 1</Badge>
              </div>
              <h3 className="font-bold text-lg font-heading text-foreground">
                1. Calculate in 60s
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enter your commute, electricity units, diet, and flights. We apply official CEA grid intensities and Indian vehicular emission factors.
              </p>
            </div>
          </Card>

          {/* Step 2 */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm p-6 relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-600 dark:text-lime-400 flex items-center justify-center font-bold">
                  <Sliders className="h-5 w-5" />
                </div>
                <Badge variant="outline" className="text-[10px] font-bold">Step 2</Badge>
              </div>
              <h3 className="font-bold text-lg font-heading text-foreground">
                2. Simulate Levers
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Tweak interactive sliders — test rooftop solar, switching to the metro, or vegetarian days. See exact kg-CO₂ and rupee savings instantly.
              </p>
            </div>
          </Card>

          {/* Step 3 */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm p-6 relative overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Flame className="h-5 w-5" />
                </div>
                <Badge variant="outline" className="text-[10px] font-bold">Step 3</Badge>
              </div>
              <h3 className="font-bold text-lg font-heading text-foreground">
                3. Ignite Your Glow
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete verified quests, maintain your streak, and watch your Glow Meter brighten from Ember to Spark, Radiant, and Luminous.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* 3. AWARENESS FACTS (Did You Know?) */}
      <section className="space-y-6 pt-4">
        <div className="text-center space-y-1">
          <Badge variant="glow" className="text-[10px] px-2.5 py-0.5">
            Verified Indian Climate Insights
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
            Did You Know?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Key empirical facts behind India's energy transition and personal decarbonization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {AWARENESS_FACTS.slice(0, 3).map((fact) => (
            <Card
              key={fact.id}
              className="border-border/60 bg-card/60 backdrop-blur-sm p-4 space-y-2 flex flex-col justify-between hover:border-border transition-all"
            >
              <div className="space-y-1.5">
                <Badge variant="outline" className="text-[10px] uppercase font-bold text-muted-foreground">
                  {fact.category}
                </Badge>
                <h4 className="text-sm font-bold text-foreground">{fact.headline}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{fact.fact}</p>
              </div>
              <div className="pt-2 border-t border-border/30 text-[10px] text-muted-foreground flex items-center justify-between">
                <span>{fact.source} ({fact.year})</span>
                {fact.sourceUrl && (
                  <a
                    href={fact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Source</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. BOTTOM FINAL CTA BANNER */}
      <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-card to-lime-500/15 p-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2 max-w-xl">
          <h3 className="text-2xl font-bold font-heading text-foreground">
            Ready to find out your annual footprint?
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Takes under 60 seconds with our quick-fill defaults. Compare your habits with Indian and Paris 1.5°C targets.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <Button asChild variant="glow" size="lg" className="font-bold text-sm shadow-md">
            <Link to="/calculator" className="flex items-center gap-2">
              <span>Start Calculator</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
