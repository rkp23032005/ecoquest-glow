import React, { useState, useMemo } from "react";
import {
  TRANSPORT_FACTORS,
  ELECTRICITY_FACTORS,
  DIET_FACTORS,
  MEAT_MEAL_INCREMENT_FACTOR,
  TRAVEL_FACTORS,
} from "@/data/emissionFactors";
import { BENCHMARKS } from "@/data/benchmarks";
import { EmissionFactor } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Search,
  ExternalLink,
  ShieldCheck,
  Scale,
  Car,
  Zap,
  Salad,
  Plane,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

interface FlattenedFactor {
  id: string;
  category: "transport" | "electricity" | "diet" | "travel" | "benchmark";
  label: string;
  value: number;
  unit: string;
  source: string;
  sourceUrl?: string;
  year: number;
  notes?: string;
}

export const Methodology: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Flatten all emission factors and benchmarks into a unified list
  const allFactors: FlattenedFactor[] = useMemo(() => {
    const list: FlattenedFactor[] = [];

    // Transport
    Object.values(TRANSPORT_FACTORS).forEach((f: EmissionFactor) => {
      list.push({ ...f, category: "transport" });
    });

    // Electricity
    list.push({ ...ELECTRICITY_FACTORS.gridIndia, category: "electricity" });
    list.push({ ...ELECTRICITY_FACTORS.rooftopSolarOffset, category: "electricity" });

    // Diet
    Object.values(DIET_FACTORS).forEach((f: EmissionFactor) => {
      list.push({ ...f, category: "diet" });
    });
    list.push({ ...MEAT_MEAL_INCREMENT_FACTOR, category: "diet" });

    // Travel
    list.push({ ...TRAVEL_FACTORS.shortHaulFlight, category: "travel" });
    list.push({ ...TRAVEL_FACTORS.longHaulFlight, category: "travel" });
    list.push({ ...TRAVEL_FACTORS.intercityTrainPerKm, category: "travel" });

    // Benchmarks
    Object.values(BENCHMARKS).forEach((b) => {
      list.push({
        id: b.id,
        category: "benchmark",
        label: b.label,
        value: b.valueKgPerYear,
        unit: "kg CO₂e / year",
        source: b.source,
        year: b.year,
        notes: b.notes,
      });
    });

    return list;
  }, []);

  // Filtered factors based on search and category
  const filteredFactors = useMemo(() => {
    return allFactors.filter((f) => {
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        f.label.toLowerCase().includes(q) ||
        f.source.toLowerCase().includes(q) ||
        (f.notes && f.notes.toLowerCase().includes(q))
      );
    });
  }, [allFactors, categoryFilter, searchQuery]);

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="space-y-3 text-center sm:text-left border-b border-border/40 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-semibold">
          <BookOpen className="h-3.5 w-3.5" />
          Transparent Climate Science
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-foreground">
          Calculation Methodology & Emission Factors
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
          EcoQuest Glow is built on 100% open, verified empirical models calibrated for Indian vehicles, power grids, and diets. No hidden estimates, no untraceable assumptions.
        </p>
      </div>

      {/* 1. CALCULATION FORMULAS */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-heading text-foreground flex items-center gap-2">
            <Scale className="h-5 w-5 text-emerald-500" />
            Core Calculation Formulas
          </h2>
          <p className="text-sm text-muted-foreground">
            How your lifestyle inputs are converted into annual carbon emissions (kg CO₂e).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transport Formula */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-emerald-500" />
                <CardTitle className="text-base font-bold">1. Transport Commute</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-emerald-700 dark:text-emerald-300 text-[11px] leading-relaxed">
                Emissions = (km/day × (days/week × 52) × ModeFactor) / CarpoolOccupancy
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Calculates total annual commute distance and applies vehicular emission factors from ICCT India and ARAI. Carpool occupancy divides emissions across shared passengers.
              </p>
            </CardContent>
          </Card>

          {/* Electricity Formula */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <CardTitle className="text-base font-bold">2. Home Electricity</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-amber-700 dark:text-amber-300 text-[11px] leading-relaxed">
                Emissions = ((Monthly_kWh × 12) / HouseholdSize) × NetGridIntensity
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Divides household electricity consumption by household size. If rooftop solar is active, solar generation avoids grid emissions (net -0.671 kg/kWh accounting for solar PV lifecycle).
              </p>
            </CardContent>
          </Card>

          {/* Diet Formula */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Salad className="h-4 w-4 text-lime-500" />
                <CardTitle className="text-base font-bold">3. Food & Diet</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-lime-700 dark:text-lime-300 text-[11px] leading-relaxed">
                Emissions = BaseDietFactor + (ExtraMeatMeals × 110 kg/yr)
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Based on ICMR nutritional baselines and Poore & Nemecek (Science). Vegan (1,050 kg) & Vegetarian (1,420 kg) diets form the floor; each weekly meat meal adds ~110 kg CO₂e/year.
              </p>
            </CardContent>
          </Card>

          {/* Travel Formula */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-sky-500" />
                <CardTitle className="text-base font-bold">4. Aviation & Long Distance</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 font-mono text-sky-700 dark:text-sky-300 text-[11px] leading-relaxed">
                Emissions = (ShortHaul × 240kg) + (LongHaul × 1150kg) + (TrainKm × 0.015kg)
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Aviation includes the IPCC Radiative Forcing Index (RFI ~1.9x) accounting for high-altitude non-CO₂ warming. Indian Railways is credited at a low 0.015 kg/pkm due to 94%+ network electrification.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 2. COMPLETE EMISSION FACTORS TABLE */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-heading text-foreground">
            Complete Database of Emission Factors
          </h2>
          <p className="text-sm text-muted-foreground">
            All factors used across our calculator, simulator, and quest templates.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl border border-border/60 bg-card/40">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search factors or sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto" style={{ scrollbarWidth: "none" }}>
            {[
              { id: "all", label: "All" },
              { id: "transport", label: "Transport" },
              { id: "electricity", label: "Electricity" },
              { id: "diet", label: "Diet" },
              { id: "travel", label: "Travel" },
              { id: "benchmark", label: "Benchmarks" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  categoryFilter === tab.id
                    ? "bg-emerald-600 text-white"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-4 py-3">Factor / Item</th>
                <th scope="col" className="px-4 py-3">Value</th>
                <th scope="col" className="px-4 py-3">Unit</th>
                <th scope="col" className="px-4 py-3">Source & Year</th>
                <th scope="col" className="px-4 py-3 hidden md:table-cell">Technical Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filteredFactors.map((f) => (
                <tr key={f.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-semibold text-foreground">
                    <div className="flex items-center gap-1.5">
                      <span className="capitalize">{f.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {f.value}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-mono">
                    {f.unit}
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      <div className="text-foreground font-medium flex items-center gap-1">
                        <span>{f.source}</span>
                        {f.sourceUrl && (
                          <a
                            href={f.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-600 dark:text-emerald-400 hover:underline"
                            title="Open external source"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground">Year: {f.year}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell max-w-xs leading-relaxed">
                    {f.notes || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. ASSUMPTIONS & LIMITATIONS */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-heading text-foreground flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Assumptions & Known Limitations
          </h2>
          <p className="text-sm text-muted-foreground">
            We prioritize intellectual honesty. Here are the boundary assumptions in our model:
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-xl border border-border/50 bg-card/40 space-y-1.5 text-xs">
            <h4 className="font-bold text-foreground">1. National Grid Average vs Regional DISCOMs</h4>
            <p className="text-muted-foreground leading-relaxed">
              We use the Central Electricity Authority’s national weighted average grid emission factor of <strong>0.716 kg CO₂e/kWh</strong>. In reality, northern states with higher coal shares (e.g. Haryana, UP) may experience 0.80+ kg/kWh, whereas southern states with high hydro and renewable generation (e.g. Karnataka, Kerala) can be lower.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/40 space-y-1.5 text-xs">
            <h4 className="font-bold text-foreground">2. Vehicle Operating Profiles</h4>
            <p className="text-muted-foreground leading-relaxed">
              Car and two-wheeler emission factors assume typical Indian city drive cycles (BS-VI norms, real-world mileage 14-16 km/L for petrol hatchbacks, 45-50 km/L for 125cc motorcycles). Driving styles, heavy traffic jams, and AC usage can cause ±15% variance.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/40 space-y-1.5 text-xs">
            <h4 className="font-bold text-foreground">3. Aviation Non-CO₂ Radiative Forcing</h4>
            <p className="text-muted-foreground leading-relaxed">
              Flight calculations incorporate an RFI multiplier (~1.9x) recommended by the IPCC to represent high-altitude nitrogen oxide and contrail warming impacts. Some calculators omit this multiplier, reporting lower numbers.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/40 space-y-1.5 text-xs">
            <h4 className="font-bold text-foreground">4. Local Data Privacy</h4>
            <p className="text-muted-foreground leading-relaxed">
              EcoQuest Glow never sends your answers to a backend server. All calculation logic runs directly in your browser using pure TypeScript functions. Your data remains stored exclusively on your device.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Methodology;
