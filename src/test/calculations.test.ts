import { describe, it, expect } from 'vitest';
import { UserHabits } from '@/types';
import {
  calculateFootprint,
  applyScenario,
  compareToBenchmarks,
  calculateTransportEmissions,
  calculateElectricityEmissions,
  calculateDietEmissions,
  calculateTravelEmissions,
  validateUserHabits,
  formatKg,
  formatTonnes,
  formatDeltaKg,
  calculateEquivalents,
} from '@/lib';

describe('Calculation Engine - calculateFootprint', () => {
  const typicalHabits: UserHabits = {
    transport: {
      primaryMode: 'two_wheeler_petrol',
      kmPerDay: 15,
      daysPerWeek: 5,
    },
    electricity: {
      monthlyKWh: 200,
      householdSize: 3,
      hasSolar: false,
      ledSharePercent: 80,
    },
    diet: {
      type: 'vegetarian',
      meatMealsPerWeek: 0,
    },
    travel: {
      shortHaulFlightsPerYear: 1,
      longHaulFlightsPerYear: 0,
      trainKmPerYear: 1200,
    },
  };

  it('calculates typical Indian urban lifestyle footprint accurately', () => {
    const result = calculateFootprint(typicalHabits);

    // Transport: 15 km * (5 * 52) = 3900 km * 0.048 kg/km = 187.2 kg
    expect(result.byCategory.transport).toBe(187);

    // Electricity: (200 kWh * 12) / 3 = 800 kWh * 0.716 kg/kWh = 572.8 kg
    expect(result.byCategory.electricity).toBe(573);

    // Diet: Vegetarian base = 1420 kg
    expect(result.byCategory.diet).toBe(1420);

    // Travel: (1 * 240) + 0 + (1200 * 0.015) = 240 + 18 = 258 kg
    expect(result.byCategory.travel).toBe(258);

    // Total: 187 + 573 + 1420 + 258 = 2438 kg
    expect(result.totalKgPerYear).toBe(2438);

    // Month & Day averages
    expect(result.perMonth).toBeCloseTo(2438 / 12, 1);
    expect(result.perDay).toBeCloseTo(2438 / 365, 1);

    // Category percentages sum to ~100%
    const totalPercent =
      result.categoryPercentages.transport +
      result.categoryPercentages.electricity +
      result.categoryPercentages.diet +
      result.categoryPercentages.travel;
    expect(totalPercent).toBeGreaterThan(99.5);
    expect(totalPercent).toBeLessThan(100.5);

    // Comparisons
    expect(result.comparison.ratioToIndiaAverage).toBeCloseTo(2438 / 1900, 2);
    expect(result.comparison.ratioToGlobalAverage).toBeCloseTo(2438 / 4700, 2);
    expect(result.comparison.status).toBe('moderate');
  });

  it('handles zero and minimal non-motorized habits gracefully', () => {
    const minimalHabits: UserHabits = {
      transport: {
        primaryMode: 'cycling',
        kmPerDay: 10,
        daysPerWeek: 7,
      },
      electricity: {
        monthlyKWh: 0,
        householdSize: 1,
        hasSolar: true,
        solarSharePercent: 100,
        ledSharePercent: 100,
      },
      diet: {
        type: 'vegan',
        meatMealsPerWeek: 0,
      },
      travel: {
        shortHaulFlightsPerYear: 0,
        longHaulFlightsPerYear: 0,
        trainKmPerYear: 0,
      },
    };

    const result = calculateFootprint(minimalHabits);

    expect(result.byCategory.transport).toBe(0);
    expect(result.byCategory.electricity).toBe(0);
    expect(result.byCategory.diet).toBe(1050); // Vegan baseline
    expect(result.byCategory.travel).toBe(0);
    expect(result.totalKgPerYear).toBe(1050);
    expect(result.comparison.status).toBe('below_target');
    expect(result.comparison.deltaToParisTargetKg).toBe(1050 - 2000); // -950 kg below target
  });

  it('handles extreme high-carbon lifestyle habits accurately', () => {
    const highCarbonHabits: UserHabits = {
      transport: {
        primaryMode: 'diesel_car',
        kmPerDay: 80,
        daysPerWeek: 6,
        carpoolOccupancy: 1,
      },
      electricity: {
        monthlyKWh: 1200,
        householdSize: 1,
        hasSolar: false,
        ledSharePercent: 20,
      },
      diet: {
        type: 'non_vegetarian',
        meatMealsPerWeek: 10, // High meat consumption
      },
      travel: {
        shortHaulFlightsPerYear: 8,
        longHaulFlightsPerYear: 3,
        trainKmPerYear: 5000,
      },
    };

    const result = calculateFootprint(highCarbonHabits);

    expect(result.totalKgPerYear).toBeGreaterThan(15000);
    expect(result.comparison.status).toBe('very_high');
    expect(result.comparison.ratioToIndiaAverage).toBeGreaterThan(8);
  });

  it('calculates rooftop solar electricity offset correctly', () => {
    const withoutSolar: UserHabits['electricity'] = {
      monthlyKWh: 400,
      householdSize: 2,
      hasSolar: false,
      ledSharePercent: 100,
    };

    const withSolar: UserHabits['electricity'] = {
      monthlyKWh: 400,
      householdSize: 2,
      hasSolar: true,
      solarSharePercent: 80,
      ledSharePercent: 100,
    };

    const emissionsWithoutSolar = calculateElectricityEmissions(withoutSolar);
    const emissionsWithSolar = calculateElectricityEmissions(withSolar);

    expect(emissionsWithSolar).toBeLessThan(emissionsWithoutSolar);
    // 80% solar should reduce emissions by roughly ~75% (accounting for solar lifecycle emissions)
    expect(emissionsWithSolar / emissionsWithoutSolar).toBeLessThan(0.3);
  });

  it('calculates carpooling reduction correctly', () => {
    const soloCar = calculateTransportEmissions({
      primaryMode: 'petrol_car',
      kmPerDay: 20,
      daysPerWeek: 5,
      carpoolOccupancy: 1,
    });

    const carpool3 = calculateTransportEmissions({
      primaryMode: 'petrol_car',
      kmPerDay: 20,
      daysPerWeek: 5,
      carpoolOccupancy: 3,
    });

    expect(carpool3).toBeCloseTo(soloCar / 3, 2);
  });

  it('adjusts non-vegetarian diet based on meat meals frequency', () => {
    const baseNonVeg = calculateDietEmissions({
      type: 'non_vegetarian',
      meatMealsPerWeek: 2,
    });

    const frequentNonVeg = calculateDietEmissions({
      type: 'non_vegetarian',
      meatMealsPerWeek: 7,
    });

    // 5 extra meals * 110 kg/meal = 550 kg extra
    expect(frequentNonVeg - baseNonVeg).toBeCloseTo(550, 0);
  });
});

describe('Scenario Simulator - applyScenario immutability and accuracy', () => {
  const baseHabits: UserHabits = {
    transport: {
      primaryMode: 'petrol_car',
      kmPerDay: 25,
      daysPerWeek: 5,
    },
    electricity: {
      monthlyKWh: 300,
      householdSize: 2,
      hasSolar: false,
      ledSharePercent: 50,
    },
    diet: {
      type: 'non_vegetarian',
      meatMealsPerWeek: 4,
    },
    travel: {
      shortHaulFlightsPerYear: 2,
      longHaulFlightsPerYear: 1,
      trainKmPerYear: 500,
    },
  };

  it('never mutates the original habits object when applying scenarios', () => {
    const snapshotBefore = JSON.stringify(baseHabits);

    const scenario = applyScenario(baseHabits, {
      transport: {
        primaryMode: 'metro',
      },
      electricity: {
        hasSolar: true,
        solarSharePercent: 90,
      },
    });

    const snapshotAfter = JSON.stringify(baseHabits);

    // Deep equality check ensuring zero mutation
    expect(snapshotBefore).toBe(snapshotAfter);
    expect(baseHabits.transport.primaryMode).toBe('petrol_car');
    expect(baseHabits.electricity.hasSolar).toBe(false);

    // Verify scenario results reflect changes
    expect(scenario.deltaKg).toBeGreaterThan(0);
    expect(scenario.deltaPercent).toBeGreaterThan(0);
    expect(scenario.resultingFootprint.totalKgPerYear).toBeLessThan(
      calculateFootprint(baseHabits).totalKgPerYear
    );
  });

  it('calculates negative delta (increase in emissions) when habits worsen', () => {
    const frugalHabits: UserHabits = {
      transport: { primaryMode: 'bus', kmPerDay: 10, daysPerWeek: 5 },
      electricity: { monthlyKWh: 100, householdSize: 2, hasSolar: false, ledSharePercent: 100 },
      diet: { type: 'vegetarian', meatMealsPerWeek: 0 },
      travel: { shortHaulFlightsPerYear: 0, longHaulFlightsPerYear: 0, trainKmPerYear: 1000 },
    };

    const worseScenario = applyScenario(frugalHabits, {
      transport: { primaryMode: 'petrol_car', kmPerDay: 40 },
    });

    expect(worseScenario.deltaKg).toBeLessThan(0); // Footprint increased
    expect(worseScenario.deltaPercent).toBeLessThan(0);
  });
});

describe('Input Validation - validateUserHabits', () => {
  it('returns valid for well-formed habits', () => {
    const valid: UserHabits = {
      transport: { primaryMode: 'bus', kmPerDay: 15, daysPerWeek: 5 },
      electricity: { monthlyKWh: 150, householdSize: 2, hasSolar: false, ledSharePercent: 50 },
      diet: { type: 'vegetarian', meatMealsPerWeek: 0 },
      travel: { shortHaulFlightsPerYear: 1, longHaulFlightsPerYear: 0, trainKmPerYear: 500 },
    };

    const res = validateUserHabits(valid);
    expect(res.isValid).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('catches invalid and negative values with clear messages', () => {
    const invalid = {
      transport: {
        primaryMode: 'rocket_ship', // invalid mode
        kmPerDay: -10, // negative km
        daysPerWeek: 8, // out of range
      },
      electricity: {
        monthlyKWh: -50,
        householdSize: 0, // impossible household
        hasSolar: 'maybe', // not boolean
        ledSharePercent: 150, // out of range
      },
      diet: {
        type: 'carnivore_only', // invalid diet
        meatMealsPerWeek: -2,
      },
      travel: {
        shortHaulFlightsPerYear: -1,
        longHaulFlightsPerYear: 200, // exceeds limit
        trainKmPerYear: -500,
      },
    };

    const res = validateUserHabits(invalid);
    expect(res.isValid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(8);

    const errorFields = res.errors.map((e) => e.field);
    expect(errorFields).toContain('transport.primaryMode');
    expect(errorFields).toContain('transport.kmPerDay');
    expect(errorFields).toContain('transport.daysPerWeek');
    expect(errorFields).toContain('electricity.monthlyKWh');
    expect(errorFields).toContain('electricity.householdSize');
    expect(errorFields).toContain('electricity.hasSolar');
    expect(errorFields).toContain('electricity.ledSharePercent');
    expect(errorFields).toContain('diet.type');
    expect(errorFields).toContain('diet.meatMealsPerWeek');
  });

  it('throws descriptive error in calculateFootprint on invalid input', () => {
    const brokenHabits = {
      transport: { primaryMode: 'car', kmPerDay: -5, daysPerWeek: 10 },
    };

    expect(() => calculateFootprint(brokenHabits as unknown as UserHabits)).toThrowError(
      /Invalid UserHabits provided/
    );
  });
});

describe('Formatters and Physical Equivalents', () => {
  it('formats kg and tonnes with proper Indian number grouping', () => {
    expect(formatKg(2450.4)).toBe('2,450 kg CO₂e');
    expect(formatTonnes(2450)).toBe('2.45 tonnes CO₂e');
    expect(formatDeltaKg(350)).toBe('-350 kg CO₂e saved');
    expect(formatDeltaKg(-200)).toBe('+200 kg CO₂e increase');
    expect(formatDeltaKg(0)).toBe('0 kg CO₂e change');
  });

  it('calculates accurate physical equivalents for 2100 kg CO2e', () => {
    const eq = calculateEquivalents(2100);

    // Trees: 2100 / 21 = 100 trees
    expect(eq.treesPerYear).toBe(100);

    // Car km: 2100 / 0.155 = ~13,548 km
    expect(eq.kmDrivenPetrolCar).toBe(13548);

    // Smartphone charges: 2100 / 0.0082 = ~256,098 charges
    expect(eq.smartPhoneCharges).toBe(256098);

    // LPG Cylinders: 2100 / 42.5 = 49.4 cylinders
    expect(eq.lpgCylinders).toBe(49.4);
  });
});

describe('Benchmark Comparisons and Travel Calculations', () => {
  it('correctly categorizes all threshold bands in compareToBenchmarks', () => {
    expect(compareToBenchmarks(1800).status).toBe('below_target');
    expect(compareToBenchmarks(2500).status).toBe('moderate');
    expect(compareToBenchmarks(4000).status).toBe('high');
    expect(compareToBenchmarks(6000).status).toBe('very_high');
  });

  it('calculates travel emissions with short, long haul flights and train journeys', () => {
    const travel = calculateTravelEmissions({
      shortHaulFlightsPerYear: 2, // 2 * 240 = 480
      longHaulFlightsPerYear: 1, // 1 * 1150 = 1150
      trainKmPerYear: 2000, // 2000 * 0.015 = 30
    });
    expect(travel).toBe(1660);
  });
});
