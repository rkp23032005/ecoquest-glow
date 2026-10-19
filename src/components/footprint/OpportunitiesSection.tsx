import React from "react";
import { Link } from "react-router-dom";
import { Opportunity } from "@/lib/opportunities";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingDown, ArrowRight, Car, Zap, Salad, Plane } from "lucide-react";
import { Category } from "@/types";

interface OpportunitiesSectionProps {
  opportunities: Opportunity[];
}

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ className?: string }>> = {
  transport: Car,
  electricity: Zap,
  diet: Salad,
  travel: Plane,
};

const CATEGORY_COLORS: Record<Category, string> = {
  transport: "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  electricity: "border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10",
  diet: "border-lime-500/40 text-lime-600 dark:text-lime-400 bg-lime-500/10",
  travel: "border-sky-500/40 text-sky-600 dark:text-sky-400 bg-sky-500/10",
};

export const OpportunitiesSection: React.FC<OpportunitiesSectionProps> = ({
  opportunities,
}) => {
  if (opportunities.length === 0) {
    return (
      <Card className="border-border/60 bg-card/60 backdrop-blur-sm p-6 text-center space-y-2">
        <Sparkles className="h-6 w-6 text-emerald-500 mx-auto" />
        <h3 className="text-lg font-bold">You're Already an Eco Champion!</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Your lifestyle habits already represent some of the lowest-emission choices available in India.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          <Sparkles className="h-4 w-4" />
          High-Impact Action Plan
        </div>
        <h2 className="text-2xl font-bold font-heading text-foreground">
          Your Top 3 Reduction Opportunities
        </h2>
        <p className="text-sm text-muted-foreground">
          Calculated by simulating real changes to your specific habits with our verified emission model.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {opportunities.map((opp, index) => {
          const Icon = CATEGORY_ICONS[opp.category];
          const rankColor =
            index === 0
              ? "bg-emerald-500 text-white shadow-[0_0_12px_rgba(163,230,53,0.4)]"
              : index === 1
              ? "bg-teal-600 text-white"
              : "bg-muted text-foreground";

          return (
            <Card
              key={opp.id}
              className="flex flex-col justify-between border-border/60 bg-card/70 backdrop-blur-sm hover:border-emerald-500/40 hover:shadow-lg transition-all duration-200"
            >
              <CardHeader className="pb-3 space-y-3">
                <div className="flex items-center justify-between">
                  {/* Rank badge */}
                  <span
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${rankColor}`}
                    aria-label={`Opportunity #${index + 1}`}
                  >
                    #{index + 1}
                  </span>

                  {/* Category pill */}
                  <Badge
                    variant="outline"
                    className={`text-[11px] font-semibold capitalize flex items-center gap-1 py-0.5 px-2 ${CATEGORY_COLORS[opp.category]}`}
                  >
                    <Icon className="h-3 w-3" />
                    {opp.category}
                  </Badge>
                </div>

                <div>
                  <CardTitle className="text-base font-bold font-heading leading-snug text-foreground">
                    {opp.title}
                  </CardTitle>
                  <CardDescription className="text-xs mt-1.5 leading-relaxed">
                    {opp.description}
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                {/* Impact Stat */}
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Annual Savings
                    </span>
                    <div className="flex items-baseline gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold font-heading text-lg">
                      <TrendingDown className="h-4 w-4" />
                      <span>{Math.round(opp.scenario.deltaKg).toLocaleString("en-IN")} kg</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Footprint Drop
                    </span>
                    <div className="text-sm font-bold text-foreground">
                      -{opp.scenario.deltaPercent}%
                    </div>
                  </div>
                </div>

                {/* CTA to Simulator */}
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full justify-between text-xs font-semibold hover:border-emerald-500/50 hover:bg-emerald-500/10"
                >
                  <Link to="/simulator">
                    <span>{opp.actionText}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
