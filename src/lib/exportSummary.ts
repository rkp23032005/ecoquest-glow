import { FootprintResult, Equivalents, UserHabits } from "@/types";
import { Opportunity } from "./opportunities";

export interface SummaryReportData {
  generatedAt: string;
  totalKgPerYear: number;
  totalTonnesPerYear: number;
  monthlyKg: number;
  dailyKg: number;
  categoryBreakdownKg: Record<string, number>;
  categoryPercentages: Record<string, number>;
  equivalents: Equivalents;
  comparisons: {
    ratioToIndiaAverage: number;
    deltaToParisTargetKg: number;
    status: string;
  };
  habitsSummary: UserHabits;
  topOpportunities: Array<{
    title: string;
    category: string;
    deltaKgSaved: number;
    deltaPercentSaved: number;
  }>;
}

export function generateSummaryJSON(
  habits: UserHabits,
  result: FootprintResult,
  equivalents: Equivalents,
  opportunities: Opportunity[]
): string {
  const data: SummaryReportData = {
    generatedAt: new Date().toISOString(),
    totalKgPerYear: result.totalKgPerYear,
    totalTonnesPerYear: Number((result.totalKgPerYear / 1000).toFixed(2)),
    monthlyKg: result.perMonth,
    dailyKg: result.perDay,
    categoryBreakdownKg: result.byCategory,
    categoryPercentages: result.categoryPercentages,
    equivalents,
    comparisons: {
      ratioToIndiaAverage: result.comparison.ratioToIndiaAverage,
      deltaToParisTargetKg: result.comparison.deltaToParisTargetKg,
      status: result.comparison.status,
    },
    habitsSummary: habits,
    topOpportunities: opportunities.map((o) => ({
      title: o.title,
      category: o.category,
      deltaKgSaved: Math.round(o.scenario.deltaKg),
      deltaPercentSaved: o.scenario.deltaPercent,
    })),
  };

  return JSON.stringify(data, null, 2);
}

export function generateSummaryText(
  _habits: UserHabits,
  result: FootprintResult,
  equivalents: Equivalents,
  opportunities: Opportunity[]
): string {
  const dateStr = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `=====================================================
ECOQUEST GLOW - PERSONAL CARBON FOOTPRINT SUMMARY
Generated on: ${dateStr}
=====================================================

1. HEADLINE FOOTPRINT
---------------------
Total Annual Emissions : ${(result.totalKgPerYear / 1000).toFixed(2)} tonnes CO2e (${result.totalKgPerYear.toLocaleString("en-IN")} kg)
Monthly Average        : ${result.perMonth.toLocaleString("en-IN")} kg CO2e / month
Daily Average          : ${result.perDay.toLocaleString("en-IN")} kg CO2e / day

2. CATEGORY BREAKDOWN
---------------------
- Transport   : ${result.byCategory.transport.toLocaleString("en-IN")} kg (${result.categoryPercentages.transport}%)
- Home Energy : ${result.byCategory.electricity.toLocaleString("en-IN")} kg (${result.categoryPercentages.electricity}%)
- Diet        : ${result.byCategory.diet.toLocaleString("en-IN")} kg (${result.categoryPercentages.diet}%)
- Travel      : ${result.byCategory.travel.toLocaleString("en-IN")} kg (${result.categoryPercentages.travel}%)

3. BENCHMARK COMPARISON
-----------------------
- Indian National Average : 1,900 kg (Your ratio: ${result.comparison.ratioToIndiaAverage}x)
- Global Per-Capita Mean  : 4,700 kg (Your ratio: ${result.comparison.ratioToGlobalAverage}x)
- Paris 1.5°C 2030 Target : 2,000 kg (Delta: ${result.comparison.deltaToParisTargetKg > 0 ? "+" : ""}${result.comparison.deltaToParisTargetKg.toLocaleString("en-IN")} kg)

4. REAL-WORLD EQUIVALENTS
-------------------------
- Mature Trees Needed     : ${equivalents.treesPerYear.toLocaleString("en-IN")} trees/year
- Petrol Car Distance     : ${equivalents.kmDrivenPetrolCar.toLocaleString("en-IN")} km
- Smartphone Charges      : ${equivalents.smartPhoneCharges.toLocaleString("en-IN")} full charges
- Domestic LPG Cylinders  : ${equivalents.lpgCylinders.toLocaleString("en-IN")} standard 14.2kg cylinders

5. TOP 3 REDUCTION OPPORTUNITIES
--------------------------------
${opportunities
  .map(
    (o, i) =>
      `#${i + 1} ${o.title} [${o.category.toUpperCase()}]\n   Potential Savings: -${Math.round(o.scenario.deltaKg).toLocaleString("en-IN")} kg CO2e/year (-${o.scenario.deltaPercent}%)\n   ${o.description}`
  )
  .join("\n\n")}

=====================================================
Sources & Methodology: IPCC AR6, CEA 2023, ICCT India
EcoQuest Glow | Personal Carbon Footprint Calculator
=====================================================`;
}

export function downloadFile(content: string, fileName: string, contentType: string): void {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
