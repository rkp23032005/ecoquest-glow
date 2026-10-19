import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { StatCardRow } from "@/components/footprint/StatCardRow";
import { ComparisonBar } from "@/components/footprint/ComparisonBar";
import { OpportunitiesSection } from "@/components/footprint/OpportunitiesSection";
import { Results } from "@/pages/Results";
import { calculateFootprint } from "@/lib/calculations";
import { calculateEquivalents } from "@/lib/formatters";
import { computeOpportunities } from "@/lib/opportunities";
import { UserHabits } from "@/types";

const mockHabits: UserHabits = {
  transport: {
    primaryMode: "petrol_car",
    kmPerDay: 20,
    daysPerWeek: 5,
    carpoolOccupancy: 1,
  },
  electricity: {
    monthlyKWh: 200,
    householdSize: 4,
    hasSolar: false,
    solarSharePercent: 0,
    ledSharePercent: 70,
  },
  diet: {
    type: "non_vegetarian",
    meatMealsPerWeek: 3,
  },
  travel: {
    shortHaulFlightsPerYear: 2,
    longHaulFlightsPerYear: 0,
    trainKmPerYear: 1500,
  },
};

describe("Phase 5: Results Component Tests", () => {
  const footprint = calculateFootprint(mockHabits);
  const equivalents = calculateEquivalents(footprint.totalKgPerYear);
  const opportunities = computeOpportunities(mockHabits, 3);

  beforeEach(() => {
    localStorage.clear();
  });

  it("renders StatCardRow with headline, monthly, daily, top source, and trees", () => {
    render(
      <StatCardRow result={footprint} equivalents={equivalents} />
    );

    // Annual footprint headline
    expect(screen.getByText(/Your Annual Carbon Footprint/i)).toBeInTheDocument();
    expect(screen.getByText(/t CO₂e \/ yr/i)).toBeInTheDocument();

    // 4 Stat Cards
    expect(screen.getByText(/Monthly/i)).toBeInTheDocument();
    expect(screen.getByText(/Daily/i)).toBeInTheDocument();
    expect(screen.getByText(/Top Source/i)).toBeInTheDocument();
    expect(screen.getByText(/Trees Needed/i)).toBeInTheDocument();
  });

  it("renders ComparisonBar with user vs India average vs Paris target vs global", () => {
    render(
      <BrowserRouter>
        <ComparisonBar comparison={footprint.comparison} />
      </BrowserRouter>
    );

    expect(screen.getByText(/How You Compare/i)).toBeInTheDocument();
    expect(screen.getByText(/Paris 1.5°C Target/i)).toBeInTheDocument();
    expect(screen.getByText(/India National Per-Capita Average/i)).toBeInTheDocument();
    expect(screen.getByText(/Global Per-Capita Average/i)).toBeInTheDocument();
    expect(screen.getByText(/Methodology & Sources/i)).toBeInTheDocument();
  });

  it("renders OpportunitiesSection with ranked recommendations computed from habits", () => {
    render(
      <BrowserRouter>
        <OpportunitiesSection opportunities={opportunities} />
      </BrowserRouter>
    );

    expect(screen.getByText(/Your Top 3 Reduction Opportunities/i)).toBeInTheDocument();
    expect(screen.getByText(/#1/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Annual Savings/i).length).toBe(3);
  });

  it("renders EmptyState when no habits data exists in localStorage", () => {
    render(
      <BrowserRouter>
        <Results />
      </BrowserRouter>
    );

    expect(screen.getByText(/No Footprint Data Yet/i)).toBeInTheDocument();
    expect(screen.getByText(/Calculate My Footprint/i)).toBeInTheDocument();
  });

  it("renders populated Results page when habits exist in localStorage", () => {
    localStorage.setItem("ecoquest_result_habits", JSON.stringify(mockHabits));

    render(
      <BrowserRouter>
        <Results />
      </BrowserRouter>
    );

    expect(screen.getByText(/Your Carbon Footprint Results/i)).toBeInTheDocument();
    expect(screen.getByText(/Download Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Edit Answers/i)).toBeInTheDocument();
  });
});
