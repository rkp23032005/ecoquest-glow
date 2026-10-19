import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { calculateFinancialEstimates } from "@/lib/financialEstimates";
import { scenarioToQuests, saveQuestsToStorage } from "@/lib/scenarioToQuests";
import { applyScenario, calculateFootprint } from "@/lib/calculations";
import { SimulatorControls } from "@/components/simulator/SimulatorControls";
import { SimulatorComparison } from "@/components/simulator/SimulatorComparison";
import { SavedScenariosModal } from "@/components/simulator/SavedScenariosModal";
import { UserHabits, HabitChanges } from "@/types";
import { SavedScenario } from "@/types/simulator";

const mockBaseline: UserHabits = {
  transport: {
    primaryMode: "petrol_car",
    kmPerDay: 20,
    daysPerWeek: 5,
    carpoolOccupancy: 1,
  },
  electricity: {
    monthlyKWh: 250,
    householdSize: 4,
    hasSolar: false,
    solarSharePercent: 0,
    ledSharePercent: 60,
  },
  diet: {
    type: "non_vegetarian",
    meatMealsPerWeek: 4,
  },
  travel: {
    shortHaulFlightsPerYear: 3,
    longHaulFlightsPerYear: 1,
    trainKmPerYear: 1000,
  },
};

describe("Phase 6: Simulator Financials & Quest Conversions", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("calculates realistic financial estimates for solar installation and EV switch", () => {
    const simulatedHabits: UserHabits = {
      ...mockBaseline,
      transport: { ...mockBaseline.transport, primaryMode: "ev_car" },
      electricity: { ...mockBaseline.electricity, hasSolar: true, solarSharePercent: 80 },
    };

    const changes: HabitChanges = {
      transport: { primaryMode: "ev_car" },
      electricity: { hasSolar: true, solarSharePercent: 80 },
    };

    const estimates = calculateFinancialEstimates(mockBaseline, simulatedHabits, changes);

    expect(estimates.length).toBeGreaterThanOrEqual(2);

    const solarEst = estimates.find((e) => e.id === "fin_rooftop_solar");
    expect(solarEst).toBeDefined();
    expect(solarEst?.annualSavingsInr).toBeGreaterThan(10000);
    expect(solarEst?.paybackYears).toBeDefined();
    expect(solarEst?.assumptions).toContain("PM Surya Ghar");

    const evEst = estimates.find((e) => e.id === "fin_ev_car");
    expect(evEst).toBeDefined();
    expect(evEst?.annualSavingsInr).toBeGreaterThan(15000);
    expect(evEst?.paybackYears).toBeDefined();
    expect(evEst?.assumptions).toContain("petrol at ₹102/litre");
  });

  it("converts lifestyle changes into valid typed Quest objects with kgSavedPerCompletion", () => {
    const changes: HabitChanges = {
      transport: { primaryMode: "metro" },
      electricity: { hasSolar: true, solarSharePercent: 75, ledSharePercent: 100 },
      diet: { type: "vegetarian", meatMealsPerWeek: 0 },
    };

    const scenario = applyScenario(mockBaseline, changes);
    const simulatedHabits: UserHabits = {
      ...mockBaseline,
      transport: { ...mockBaseline.transport, primaryMode: "metro" },
      electricity: { ...mockBaseline.electricity, hasSolar: true, solarSharePercent: 75, ledSharePercent: 100 },
      diet: { ...mockBaseline.diet, type: "vegetarian", meatMealsPerWeek: 0 },
    };

    const quests = scenarioToQuests(mockBaseline, simulatedHabits, changes, scenario.deltaKg);

    expect(quests.length).toBeGreaterThan(0);
    quests.forEach((q) => {
      expect(q.id).toBeDefined();
      expect(q.title).toBeDefined();
      expect(q.description).toBeDefined();
      expect(q.category).toBeDefined();
      expect(q.kgSavedPerCompletion).toBeGreaterThan(0);
      expect(q.durationDays).toBeGreaterThan(0);
      expect(q.status).toBe("available");
      expect(q.actionableTip).toBeDefined();
    });

    // Verify storage persistence
    const saved = saveQuestsToStorage(quests);
    expect(saved.length).toBe(quests.length);
    const inStorage = JSON.parse(localStorage.getItem("ecoquest_saved_quests") || "[]");
    expect(inStorage.length).toBe(quests.length);
  });
});

describe("Phase 6: Simulator UI Component Tests", () => {
  it("renders SimulatorControls with baseline options and slider levers", () => {
    let latestChanges: HabitChanges = {};

    render(
      <SimulatorControls
        baseline={mockBaseline}
        changes={{}}
        onChange={(c) => {
          latestChanges = c;
        }}
        onReset={() => {}}
      />
    );

    expect(screen.getByText(/Lifestyle Levers/i)).toBeInTheDocument();
    expect(screen.getByText(/Transport & Commute/i)).toBeInTheDocument();
    expect(screen.getByText(/Home Energy & Solar/i)).toBeInTheDocument();
    expect(screen.getByText(/Diet & Nutrition/i)).toBeInTheDocument();
    expect(screen.getByText(/Aviation & Travel/i)).toBeInTheDocument();

    // Mode switch button
    const metroBtn = screen.getByRole("button", { name: /Metro Rail/i });
    expect(metroBtn).toBeInTheDocument();
    fireEvent.click(metroBtn);
    expect(latestChanges.transport?.primaryMode).toBe("metro");
  });

  it("renders SimulatorComparison with live before vs after metrics and action buttons", () => {
    const baselineFootprint = calculateFootprint(mockBaseline);
    const changes: HabitChanges = {
      transport: { primaryMode: "metro" },
    };
    const simulatedScenario = applyScenario(mockBaseline, changes);

    render(
      <BrowserRouter>
        <SimulatorComparison
          baselineFootprint={baselineFootprint}
          simulatedScenario={simulatedScenario}
          financialEstimates={[]}
          savedCount={1}
          onSaveScenario={() => {}}
          onOpenCompare={() => {}}
          onTurnIntoQuests={() => {}}
        />
      </BrowserRouter>
    );

    expect(screen.getByText(/Live What-If Simulation/i)).toBeInTheDocument();
    expect(screen.getByText(/Baseline Footprint/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated Footprint/i)).toBeInTheDocument();
    expect(screen.getByText(/Annual CO₂ Prevented/i)).toBeInTheDocument();
    expect(screen.getByText(/Turn These Changes Into Quests/i)).toBeInTheDocument();
    expect(screen.getByText(/Save Scenario/i)).toBeInTheDocument();
  });

  it("renders SavedScenariosModal displaying baseline and saved scenarios side-by-side", () => {
    const baselineFootprint = calculateFootprint(mockBaseline);
    const changes: HabitChanges = { transport: { primaryMode: "metro" } };
    const simulatedScenario = applyScenario(mockBaseline, changes);

    const savedScenarios: SavedScenario[] = [
      {
        id: "sc_1",
        name: "Metro Plan",
        createdAt: new Date().toISOString(),
        habitChanges: changes,
        deltaKg: simulatedScenario.deltaKg,
        deltaPercent: simulatedScenario.deltaPercent,
        resultingTotalKg: simulatedScenario.resultingFootprint.totalKgPerYear,
        resultingFootprint: simulatedScenario.resultingFootprint,
      },
    ];

    render(
      <SavedScenariosModal
        isOpen={true}
        onClose={() => {}}
        baselineFootprint={baselineFootprint}
        savedScenarios={savedScenarios}
        onLoadScenario={() => {}}
        onDeleteScenario={() => {}}
      />
    );

    expect(screen.getByText(/Side-by-Side Scenario Comparison/i)).toBeInTheDocument();
    expect(screen.getByText(/Current Habits/i)).toBeInTheDocument();
    expect(screen.getByText("Metro Plan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Load in Simulator/i })).toBeInTheDocument();
  });
});
