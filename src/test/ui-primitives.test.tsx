import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SliderInput } from "@/components/ui/slider-input";
import { Stepper } from "@/components/ui/stepper";
import { EmptyState } from "@/components/ui/empty-state";

describe("UI Primitives Component Tests", () => {
  it("renders Button with proper variant and handles click", () => {
    const handleClick = vi.fn();
    render(
      <Button variant="glow" onClick={handleClick}>
        Calculate Impact
      </Button>
    );

    const btn = screen.getByRole("button", { name: /calculate impact/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders Badge variants correctly", () => {
    const { container } = render(<Badge variant="glow">Paris Aligned</Badge>);
    expect(screen.getByText("Paris Aligned")).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("border-lime-500/40");
  });

  it("renders ProgressBar with accessible ARIA attributes", () => {
    render(<ProgressBar value={45} max={100} label="Solar Share" showValue unit="%" />);

    const bar = screen.getByRole("progressbar", { name: /solar share/i });
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute("aria-valuenow", "45");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("renders SliderInput with value and unit display", () => {
    const handleChange = vi.fn();
    render(
      <SliderInput
        label="Daily Commute"
        value={25}
        min={0}
        max={100}
        unit="km/day"
        onChange={handleChange}
      />
    );

    expect(screen.getByText("Daily Commute")).toBeInTheDocument();
    expect(screen.getByText("25 km/day")).toBeInTheDocument();
  });

  it("renders Stepper with active and completed steps", () => {
    const steps = [
      { id: "step1", title: "Transport" },
      { id: "step2", title: "Electricity" },
      { id: "step3", title: "Diet" },
    ];

    render(<Stepper steps={steps} currentStepIndex={1} />);

    expect(screen.getByText("Transport")).toBeInTheDocument();
    expect(screen.getByText("Electricity")).toBeInTheDocument();
    expect(screen.getByText("Diet")).toBeInTheDocument();
  });

  it("renders EmptyState with action button", () => {
    const handleAction = vi.fn();
    render(
      <BrowserRouter>
        <EmptyState
          title="No Quests Active"
          description="Pick a quest to start glowing."
          action={{ label: "Start Quest", onClick: handleAction }}
        />
      </BrowserRouter>
    );

    expect(screen.getByText("No Quests Active")).toBeInTheDocument();
    expect(screen.getByText("Pick a quest to start glowing.")).toBeInTheDocument();
    const actionBtn = screen.getByRole("button", { name: /start quest/i });
    fireEvent.click(actionBtn);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });
});
