import {
  UserHabits,
  FootprintResult,
  CategoryBreakdown,
  BenchmarkComparison,
  Scenario,
  HabitChanges,
  TransportHabits,
  ElectricityHabits,
  DietHabits,
  TravelHabits,
} from '@/types';
import {
  TRANSPORT_FACTORS,
  ELECTRICITY_FACTORS,
  DIET_FACTORS,
  MEAT_MEAL_INCREMENT_FACTOR,
  TRAVEL_FACTORS,
} from '@/data/emissionFactors';
import { BENCHMARKS } from '@/data/benchmarks';
import { assertValidUserHabits } from './validation';

/**
 * Calculates annual transport emissions in kg CO2e.
 * Formula: (kmPerDay * (daysPerWeek * 52) * emissionFactor) / carpoolOccupancy
 */
export function calculateTransportEmissions(transport: TransportHabits): number {
  const annualCommuteDays = transport.daysPerWeek * 52;
  const annualKm = transport.kmPerDay * annualCommuteDays;
  const factor = TRANSPORT_FACTORS[transport.primaryMode].value;
  const occupancy = transport.carpoolOccupancy && transport.carpoolOccupancy > 1 ? transport.carpoolOccupancy : 1;

  return (annualKm * factor) / occupancy;
}

/**
 * Calculates annual per-capita electricity emissions in kg CO2e.
 * Formula: ((monthlyKWh * 12) / householdSize) * netGridIntensity
 * Includes rooftop solar PV displacement when present.
 */
export function calculateElectricityEmissions(electricity: ElectricityHabits): number {
  const annualKWhHousehold = electricity.monthlyKWh * 12;
  const householdSize = Math.max(1, electricity.householdSize);
  const perPersonAnnualKWh = annualKWhHousehold / householdSize;

  if (electricity.hasSolar) {
    const rawSolarPercent = electricity.solarSharePercent !== undefined ? electricity.solarSharePercent : 80;
    const solarFraction = Math.min(1, Math.max(0, rawSolarPercent / 100));
    const gridKWh = perPersonAnnualKWh * (1 - solarFraction);
    const solarKWh = perPersonAnnualKWh * solarFraction;

    // Solar PV lifecycle emissions (~0.045 kg CO2e/kWh) vs Grid (0.716 kg CO2e/kWh)
    const gridEmissions = gridKWh * ELECTRICITY_FACTORS.gridIndia.value;
    const solarLifecycleEmissions = solarKWh * 0.045;

    return gridEmissions + solarLifecycleEmissions;
  }

  return perPersonAnnualKWh * ELECTRICITY_FACTORS.gridIndia.value;
}

/**
 * Calculates annual diet emissions in kg CO2e.
 * Formula: baseDietTypeEmissions + (extraMeatMealsPerWeek * mealIncrementFactor)
 *
 * For non_vegetarian: baseline assumes ~2 meat meals/week; adjusts up or down.
 * For eggetarian: baseline assumes ~4 egg meals/week; reducing them saves emissions.
 */
export function calculateDietEmissions(diet: DietHabits): number {
  const baseEmissions = DIET_FACTORS[diet.type].value;

  if (diet.type === 'non_vegetarian') {
    // Baseline assumes ~2 meat meals per week. Additional meals scale proportionally.
    if (diet.meatMealsPerWeek > 2) {
      const extraMeals = diet.meatMealsPerWeek - 2;
      return baseEmissions + extraMeals * MEAT_MEAL_INCREMENT_FACTOR.value;
    }
    if (diet.meatMealsPerWeek < 2) {
      // Occasional meat consumption (< 2/week) reduces footprint toward eggetarian level
      const savings = (2 - diet.meatMealsPerWeek) * (MEAT_MEAL_INCREMENT_FACTOR.value * 0.5);
      return Math.max(DIET_FACTORS.eggetarian.value, baseEmissions - savings);
    }
  }

  if (diet.type === 'eggetarian') {
    // Baseline assumes ~4 egg meals per week.
    // Reducing egg/dairy meals shifts footprint toward vegetarian level.
    const EGGETARIAN_BASELINE_MEALS = 4;
    if (diet.meatMealsPerWeek < EGGETARIAN_BASELINE_MEALS) {
      const mealsReduced = EGGETARIAN_BASELINE_MEALS - diet.meatMealsPerWeek;
      // Egg meals have a smaller per-meal impact than meat (~30% of the meat factor)
      const savings = mealsReduced * (MEAT_MEAL_INCREMENT_FACTOR.value * 0.3);
      return Math.max(DIET_FACTORS.vegetarian.value, baseEmissions - savings);
    }
  }

  return baseEmissions;
}

/**
 * Calculates annual travel and aviation emissions in kg CO2e.
 * Formula: (shortHaul * 240kg) + (longHaul * 1150kg) + (trainKm * 0.015kg)
 */
export function calculateTravelEmissions(travel: TravelHabits): number {
  const shortHaulEmissions = travel.shortHaulFlightsPerYear * TRAVEL_FACTORS.shortHaulFlight.value;
  const longHaulEmissions = travel.longHaulFlightsPerYear * TRAVEL_FACTORS.longHaulFlight.value;
  const trainEmissions = travel.trainKmPerYear * TRAVEL_FACTORS.intercityTrainPerKm.value;

  return shortHaulEmissions + longHaulEmissions + trainEmissions;
}

/**
 * Compares total yearly carbon footprint against Indian, Global, and Paris targets.
 */
export function compareToBenchmarks(totalKgPerYear: number): BenchmarkComparison {
  const indiaAverageKg = BENCHMARKS.indiaAverage.valueKgPerYear;
  const globalAverageKg = BENCHMARKS.globalAverage.valueKgPerYear;
  const parisTargetKg = BENCHMARKS.parisTarget.valueKgPerYear;

  const ratioToIndiaAverage = Number((totalKgPerYear / indiaAverageKg).toFixed(2));
  const ratioToGlobalAverage = Number((totalKgPerYear / globalAverageKg).toFixed(2));
  const deltaToParisTargetKg = Math.round(totalKgPerYear - parisTargetKg);

  let status: BenchmarkComparison['status'];
  if (totalKgPerYear <= parisTargetKg) {
    status = 'below_target';
  } else if (totalKgPerYear <= 3000) {
    status = 'moderate';
  } else if (totalKgPerYear <= 5000) {
    status = 'high';
  } else {
    status = 'very_high';
  }

  return {
    userTotalKg: totalKgPerYear,
    indiaAverageKg,
    globalAverageKg,
    parisTargetKg,
    ratioToIndiaAverage,
    ratioToGlobalAverage,
    deltaToParisTargetKg,
    status,
  };
}

/**
 * Main pure calculation engine function.
 * Computes full categorical footprint, per-month/per-day values, and benchmark comparisons.
 * Validates inputs before running calculation.
 */
export function calculateFootprint(habits: UserHabits): FootprintResult {
  assertValidUserHabits(habits);

  const transportKg = calculateTransportEmissions(habits.transport);
  const electricityKg = calculateElectricityEmissions(habits.electricity);
  const dietKg = calculateDietEmissions(habits.diet);
  const travelKg = calculateTravelEmissions(habits.travel);

  const totalRaw = transportKg + electricityKg + dietKg + travelKg;
  const totalKgPerYear = Math.round(totalRaw);

  const byCategory: CategoryBreakdown = {
    transport: Math.round(transportKg),
    electricity: Math.round(electricityKg),
    diet: Math.round(dietKg),
    travel: Math.round(travelKg),
  };

  const calculatePercent = (catVal: number): number => {
    if (totalKgPerYear === 0) return 0;
    return Number(((catVal / totalKgPerYear) * 100).toFixed(1));
  };

  const categoryPercentages: CategoryBreakdown = {
    transport: calculatePercent(byCategory.transport),
    electricity: calculatePercent(byCategory.electricity),
    diet: calculatePercent(byCategory.diet),
    travel: calculatePercent(byCategory.travel),
  };

  const perMonth = Number((totalKgPerYear / 12).toFixed(1));
  const perDay = Number((totalKgPerYear / 365).toFixed(1));
  const comparison = compareToBenchmarks(totalKgPerYear);

  return {
    totalKgPerYear,
    byCategory,
    categoryPercentages,
    perMonth,
    perDay,
    comparison,
  };
}

/**
 * Deep clones an object without mutating references.
 */
function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

/**
 * Deeply merges habit changes into a target habits object.
 */
function mergeHabits(target: UserHabits, changes: HabitChanges): UserHabits {
  const result = deepClone(target);

  if (changes.transport) {
    Object.assign(result.transport, changes.transport);
  }
  if (changes.electricity) {
    Object.assign(result.electricity, changes.electricity);
  }
  if (changes.diet) {
    Object.assign(result.diet, changes.diet);
  }
  if (changes.travel) {
    Object.assign(result.travel, changes.travel);
  }

  return result;
}

/**
 * Simulates a lifestyle change by applying changes to baseline habits.
 * Guaranteed to NEVER mutate the input habits object.
 *
 * @param habits - Baseline user habits
 * @param changes - Partial habit modifications to test
 * @returns Scenario containing deltaKg saved, deltaPercent, and resultingFootprint
 */
export function applyScenario(habits: UserHabits, changes: HabitChanges): Scenario {
  // Validate the original baseline (throws if baseline itself is corrupt).
  assertValidUserHabits(habits);

  const updatedHabits = mergeHabits(habits, changes);

  // Clamp merged values to valid ranges instead of throwing, so slider edge
  // states (e.g. daysPerWeek=0 while mode stays 'petrol_car') don't cause
  // a silent fallback to baseline in the Simulator.
  updatedHabits.transport.daysPerWeek = Math.max(0, Math.min(7, updatedHabits.transport.daysPerWeek));
  updatedHabits.transport.kmPerDay = Math.max(0, updatedHabits.transport.kmPerDay);
  if (updatedHabits.transport.carpoolOccupancy !== undefined) {
    updatedHabits.transport.carpoolOccupancy = Math.max(1, Math.min(10, updatedHabits.transport.carpoolOccupancy));
  }
  updatedHabits.electricity.monthlyKWh = Math.max(0, updatedHabits.electricity.monthlyKWh);
  updatedHabits.electricity.ledSharePercent = Math.max(0, Math.min(100, updatedHabits.electricity.ledSharePercent));
  if (updatedHabits.electricity.solarSharePercent !== undefined) {
    updatedHabits.electricity.solarSharePercent = Math.max(0, Math.min(100, updatedHabits.electricity.solarSharePercent));
  }
  updatedHabits.diet.meatMealsPerWeek = Math.max(0, Math.min(35, updatedHabits.diet.meatMealsPerWeek));
  updatedHabits.travel.shortHaulFlightsPerYear = Math.max(0, updatedHabits.travel.shortHaulFlightsPerYear);
  updatedHabits.travel.longHaulFlightsPerYear = Math.max(0, updatedHabits.travel.longHaulFlightsPerYear);
  updatedHabits.travel.trainKmPerYear = Math.max(0, updatedHabits.travel.trainKmPerYear);

  const baselineResult = calculateFootprint(habits);
  const scenarioResult = calculateFootprint(updatedHabits);

  const deltaKg = baselineResult.totalKgPerYear - scenarioResult.totalKgPerYear;
  const deltaPercent =
    baselineResult.totalKgPerYear > 0
      ? Number(((deltaKg / baselineResult.totalKgPerYear) * 100).toFixed(1))
      : 0;

  return {
    habitChanges: changes,
    deltaKg,
    deltaPercent,
    resultingFootprint: scenarioResult,
  };
}
