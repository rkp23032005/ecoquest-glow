import { UserHabits, HabitChanges, Quest, Category } from "@/types";

/**
 * Converts simulated lifestyle changes into active Quest objects for EcoQuest Glow.
 * Each quest carries a real kg-CO2e-saved value calibrated to the user's scenario.
 */
export function scenarioToQuests(
  baseline: UserHabits,
  simulated: UserHabits,
  _changes: HabitChanges,
  totalDeltaKg: number
): Quest[] {
  const quests: Quest[] = [];

  // 1. Transport: Mode Switch (e.g. to Metro, Bus, Walking, Cycling)
  if (baseline.transport.primaryMode !== simulated.transport.primaryMode) {
    const mode = simulated.transport.primaryMode;
    let title = "Green Commuter Challenge";
    let tip = "Use public transit or non-motorized transport for your daily trips.";

    if (mode === "metro") {
      title = "Metro Master Sprint";
      tip = "Take the Metro rail for your primary daily commute instead of a personal vehicle.";
    } else if (mode === "bus") {
      title = "City Bus Navigator";
      tip = "Ride the municipal electric or CNG bus to work or college.";
    } else if (mode === "two_wheeler_ev" || mode === "ev_car") {
      title = "EV Transition Pledge";
      tip = "Transition to electric mobility powered by low-emission charging.";
    } else if (mode === "cycling" || mode === "walking") {
      title = "Zero Emission Commute";
      tip = "Walk or cycle for trips under 3km — 100% emission free!";
    }

    // Weekly/monthly impact calculation
    const modeDeltaKg = Math.max(10, Math.round(totalDeltaKg * 0.4));

    quests.push({
      id: `quest_transport_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title,
      description: `Commit to your simulated transport change (${mode.replace(/_/g, " ")}) for 14 days.`,
      category: "transport" as Category,
      kgSavedPerCompletion: Math.min(150, Math.round(modeDeltaKg / 12)),
      durationDays: 14,
      difficulty: mode === "cycling" || mode === "metro" ? "medium" : "easy",
      status: "available",
      actionableTip: tip,
    });
  }

  // 2. Transport: WFH Days
  if (simulated.transport.daysPerWeek < baseline.transport.daysPerWeek) {
    const daysReduced = baseline.transport.daysPerWeek - simulated.transport.daysPerWeek;
    quests.push({
      id: `quest_wfh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "Remote Work Champion",
      description: `Work from home ${daysReduced} day${daysReduced > 1 ? "s" : ""} per week to eliminate commute emissions.`,
      category: "transport",
      kgSavedPerCompletion: Math.max(8, Math.round(daysReduced * 12)),
      durationDays: 7,
      difficulty: "easy",
      status: "available",
      actionableTip: "Coordinate remote days with your team and batch your physical meetings.",
    });
  }

  // 3. Electricity: Rooftop Solar PV
  if (!baseline.electricity.hasSolar && simulated.electricity.hasSolar) {
    quests.push({
      id: `quest_solar_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "Rooftop Solar Pioneer",
      description: "Schedule a rooftop solar assessment or apply through the PM Surya Ghar portal.",
      category: "electricity",
      kgSavedPerCompletion: Math.max(50, Math.round(totalDeltaKg * 0.3)),
      durationDays: 30,
      difficulty: "hard",
      status: "available",
      actionableTip: "Visit pmsuryaghar.gov.in to verify DISCOM net-metering feasibility and claim national subsidy.",
    });
  }

  // 4. Electricity: 100% LED Overhaul
  if (
    baseline.electricity.ledSharePercent < 100 &&
    simulated.electricity.ledSharePercent === 100
  ) {
    quests.push({
      id: `quest_led_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "100% LED Home Overhaul",
      description: "Replace all remaining CFL and incandescent light fixtures with 9W 5-star LEDs.",
      category: "electricity",
      kgSavedPerCompletion: 25,
      durationDays: 7,
      difficulty: "easy",
      status: "available",
      actionableTip: "Procure energy-efficient 9W LED bulbs at subsidized rates under the UJALA scheme.",
    });
  }

  // 5. Electricity: Power Conservation / AC Setpoint
  if (simulated.electricity.monthlyKWh < baseline.electricity.monthlyKWh) {
    const kwhDrop = baseline.electricity.monthlyKWh - simulated.electricity.monthlyKWh;
    quests.push({
      id: `quest_ac_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "24°C Comfort Challenge",
      description: `Maintain AC thermostat at BEE recommended 24°C and switch off standby electronics to save ~${kwhDrop} kWh.`,
      category: "electricity",
      kgSavedPerCompletion: Math.max(12, Math.round(kwhDrop * 0.716)),
      durationDays: 14,
      difficulty: "easy",
      status: "available",
      actionableTip: "Every 1°C increase on your AC saves roughly 6% in electricity consumption.",
    });
  }

  // 6. Diet: Plant-Based / Reduce Meat Meals
  if (
    baseline.diet.type === "non_vegetarian" &&
    (simulated.diet.type === "vegetarian" ||
      simulated.diet.meatMealsPerWeek < baseline.diet.meatMealsPerWeek)
  ) {
    const mealsSaved =
      simulated.diet.type === "vegetarian"
        ? baseline.diet.meatMealsPerWeek
        : baseline.diet.meatMealsPerWeek - simulated.diet.meatMealsPerWeek;

    quests.push({
      id: `quest_diet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "Green Plate Week",
      description: `Replace ${mealsSaved} meat meal${mealsSaved > 1 ? "s" : ""} this week with wholesome vegetarian Indian dishes.`,
      category: "diet",
      kgSavedPerCompletion: Math.max(10, Math.round(mealsSaved * 4.5)),
      durationDays: 7,
      difficulty: "medium",
      status: "available",
      actionableTip: "Try protein-rich rajma-chawal, palak paneer, or sprouted moong curry.",
    });
  }

  // 7. Travel: Train over Domestic Flights
  if (
    simulated.travel.shortHaulFlightsPerYear < baseline.travel.shortHaulFlightsPerYear
  ) {
    const flightsReduced =
      baseline.travel.shortHaulFlightsPerYear - simulated.travel.shortHaulFlightsPerYear;

    quests.push({
      id: `quest_rail_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: "Electrified Rail Voyager",
      description: `Choose the Vande Bharat or Rajdhani Express for your next interstate route instead of flying.`,
      category: "travel",
      kgSavedPerCompletion: Math.max(60, flightsReduced * 150),
      durationDays: 30,
      difficulty: "hard",
      status: "available",
      actionableTip: "Indian Railways produces up to 90% fewer emissions per passenger-km than domestic aviation.",
    });
  }

  return quests;
}

/**
 * Saves created quests into localStorage, merging with any existing stored quests.
 */
export function saveQuestsToStorage(newQuests: Quest[]): Quest[] {
  if (typeof window === "undefined" || newQuests.length === 0) return [];
  try {
    const existingRaw = localStorage.getItem("ecoquest_saved_quests");
    const existing: Quest[] = existingRaw ? JSON.parse(existingRaw) : [];

    // Deduplicate by unique quest ID (not title), so two sessions with
    // the same quest name both get stored correctly.
    const existingIds = new Set(existing.map((q) => q.id));
    const uniqueNew = newQuests.filter((q) => !existingIds.has(q.id));

    const combined = [...existing, ...uniqueNew];
    localStorage.setItem("ecoquest_saved_quests", JSON.stringify(combined));
    return uniqueNew;
  } catch {
    return [];
  }
}
