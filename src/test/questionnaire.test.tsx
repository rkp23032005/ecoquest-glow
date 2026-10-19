import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook, act } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { TransportStep } from "@/components/footprint/TransportStep";
import { ElectricityStep } from "@/components/footprint/ElectricityStep";
import { DietStep } from "@/components/footprint/DietStep";
import { TravelStep } from "@/components/footprint/TravelStep";
import { ReviewStep } from "@/components/footprint/ReviewStep";
import { LiveEstimateBar } from "@/components/footprint/LiveEstimateBar";
import { useFormState } from "@/hooks/useFormState";
import {
  validateTransportStep,
  validateElectricityStep,
  validateDietStep,
  validateTravelStep,
  draftToHabits,
  isDraftComplete,
  INDIAN_AVERAGE_DEFAULTS,
} from "@/types/form";

describe("Phase 9: Questionnaire Logic & Validation Unit Tests", () => {
  it("validates transport step inputs accurately", () => {
    // Empty draft
    const errs1 = validateTransportStep({});
    expect(errs1.primaryMode).toBeDefined();
    expect(errs1.kmPerDay).toBeDefined();

    // Valid draft
    const errs2 = validateTransportStep({
      primaryMode: "metro",
      kmPerDay: 20,
      daysPerWeek: 5,
    });
    expect(Object.keys(errs2).length).toBe(0);

    // Negative distance
    const errs3 = validateTransportStep({
      primaryMode: "bus",
      kmPerDay: -5,
      daysPerWeek: 3,
    });
    expect(errs3.kmPerDay).toContain("negative");
  });

  it("validates electricity step inputs accurately", () => {
    const errs1 = validateElectricityStep({});
    expect(errs1.monthlyKWh).toBeDefined();
    expect(errs1.householdSize).toBeDefined();

    const errs2 = validateElectricityStep({
      monthlyKWh: 200,
      householdSize: 4,
      hasSolar: false,
      ledSharePercent: 80,
    });
    expect(Object.keys(errs2).length).toBe(0);
  });

  it("validates diet and travel steps accurately", () => {
    const dietErrs = validateDietStep({
      type: "non_vegetarian",
      meatMealsPerWeek: 3,
    });
    expect(Object.keys(dietErrs).length).toBe(0);

    const travelErrs = validateTravelStep({
      shortHaulFlightsPerYear: 2,
      longHaulFlightsPerYear: 0,
      trainKmPerYear: 1000,
    });
    expect(Object.keys(travelErrs).length).toBe(0);
  });

  it("converts complete draft into valid UserHabits", () => {
    expect(isDraftComplete(INDIAN_AVERAGE_DEFAULTS)).toBe(true);
    const habits = draftToHabits(INDIAN_AVERAGE_DEFAULTS);
    expect(habits.transport.primaryMode).toBe("two_wheeler_petrol");
    expect(habits.electricity.monthlyKWh).toBe(200);
    expect(habits.diet.type).toBe("non_vegetarian");
    expect(habits.travel.shortHaulFlightsPerYear).toBe(2);
  });
});

describe("Phase 9: Questionnaire Step Components", () => {
  it("renders TransportStep with Indian transit options and handles selection", () => {
    let updatedMode = "";
    render(
      <TransportStep
        draft={{ primaryMode: "two_wheeler_petrol", kmPerDay: 15, daysPerWeek: 5 }}
        errors={{}}
        onChange={(p) => {
          if (p.primaryMode) updatedMode = p.primaryMode;
        }}
        showValidation={false}
      />
    );

    expect(screen.getByText(/How do you get around every day/i)).toBeInTheDocument();
    expect(screen.getByText(/Two-Wheeler \(Petrol\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Metro Rail/i)).toBeInTheDocument();
    expect(screen.getByText(/Auto-Rickshaw/i)).toBeInTheDocument();

    const metroOption = screen.getByText(/Metro Rail/i);
    fireEvent.click(metroOption);
    expect(updatedMode).toBe("metro");
  });

  it("renders ElectricityStep with kWh slider, solar toggle, and household size", () => {
    let updatedSolar = false;
    render(
      <ElectricityStep
        draft={{ monthlyKWh: 180, householdSize: 3, hasSolar: false, ledSharePercent: 70 }}
        errors={{}}
        onChange={(p) => {
          if (p.hasSolar !== undefined) updatedSolar = p.hasSolar;
        }}
        showValidation={false}
      />
    );

    expect(screen.getByText(/Electricity & energy at home/i)).toBeInTheDocument();
    expect(screen.getByText(/Yes, we have solar!/i)).toBeInTheDocument();

    const solarBtn = screen.getByText(/Yes, we have solar!/i);
    fireEvent.click(solarBtn);
    expect(updatedSolar).toBe(true);
  });

  it("renders DietStep with vegan, vegetarian, eggetarian, and non-veg options", () => {
    render(
      <DietStep
        draft={{ type: "vegetarian", meatMealsPerWeek: 0 }}
        errors={{}}
        onChange={() => {}}
        showValidation={false}
      />
    );

    expect(screen.getByText(/What's on your plate/i)).toBeInTheDocument();
    expect(screen.getByText("Vegan")).toBeInTheDocument();
    expect(screen.getByText("Vegetarian")).toBeInTheDocument();
    expect(screen.getByText("Eggetarian")).toBeInTheDocument();
    expect(screen.getByText("Non-Vegetarian")).toBeInTheDocument();
  });

  it("renders ReviewStep showing summary with edit links", () => {
    let editedStep = "";
    render(
      <ReviewStep
        draft={INDIAN_AVERAGE_DEFAULTS}
        onEdit={(step) => {
          editedStep = step;
        }}
      />
    );

    expect(screen.getByText(/Review your answers/i)).toBeInTheDocument();
    expect(screen.getByText(/🚗 Transport/i)).toBeInTheDocument();
    expect(screen.getByText(/⚡ Home Energy/i)).toBeInTheDocument();

    const editBtns = screen.getAllByRole("button", { name: /Edit/i });
    expect(editBtns.length).toBeGreaterThanOrEqual(4);
    fireEvent.click(editBtns[0]);
    expect(editedStep).toBe("transport");
  });

  it("renders LiveEstimateBar with real-time comparison to India average", () => {
    render(<LiveEstimateBar estimateKg={1600} indiaAverageKg={1900} />);

    expect(screen.getByText(/Your estimate so far/i)).toBeInTheDocument();
    expect(screen.getByText("1.60")).toBeInTheDocument();
    expect(screen.getByText(/below India average/i)).toBeInTheDocument();
  });
});
