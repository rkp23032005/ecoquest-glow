import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Methodology } from "@/pages/Methodology";
import { AWARENESS_FACTS } from "@/data/awarenessFacts";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";

describe("Phase 8: Awareness Facts & Methodology Database", () => {
  it("verifies all awareness facts are sourced with valid citations and years", () => {
    expect(AWARENESS_FACTS.length).toBeGreaterThanOrEqual(5);

    AWARENESS_FACTS.forEach((fact) => {
      expect(fact.id).toBeDefined();
      expect(fact.headline).toBeDefined();
      expect(fact.fact).toBeDefined();
      expect(fact.source).toBeDefined();
      expect(fact.year).toBeGreaterThanOrEqual(2018);
    });
  });

  it("renders Methodology page with formulas, assumptions, and factors table", () => {
    render(
      <BrowserRouter>
        <Methodology />
      </BrowserRouter>
    );

    // Title & formulas
    expect(
      screen.getByText(/Calculation Methodology & Emission Factors/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/1. Transport Commute/i)).toBeInTheDocument();
    expect(screen.getByText(/2. Home Electricity/i)).toBeInTheDocument();
    expect(screen.getByText(/3. Food & Diet/i)).toBeInTheDocument();
    expect(screen.getByText(/4. Aviation & Long Distance/i)).toBeInTheDocument();

    // Assumptions section
    expect(screen.getByText(/Assumptions & Known Limitations/i)).toBeInTheDocument();
    expect(screen.getByText(/1. National Grid Average vs Regional DISCOMs/i)).toBeInTheDocument();

    // Table elements
    expect(screen.getByText(/Complete Database of Emission Factors/i)).toBeInTheDocument();
    expect(screen.getByText(/Indian National Electricity Grid Average/i)).toBeInTheDocument();
  });

  it("allows searching and category filtering in the emission factors table", () => {
    render(
      <BrowserRouter>
        <Methodology />
      </BrowserRouter>
    );

    const searchInput = screen.getByPlaceholderText(/Search factors or sources/i);
    expect(searchInput).toBeInTheDocument();

    // Search for "metro"
    fireEvent.change(searchInput, { target: { value: "metro" } });
    expect(screen.getByText(/Urban Metro Rail/i)).toBeInTheDocument();

    // Filter category button
    const electricityTab = screen.getByRole("button", { name: /^Electricity$/i });
    fireEvent.click(electricityTab);
  });
});

describe("Phase 8: ErrorBoundary Fallback", () => {
  const ThrowErrorComponent: React.FC = () => {
    throw new Error("Simulated test error in component tree");
  };

  it("catches errors in children and renders friendly recovery UI", () => {
    // Suppress console.error during test error throw
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
      render(
        <ErrorBoundary>
          <ThrowErrorComponent />
        </ErrorBoundary>
      );

      expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
      expect(screen.getByText(/Simulated test error in component tree/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Reload App/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Return Home/i })).toBeInTheDocument();
    } finally {
      console.error = originalConsoleError;
    }
  });
});
