import { UserHabits, ValidationResult, DIET_TYPES } from '@/types';
import { TRANSPORT_FACTORS } from '@/data/emissionFactors';

/**
 * Pure validation functions for UserHabits input.
 * Ensures safety, boundary checks, and friendly descriptive error messages.
 */
export function validateUserHabits(habits: unknown): ValidationResult {
  const errors: Array<{ field: string; message: string }> = [];

  if (!habits || typeof habits !== 'object') {
    return {
      isValid: false,
      errors: [{ field: 'habits', message: 'User habits object is required and must be an object' }],
    };
  }

  const h = habits as Partial<UserHabits>;

  // Transport Validation
  if (!h.transport || typeof h.transport !== 'object') {
    errors.push({ field: 'transport', message: 'Transport habits are required' });
  } else {
    const t = h.transport;
    if (!t.primaryMode || !(t.primaryMode in TRANSPORT_FACTORS)) {
      errors.push({
        field: 'transport.primaryMode',
        message: `Invalid transport mode: ${String(t.primaryMode)}. Valid modes are: ${Object.keys(TRANSPORT_FACTORS).join(', ')}`,
      });
    }

    if (typeof t.kmPerDay !== 'number' || Number.isNaN(t.kmPerDay) || t.kmPerDay < 0) {
      errors.push({ field: 'transport.kmPerDay', message: 'Daily commute km must be a non-negative number' });
    } else if (t.kmPerDay > 500) {
      errors.push({ field: 'transport.kmPerDay', message: 'Daily commute km exceeds reasonable maximum (500 km/day)' });
    }

    if (typeof t.daysPerWeek !== 'number' || Number.isNaN(t.daysPerWeek) || t.daysPerWeek < 0 || t.daysPerWeek > 7) {
      errors.push({ field: 'transport.daysPerWeek', message: 'Days per week must be between 0 and 7' });
    }

    if (t.carpoolOccupancy !== undefined) {
      if (typeof t.carpoolOccupancy !== 'number' || t.carpoolOccupancy < 1 || t.carpoolOccupancy > 10) {
        errors.push({ field: 'transport.carpoolOccupancy', message: 'Carpool occupancy must be between 1 and 10' });
      }
    }
  }

  // Electricity Validation
  if (!h.electricity || typeof h.electricity !== 'object') {
    errors.push({ field: 'electricity', message: 'Electricity habits are required' });
  } else {
    const e = h.electricity;
    if (typeof e.monthlyKWh !== 'number' || Number.isNaN(e.monthlyKWh) || e.monthlyKWh < 0) {
      errors.push({ field: 'electricity.monthlyKWh', message: 'Monthly electricity kWh must be a non-negative number' });
    } else if (e.monthlyKWh > 10000) {
      errors.push({ field: 'electricity.monthlyKWh', message: 'Monthly electricity kWh exceeds reasonable limit (10,000 kWh)' });
    }

    if (typeof e.householdSize !== 'number' || Number.isNaN(e.householdSize) || e.householdSize < 1) {
      errors.push({ field: 'electricity.householdSize', message: 'Household size must be at least 1 person' });
    } else if (e.householdSize > 50) {
      errors.push({ field: 'electricity.householdSize', message: 'Household size cannot exceed 50 people' });
    }

    if (typeof e.hasSolar !== 'boolean') {
      errors.push({ field: 'electricity.hasSolar', message: 'hasSolar must be a boolean' });
    }

    if (e.solarSharePercent !== undefined) {
      if (typeof e.solarSharePercent !== 'number' || e.solarSharePercent < 0 || e.solarSharePercent > 100) {
        errors.push({ field: 'electricity.solarSharePercent', message: 'Solar share percent must be between 0% and 100%' });
      }
    }

    if (typeof e.ledSharePercent !== 'number' || e.ledSharePercent < 0 || e.ledSharePercent > 100) {
      errors.push({ field: 'electricity.ledSharePercent', message: 'LED share percent must be between 0% and 100%' });
    }
  }

  // Diet Validation
  if (!h.diet || typeof h.diet !== 'object') {
    errors.push({ field: 'diet', message: 'Diet habits are required' });
  } else {
    const d = h.diet;
    if (!d.type || !DIET_TYPES.includes(d.type)) {
      errors.push({
        field: 'diet.type',
        message: `Invalid diet type. Valid options are: ${DIET_TYPES.join(', ')}`,
      });
    }

    if (typeof d.meatMealsPerWeek !== 'number' || Number.isNaN(d.meatMealsPerWeek) || d.meatMealsPerWeek < 0) {
      errors.push({ field: 'diet.meatMealsPerWeek', message: 'Meat meals per week must be a non-negative number' });
    } else if (d.meatMealsPerWeek > 35) {
      errors.push({ field: 'diet.meatMealsPerWeek', message: 'Meat meals per week cannot exceed 35 (max 5 meals/day)' });
    }
  }

  // Travel Validation
  if (!h.travel || typeof h.travel !== 'object') {
    errors.push({ field: 'travel', message: 'Travel habits are required' });
  } else {
    const tr = h.travel;
    if (typeof tr.shortHaulFlightsPerYear !== 'number' || Number.isNaN(tr.shortHaulFlightsPerYear) || tr.shortHaulFlightsPerYear < 0) {
      errors.push({ field: 'travel.shortHaulFlightsPerYear', message: 'Short haul flights must be a non-negative number' });
    } else if (tr.shortHaulFlightsPerYear > 200) {
      errors.push({ field: 'travel.shortHaulFlightsPerYear', message: 'Short haul flights exceed realistic annual limit (200)' });
    }

    if (typeof tr.longHaulFlightsPerYear !== 'number' || Number.isNaN(tr.longHaulFlightsPerYear) || tr.longHaulFlightsPerYear < 0) {
      errors.push({ field: 'travel.longHaulFlightsPerYear', message: 'Long haul flights must be a non-negative number' });
    } else if (tr.longHaulFlightsPerYear > 100) {
      errors.push({ field: 'travel.longHaulFlightsPerYear', message: 'Long haul flights exceed realistic annual limit (100)' });
    }

    if (typeof tr.trainKmPerYear !== 'number' || Number.isNaN(tr.trainKmPerYear) || tr.trainKmPerYear < 0) {
      errors.push({ field: 'travel.trainKmPerYear', message: 'Train km per year must be a non-negative number' });
    } else if (tr.trainKmPerYear > 100000) {
      errors.push({ field: 'travel.trainKmPerYear', message: 'Train km per year exceeds realistic annual limit (100,000 km)' });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Asserts that the input is a valid UserHabits, throwing an informative Error if not.
 */
export function assertValidUserHabits(habits: unknown): asserts habits is UserHabits {
  const result = validateUserHabits(habits);
  if (!result.isValid) {
    const errorDetails = result.errors.map((e) => `${e.field}: ${e.message}`).join('; ');
    throw new Error(`Invalid UserHabits provided: ${errorDetails}`);
  }
}
