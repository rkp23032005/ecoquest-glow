import { UserHabits, HabitChanges } from "@/types";

export interface FinancialEstimate {
  id: string;
  category: "transport" | "electricity" | "diet" | "travel";
  title: string;
  annualSavingsInr: number;
  upfrontCostInr?: number;
  paybackYears?: number;
  description: string;
  assumptions: string;
}

/**
 * Calculates realistic financial costs & savings based on Indian real-world market figures.
 * All assumptions are explicitly documented and returned with the estimate.
 */
export function calculateFinancialEstimates(
  baseline: UserHabits,
  simulated: UserHabits,
  _changes: HabitChanges
): FinancialEstimate[] {
  const estimates: FinancialEstimate[] = [];

  // 1. Electricity: Rooftop Solar PV Savings
  if (!baseline.electricity.hasSolar && simulated.electricity.hasSolar) {
    const solarShare = simulated.electricity.solarSharePercent ?? 75;
    const householdKWh = baseline.electricity.monthlyKWh * 12;
    const solarGeneratedKWh = householdKWh * (solarShare / 100);

    // DISCOM average slab rate in urban India ~₹7.50 per kWh
    const annualBillSavings = Math.round(solarGeneratedKWh * 7.5);

    // Typical 3kW rooftop system: ~₹2,20,000 gross cost - ₹78,000 PM Surya Ghar subsidy = ₹1,42,000 net
    const netCost = 142000;
    const payback = Number((netCost / Math.max(annualBillSavings, 10000)).toFixed(1));

    estimates.push({
      id: "fin_rooftop_solar",
      category: "electricity",
      title: "Rooftop Solar PV Installation",
      annualSavingsInr: annualBillSavings,
      upfrontCostInr: netCost,
      paybackYears: payback,
      description: `Generates ~${Math.round(solarGeneratedKWh).toLocaleString("en-IN")} kWh/year clean power, saving ~₹${Math.round(annualBillSavings / 12).toLocaleString("en-IN")}/month on electricity bills.`,
      assumptions:
        "Assumes 3kW system under PM Surya Ghar Muft Bijli Yojana (₹78,000 central subsidy), ₹7.50/unit average DISCOM tariff, and 4.5 peak sun-hours/day.",
    });
  }

  // 2. Transport: Switch Petrol/Diesel/CNG to Electric Vehicle or EV Two-Wheeler
  const isBaselineICE =
    baseline.transport.primaryMode === "petrol_car" ||
    baseline.transport.primaryMode === "diesel_car" ||
    baseline.transport.primaryMode === "cng_car"; // BUG 9 FIX: was missing cng_car
  const isSimulatedEV = simulated.transport.primaryMode === "ev_car";

  if (isBaselineICE && isSimulatedEV) {
    const annualKm =
      simulated.transport.kmPerDay * (simulated.transport.daysPerWeek * 52);
    // Petrol cost ~₹7.20/km (14 km/L @ ₹102/L) vs EV ~₹1.20/km (15 kWh/100km @ ₹8/kWh)
    // CNG cost ~₹4.50/km (20 km/kg @ ₹90/kg) — we use petrol as the conservative reference
    const fuelSavingsPerKm = 6.0;
    const annualFuelSavings = Math.round(annualKm * fuelSavingsPerKm);
    const evPricePremium = 250000; // Average price difference between ICE and EV variant
    const payback = Number((evPricePremium / Math.max(annualFuelSavings, 10000)).toFixed(1));

    estimates.push({
      id: "fin_ev_car",
      category: "transport",
      title: "Electric Car Fuel Savings",
      annualSavingsInr: annualFuelSavings,
      upfrontCostInr: evPricePremium,
      paybackYears: payback,
      description: `Saves approximately ₹${Math.round(annualFuelSavings / 12).toLocaleString("en-IN")}/month on fuel and maintenance by replacing petrol/diesel/CNG with home EV charging.`,
      assumptions:
        "Assumes petrol at ₹102/litre (14 km/L mileage) vs home grid EV charging at ₹8/unit (150 Wh/km efficiency). Excludes road tax waivers.",
    });
  }

  // 3. Transport: Switch Petrol Two-Wheeler to EV Two-Wheeler
  if (
    baseline.transport.primaryMode === "two_wheeler_petrol" &&
    simulated.transport.primaryMode === "two_wheeler_ev"
  ) {
    const annualKm =
      simulated.transport.kmPerDay * (simulated.transport.daysPerWeek * 52);
    // Petrol 2W: 45 km/L @ ₹102/L ≈ ₹2.25/km vs EV 2W: ~₹0.30/km
    const fuelSavingsPerKm = 1.95;
    const annualFuelSavings = Math.round(annualKm * fuelSavingsPerKm);
    const ev2WPremium = 30000;
    const payback = Number((ev2WPremium / Math.max(annualFuelSavings, 3000)).toFixed(1));

    estimates.push({
      id: "fin_ev_2w",
      category: "transport",
      title: "Electric Two-Wheeler Fuel Savings",
      annualSavingsInr: annualFuelSavings,
      upfrontCostInr: ev2WPremium,
      paybackYears: payback,
      description: `Reduces commuting costs to ~₹0.30/km, saving ₹${annualFuelSavings.toLocaleString("en-IN")} annually in petrol expenses.`,
      assumptions:
        "Assumes petrol at ₹102/litre (45 km/L mileage) vs 3 kWh battery consuming ~35 Wh/km at ₹8/kWh domestic electricity.",
    });
  }

  // 4. Transport: Switch Car to Metro
  if (
    isBaselineICE &&
    simulated.transport.primaryMode === "metro"
  ) {
    const annualCommuteDays = baseline.transport.daysPerWeek * 52;
    // Car operating cost (fuel + parking + tolls + wear) ≈ ₹9/km
    const carAnnualCost = baseline.transport.kmPerDay * annualCommuteDays * 9;
    // Metro smart card average fare ≈ ₹45 return trip per day
    const metroAnnualCost = annualCommuteDays * 45;
    const netSavings = Math.max(0, Math.round(carAnnualCost - metroAnnualCost));

    estimates.push({
      id: "fin_metro_switch",
      category: "transport",
      title: "Metro Transit vs Personal Car Operating Costs",
      annualSavingsInr: netSavings,
      description: `Taking the metro saves ~₹${Math.round(netSavings / 12).toLocaleString("en-IN")}/month by avoiding fuel, urban parking fees, and vehicle wear-and-tear.`,
      assumptions:
        "Assumes ₹9/km total car operating expense (fuel + parking) vs ₹45 daily round-trip metro smart-card fare.",
    });
  }

  // 5. Electricity: 100% LED Transition
  if (
    baseline.electricity.ledSharePercent < 80 &&
    simulated.electricity.ledSharePercent >= 90
  ) {
    const bulbsToUpgrade = 10;
    // 60W incandescent/CFL vs 9W LED = 51W saved * 4 hours/day * 365 days = ~74 kWh/bulb/year = ~₹550/bulb
    const annualSavings = Math.round(bulbsToUpgrade * 350);
    const bulbCost = bulbsToUpgrade * 80;

    estimates.push({
      id: "fin_led_upgrade",
      category: "electricity",
      title: "100% LED Lighting Transition",
      annualSavingsInr: annualSavings,
      upfrontCostInr: bulbCost,
      paybackYears: 0.3,
      description: `Replacing remaining incandescent and CFL bulbs with 9W LEDs pays for itself in under 4 months.`,
      assumptions:
        "Assumes 10 lamps upgraded with 9W BEE 5-star LEDs running 4 hours daily at ₹7.50/unit electricity tariff.",
    });
  }

  // 6. Diet: Reduced Meat Consumption
  if (
    baseline.diet.type === "non_vegetarian" &&
    (simulated.diet.type === "vegetarian" ||
      simulated.diet.meatMealsPerWeek < baseline.diet.meatMealsPerWeek)
  ) {
    const mealsSavedPerWeek =
      simulated.diet.type === "vegetarian"
        ? baseline.diet.meatMealsPerWeek
        : baseline.diet.meatMealsPerWeek - simulated.diet.meatMealsPerWeek;

    // Average urban meat portion cost premium over pulse/paneer meals ~₹120/meal
    const annualGrocerySavings = Math.round(mealsSavedPerWeek * 120 * 52);

    if (annualGrocerySavings > 1000) {
      estimates.push({
        id: "fin_diet_savings",
        category: "diet",
        title: "Grocery Savings from Plant-Based Dining",
        annualSavingsInr: annualGrocerySavings,
        description: `Substituting meat dishes with protein-rich lentils, chickpeas, and paneer saves approximately ₹${Math.round(annualGrocerySavings / 12).toLocaleString("en-IN")}/month.`,
        assumptions:
          "Based on average retail urban meat/chicken prices (₹280-500/kg) vs dals and pulses (₹120-160/kg).",
      });
    }
  }

  return estimates;
}
