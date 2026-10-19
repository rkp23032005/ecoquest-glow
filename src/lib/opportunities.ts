import { UserHabits, Category, HabitChanges, Scenario } from "@/types";
import { applyScenario } from "@/lib/calculations";

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  category: Category;
  changes: HabitChanges;
  scenario: Scenario;
  actionText: string;
}

interface OpportunityTemplate {
  id: string;
  title: string;
  category: Category;
  actionText: string;
  createChanges: (habits: UserHabits) => HabitChanges | null;
  describe: (habits: UserHabits, scenario: Scenario) => string;
}

const CANDIDATE_TEMPLATES: OpportunityTemplate[] = [
  // Transport: Switch private car to Metro
  {
    id: "transport_car_to_metro",
    title: "Switch Daily Commute to Metro",
    category: "transport",
    actionText: "Take the Metro",
    createChanges: (habits) => {
      const mode = habits.transport.primaryMode;
      if (mode === "petrol_car" || mode === "diesel_car" || mode === "cng_car") {
        return { transport: { primaryMode: "metro", carpoolOccupancy: 1 } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Taking the metro for your daily commute reduces urban congestion and cuts your transport emissions by ${scenario.deltaPercent}% (${Math.round(scenario.deltaKg)} kg CO₂e saved/year).`,
  },

  // Transport: Switch petrol car or two-wheeler to Electric
  {
    id: "transport_switch_to_ev",
    title: "Switch to Electric Vehicle",
    category: "transport",
    actionText: "Go Electric",
    createChanges: (habits) => {
      const mode = habits.transport.primaryMode;
      if (mode === "petrol_car" || mode === "diesel_car") {
        return { transport: { primaryMode: "ev_car" } };
      }
      if (mode === "two_wheeler_petrol") {
        return { transport: { primaryMode: "two_wheeler_ev" } };
      }
      return null;
    },
    describe: (habits, scenario) => {
      const isCar = habits.transport.primaryMode.includes("car");
      return `Transitioning to an ${isCar ? "Electric Car" : "Electric Two-Wheeler"} cuts tailpipe emissions completely and saves ${Math.round(scenario.deltaKg)} kg CO₂e annually.`;
    },
  },

  // Transport: Carpool / rideshare
  {
    id: "transport_carpool",
    title: "Carpool or Ride Share",
    category: "transport",
    actionText: "Share Rides",
    createChanges: (habits) => {
      const mode = habits.transport.primaryMode;
      const isCar = mode === "petrol_car" || mode === "diesel_car" || mode === "cng_car";
      const occupancy = habits.transport.carpoolOccupancy ?? 1;
      if (isCar && occupancy < 3) {
        return { transport: { carpoolOccupancy: 3 } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Sharing your ride with 2 colleagues or neighbours splits vehicular emissions by three, saving ${Math.round(scenario.deltaKg)} kg CO₂e per year.`,
  },

  // Transport: Work From Home 2 extra days
  {
    id: "transport_wfh",
    title: "Work From Home 2 Days a Week",
    category: "transport",
    actionText: "WFH 2 Days",
    createChanges: (habits) => {
      if (habits.transport.daysPerWeek >= 4) {
        return { transport: { daysPerWeek: habits.transport.daysPerWeek - 2 } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Negotiating 2 remote work days each week avoids 100+ commute trips annually, reducing your footprint by ${Math.round(scenario.deltaKg)} kg CO₂e.`,
  },

  // Electricity: Install rooftop solar PV
  {
    id: "electricity_solar",
    title: "Install Rooftop Solar PV",
    category: "electricity",
    actionText: "Go Solar",
    createChanges: (habits) => {
      if (!habits.electricity.hasSolar) {
        return { electricity: { hasSolar: true, solarSharePercent: 75 } };
      }
      if (habits.electricity.hasSolar && (habits.electricity.solarSharePercent ?? 0) < 60) {
        return { electricity: { solarSharePercent: 80 } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Installing rooftop solar to power ~75% of your household electricity displaces coal-heavy grid power, saving ${Math.round(scenario.deltaKg)} kg CO₂e every year.`,
  },

  // Electricity: Upgrade to 100% LED Lighting & 5-Star Appliances
  {
    id: "electricity_led_efficiency",
    title: "Adopt 100% LEDs & Energy Efficiency",
    category: "electricity",
    actionText: "Switch to LEDs",
    createChanges: (habits) => {
      if (habits.electricity.ledSharePercent < 100) {
        // Also reduces consumption slightly due to efficiency
        const reducedKWh = Math.max(20, Math.round(habits.electricity.monthlyKWh * 0.9));
        return { electricity: { ledSharePercent: 100, monthlyKWh: reducedKWh } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Replacing remaining incandescent or CFL bulbs with 9W LEDs and optimizing AC usage saves ${Math.round(scenario.deltaKg)} kg CO₂e each year.`,
  },

  // Electricity: Moderate AC & Energy Conservation (20% reduction)
  {
    id: "electricity_ac_conservation",
    title: "Set AC to 24°C & Reduce Grid Draw",
    category: "electricity",
    actionText: "Set AC to 24°C",
    createChanges: (habits) => {
      if (habits.electricity.monthlyKWh > 100) {
        const reducedKWh = Math.round(habits.electricity.monthlyKWh * 0.8);
        return { electricity: { monthlyKWh: reducedKWh } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Setting your AC thermostat to the BEE recommended 24°C saves up to 20% on monthly power, preventing ${Math.round(scenario.deltaKg)} kg CO₂e emissions.`,
  },

  // Diet: Shift non-vegetarian to vegetarian
  {
    id: "diet_plant_based",
    title: "Shift to a Plant-Based Diet",
    category: "diet",
    actionText: "Go Plant-Based",
    createChanges: (habits) => {
      if (habits.diet.type === "non_vegetarian") {
        return { diet: { type: "vegetarian", meatMealsPerWeek: 0 } };
      }
      if (habits.diet.type === "eggetarian" && habits.diet.meatMealsPerWeek > 0) {
        return { diet: { type: "vegetarian", meatMealsPerWeek: 0 } };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Switching to an Indian vegetarian diet substantially lowers agricultural methane and feed emissions, saving ${Math.round(scenario.deltaKg)} kg CO₂e per year.`,
  },

  // Diet: Meatless weekdays (reduce meat meals)
  {
    id: "diet_meatless_weekdays",
    title: "Meatless Weekdays (Reduce Meat Meals)",
    category: "diet",
    actionText: "Eat Less Meat",
    createChanges: (habits) => {
      if (habits.diet.type === "non_vegetarian" && habits.diet.meatMealsPerWeek > 1) {
        const reducedMeals = Math.max(1, Math.floor(habits.diet.meatMealsPerWeek / 2));
        return { diet: { meatMealsPerWeek: reducedMeals } };
      }
      return null;
    },
    describe: (habits, scenario) =>
      `Cutting meat meals from ${habits.diet.meatMealsPerWeek} to ${Math.max(1, Math.floor(habits.diet.meatMealsPerWeek / 2))} per week saves ${Math.round(scenario.deltaKg)} kg CO₂e while keeping favourite weekend meals.`,
  },

  // Travel: Replace domestic flights with electrified train
  {
    id: "travel_fly_less_take_train",
    title: "Replace Domestic Flights with Train",
    category: "travel",
    actionText: "Take the Train",
    createChanges: (habits) => {
      if (habits.travel.shortHaulFlightsPerYear > 0) {
        const flightsToReplace = Math.min(2, habits.travel.shortHaulFlightsPerYear);
        const addedTrainKm = flightsToReplace * 1400; // e.g., Delhi-Mumbai distance
        return {
          travel: {
            shortHaulFlightsPerYear: habits.travel.shortHaulFlightsPerYear - flightsToReplace,
            trainKmPerYear: habits.travel.trainKmPerYear + addedTrainKm,
          },
        };
      }
      return null;
    },
    describe: (habits, scenario) => {
      const flightsSaved = Math.min(2, habits.travel.shortHaulFlightsPerYear);
      return `Replacing ${flightsSaved} domestic flight${flightsSaved > 1 ? "s" : ""} with electrified Indian Railways (e.g. Vande Bharat/Rajdhani) avoids ${Math.round(scenario.deltaKg)} kg CO₂e.`;
    },
  },

  // Travel: Avoid 1 International Flight
  {
    id: "travel_reduce_long_haul",
    title: "Combine Trips or Cut 1 International Flight",
    category: "travel",
    actionText: "Reduce Flights",
    createChanges: (habits) => {
      if (habits.travel.longHaulFlightsPerYear > 0) {
        return {
          travel: {
            longHaulFlightsPerYear: habits.travel.longHaulFlightsPerYear - 1,
          },
        };
      }
      return null;
    },
    describe: (_habits, scenario) =>
      `Avoiding or consolidating 1 long-haul international flight prevents a massive ${Math.round(scenario.deltaKg)} kg CO₂e of high-altitude radiative emissions.`,
  },
];

/**
 * Computes and ranks the top reduction opportunities based strictly on the user's current habits.
 * Evaluates each plausible lifestyle change with `applyScenario` and orders by kg CO2e saved descending.
 * Returns the top N (default 3) distinct opportunities.
 *
 * BUG 8 FIX: After ranking, we remove contradictory suggestions within transport category
 * (e.g. we never suggest both "Switch to Metro" AND "Carpool" simultaneously — only the
 * highest-saving transport action is included to avoid confusing, conflicting advice).
 */
export function computeOpportunities(habits: UserHabits, limit: number = 3): Opportunity[] {
  const opportunities: Opportunity[] = [];

  for (const template of CANDIDATE_TEMPLATES) {
    const changes = template.createChanges(habits);
    if (!changes) continue;

    try {
      const scenario = applyScenario(habits, changes);
      // Only include changes that genuinely reduce footprint (deltaKg > 5)
      if (scenario.deltaKg > 5) {
        opportunities.push({
          id: template.id,
          title: template.title,
          description: template.describe(habits, scenario),
          category: template.category,
          changes,
          scenario,
          actionText: template.actionText,
        });
      }
    } catch {
      // Scenario calculation guard
    }
  }

  // Sort descending by deltaKg (largest reduction first)
  opportunities.sort((a, b) => b.scenario.deltaKg - a.scenario.deltaKg);

  // Deduplicate: keep only the single highest-impact opportunity per category.
  // This avoids contradictory suggestions (e.g. "Metro" + "Carpool" for the same car user).
  const seenCategories = new Set<string>();
  const deduplicated: Opportunity[] = [];
  for (const opp of opportunities) {
    if (!seenCategories.has(opp.category)) {
      seenCategories.add(opp.category);
      deduplicated.push(opp);
    }
  }

  return deduplicated.slice(0, limit);
}
