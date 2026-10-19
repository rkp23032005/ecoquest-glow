import { describe, it, expect } from "vitest";
import { UserHabits } from "@/types";
import { computeOpportunities } from "@/lib/opportunities";
import { calculateFootprint } from "@/lib/calculations";
import { calculateEquivalents } from "@/lib/formatters";
import { generateSummaryJSON, generateSummaryText } from "@/lib/exportSummary";

describe("Phase 5: Opportunities Engine & Export Utilities", () => {
  const sampleHabits: UserHabits = {
    transport: {
      primaryMode: "petrol_car",
      kmPerDay: 25,
      daysPerWeek: 5,
      carpoolOccupancy: 1,
    },
    electricity: {
      monthlyKWh: 300,
      householdSize: 3,
      hasSolar: false,
      solarSharePercent: 0,
      ledSharePercent: 50,
    },
    diet: {
      type: "non_vegetarian",
      meatMealsPerWeek: 4,
    },
    travel: {
      shortHaulFlightsPerYear: 4,
      longHaulFlightsPerYear: 1,
      trainKmPerYear: 1000,
    },
  };

  it("computes at most 3 top reduction opportunities ranked by deltaKg descending", () => {
    const opportunities = computeOpportunities(sampleHabits, 3);

    expect(opportunities.length).toBeLessThanOrEqual(3);
    expect(opportunities.length).toBeGreaterThan(0);

    // Verify sorted descending by deltaKg
    for (let i = 0; i < opportunities.length - 1; i++) {
      expect(opportunities[i].scenario.deltaKg).toBeGreaterThanOrEqual(
        opportunities[i + 1].scenario.deltaKg
      );
    }

    // Verify all opportunities have positive savings and calculated properties
    opportunities.forEach((opp) => {
      expect(opp.scenario.deltaKg).toBeGreaterThan(0);
      expect(opp.scenario.deltaPercent).toBeGreaterThan(0);
      expect(opp.title).toBeDefined();
      expect(opp.description).toContain("kg CO₂e");
      expect(opp.category).toBeDefined();
    });
  });

  it("computes accurate opportunities for low-carbon habits without crashing", () => {
    const lowEmissionHabits: UserHabits = {
      transport: {
        primaryMode: "walking",
        kmPerDay: 5,
        daysPerWeek: 5,
      },
      electricity: {
        monthlyKWh: 40,
        householdSize: 4,
        hasSolar: true,
        solarSharePercent: 90,
        ledSharePercent: 100,
      },
      diet: {
        type: "vegan",
        meatMealsPerWeek: 0,
      },
      travel: {
        shortHaulFlightsPerYear: 0,
        longHaulFlightsPerYear: 0,
        trainKmPerYear: 500,
      },
    };

    const opportunities = computeOpportunities(lowEmissionHabits, 3);
    expect(Array.isArray(opportunities)).toBe(true);
    // Low emission lifestyle will produce fewer or zero high-impact opportunities
    opportunities.forEach((opp) => {
      expect(opp.scenario.deltaKg).toBeGreaterThan(0);
    });
  });

  it("exports valid JSON summary containing full footprint breakdown and benchmarks", () => {
    const footprint = calculateFootprint(sampleHabits);
    const equivalents = calculateEquivalents(footprint.totalKgPerYear);
    const opportunities = computeOpportunities(sampleHabits, 3);

    const jsonStr = generateSummaryJSON(sampleHabits, footprint, equivalents, opportunities);
    const parsed = JSON.parse(jsonStr);

    expect(parsed.totalKgPerYear).toBe(footprint.totalKgPerYear);
    expect(parsed.monthlyKg).toBe(footprint.perMonth);
    expect(parsed.categoryBreakdownKg.transport).toBe(footprint.byCategory.transport);
    expect(parsed.equivalents.treesPerYear).toBe(equivalents.treesPerYear);
    expect(parsed.comparisons.ratioToIndiaAverage).toBe(footprint.comparison.ratioToIndiaAverage);
    expect(parsed.topOpportunities.length).toBe(opportunities.length);
  });

  it("exports formatted text summary with sections and sources", () => {
    const footprint = calculateFootprint(sampleHabits);
    const equivalents = calculateEquivalents(footprint.totalKgPerYear);
    const opportunities = computeOpportunities(sampleHabits, 3);

    const textStr = generateSummaryText(sampleHabits, footprint, equivalents, opportunities);

    expect(textStr).toContain("ECOQUEST GLOW - PERSONAL CARBON FOOTPRINT SUMMARY");
    expect(textStr).toContain("1. HEADLINE FOOTPRINT");
    expect(textStr).toContain("2. CATEGORY BREAKDOWN");
    expect(textStr).toContain("3. BENCHMARK COMPARISON");
    expect(textStr).toContain("4. REAL-WORLD EQUIVALENTS");
    expect(textStr).toContain("5. TOP 3 REDUCTION OPPORTUNITIES");
    expect(textStr).toContain("IPCC AR6");
  });
});
