import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook, act } from "@testing-library/react";
import { QUEST_TEMPLATES, createDefaultQuests } from "@/data/quests";
import { calculateGlow, GLOW_LEVELS } from "@/lib/glow";
import { useQuests } from "@/hooks/useQuests";
import { GlowMeter } from "@/components/glow/GlowMeter";
import { QuestCard } from "@/components/quests/QuestCard";
import { Quest } from "@/types";

describe("Phase 7: Quest Templates & Emission Factor Derivations", () => {
  it("computes all quest template savings directly from emission factors with positive values", () => {
    expect(QUEST_TEMPLATES.length).toBeGreaterThanOrEqual(8);

    QUEST_TEMPLATES.forEach((tmpl) => {
      expect(tmpl.id).toBeDefined();
      expect(tmpl.title).toBeDefined();
      expect(tmpl.description).toBeDefined();
      expect(tmpl.category).toBeDefined();
      expect(tmpl.kgSavedPerCompletion).toBeGreaterThan(0);
      expect(tmpl.durationDays).toBeGreaterThan(0);
      expect(tmpl.difficulty).toBeDefined();
      expect(tmpl.actionableTip).toBeDefined();
    });

    // Check specific known derivations
    const metroQuest = QUEST_TEMPLATES.find((q) => q.id === "quest_metro_commute_3days");
    expect(metroQuest?.kgSavedPerCompletion).toBe(8); // ~7.98 kg

    const cycleQuest = QUEST_TEMPLATES.find((q) => q.id === "quest_cycle_short_trips");
    expect(cycleQuest?.kgSavedPerCompletion).toBe(3.6); // 5 * 15 * 0.048 = 3.6 kg

    const ledQuest = QUEST_TEMPLATES.find((q) => q.id === "quest_led_home_upgrade");
    expect(ledQuest?.kgSavedPerCompletion).toBe(266.6); // 372.3 kWh * 0.716
  });

  it("initializes default quests with available status", () => {
    const quests = createDefaultQuests();
    expect(quests.length).toBe(QUEST_TEMPLATES.length);
    quests.forEach((q) => {
      expect(q.status).toBe("available");
    });
  });
});

describe("Phase 7: Glow Calculation Engine", () => {
  it("calculates initial Ember level for 0 kg saved and default footprint", () => {
    const state = calculateGlow(0, 0, 4800);
    expect(state.level.name).toBe("Ember");
    expect(state.score).toBeLessThanOrEqual(24);
    expect(state.intensity).toBeGreaterThan(0);
  });

  it("calculates higher Glow levels as CO2 savings and streaks increase", () => {
    // 60 kg saved + 3 day streak + 2200 kg footprint
    const sparkState = calculateGlow(60, 3, 2200);
    expect(sparkState.score).toBeGreaterThan(24);

    // 250 kg saved + 7 day streak + 1800 kg footprint (Paris compatible)
    const radiantState = calculateGlow(250, 7, 1800);
    expect(radiantState.score).toBeGreaterThanOrEqual(75);
    expect(["Radiant", "Luminous"]).toContain(radiantState.level.name);
  });

  it("clamps Glow score strictly between 10 and 100", () => {
    const minState = calculateGlow(0, 0, 10000);
    expect(minState.score).toBeGreaterThanOrEqual(10);

    const maxState = calculateGlow(5000, 30, 500);
    expect(maxState.score).toBeLessThanOrEqual(100);
  });
});

describe("Phase 7: useQuests Hook Lifecycle", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("allows accepting, completing, and tracking streaks and totalKgSaved", () => {
    const { result } = renderHook(() => useQuests());

    expect(result.current.quests.length).toBeGreaterThan(0);
    expect(result.current.currentStreak).toBe(0);
    expect(result.current.totalKgSaved).toBe(0);

    const firstQuest = result.current.quests[0];

    // Accept quest
    act(() => {
      result.current.acceptQuest(firstQuest.id);
    });

    const activeQuest = result.current.quests.find((q) => q.id === firstQuest.id);
    expect(activeQuest?.status).toBe("active");

    // Complete quest
    act(() => {
      result.current.completeQuest(firstQuest.id);
    });

    const completed = result.current.quests.find((q) => q.id === firstQuest.id);
    expect(completed?.status).toBe("completed");
    expect(result.current.currentStreak).toBe(1);
    expect(result.current.bestStreak).toBe(1);
    expect(result.current.totalKgSaved).toBe(firstQuest.kgSavedPerCompletion);

    // Reset quests
    act(() => {
      result.current.resetQuests();
    });

    expect(result.current.currentStreak).toBe(0);
    expect(result.current.totalKgSaved).toBe(0);
  });
});

describe("Phase 7: UI Component Tests", () => {
  const sampleQuest: Quest = {
    id: "quest_test_1",
    title: "Metro Master Test",
    description: "Take the metro for 3 days",
    category: "transport",
    kgSavedPerCompletion: 8,
    durationDays: 7,
    difficulty: "medium",
    status: "available",
    actionableTip: "Smart card saves time.",
  };

  it("renders GlowMeter with accessible role and level attributes", () => {
    const glowState = calculateGlow(100, 3, 2000);

    render(<GlowMeter glowState={glowState} size="md" />);

    const meter = screen.getByRole("meter");
    expect(meter).toBeInTheDocument();
    expect(meter).toHaveAttribute("aria-valuenow", String(glowState.score));
    expect(screen.getByText(`${glowState.score}%`)).toBeInTheDocument();
  });

  it("renders QuestCard in available state and handles accept action", () => {
    let acceptedId = "";
    render(
      <QuestCard
        quest={sampleQuest}
        onAccept={(id) => {
          acceptedId = id;
        }}
        onComplete={() => {}}
        onSkip={() => {}}
      />
    );

    expect(screen.getByText("Metro Master Test")).toBeInTheDocument();
    expect(screen.getByText("+8 kg CO₂e")).toBeInTheDocument();
    expect(screen.getByText("7 days")).toBeInTheDocument();

    const acceptBtn = screen.getByRole("button", { name: /Accept Quest/i });
    fireEvent.click(acceptBtn);
    expect(acceptedId).toBe(sampleQuest.id);
  });

  it("renders QuestCard in active state with Mark Complete and Drop actions", () => {
    let completedId = "";
    let skippedId = "";

    const activeQuest: Quest = { ...sampleQuest, status: "active" };

    render(
      <QuestCard
        quest={activeQuest}
        onAccept={() => {}}
        onComplete={(id) => {
          completedId = id;
        }}
        onSkip={(id) => {
          skippedId = id;
        }}
      />
    );

    const completeBtn = screen.getByRole("button", { name: /Mark Complete/i });
    fireEvent.click(completeBtn);
    expect(completedId).toBe(activeQuest.id);

    const dropBtn = screen.getByRole("button", { name: /Drop/i });
    fireEvent.click(dropBtn);
    expect(skippedId).toBe(activeQuest.id);
  });
});
