import { Equivalents } from '@/types';

/**
 * Formats a value in kg CO2e with thousand separators.
 */
export function formatKg(kg: number): string {
  const rounded = Math.round(kg);
  return `${new Intl.NumberFormat('en-IN').format(rounded)} kg CO₂e`;
}

/**
 * Formats a value in metric tonnes of CO2e.
 */
export function formatTonnes(kg: number, decimals: number = 2): string {
  const tonnes = kg / 1000;
  return `${tonnes.toFixed(decimals)} tonnes CO₂e`;
}

/**
 * Formats savings delta with positive/negative indicator.
 */
export function formatDeltaKg(deltaKg: number): string {
  const rounded = Math.round(Math.abs(deltaKg));
  const formatted = new Intl.NumberFormat('en-IN').format(rounded);
  if (deltaKg > 0) {
    return `-${formatted} kg CO₂e saved`;
  }
  if (deltaKg < 0) {
    return `+${formatted} kg CO₂e increase`;
  }
  return `0 kg CO₂e change`;
}

/**
 * Converts kg CO2e into tangible, real-world Indian physical equivalents.
 *
 * 1. Trees per year: 1 mature tropical tree absorbs ~21 kg CO2e / year.
 *    Source: IPCC / Agroforestry Research Trust.
 * 2. Km driven in petrol car: ~0.155 kg CO2e / km.
 *    Source: ARAI / ICCT India.
 * 3. Smartphone charges: 1 full smartphone charge ~0.0082 kg CO2e.
 *    Source: EPA Greenhouse Gas Equivalencies Calculator.
 * 4. Domestic 14.2 kg LPG cylinders: 1 cylinder combustion ~42.5 kg CO2e.
 *    Source: Ministry of Petroleum & Natural Gas (MoPNG) / IPCC.
 */
export function calculateEquivalents(kg: number): Equivalents {
  const safeKg = Math.max(0, kg);

  const treesPerYear = Math.round(safeKg / 21);
  const kmDrivenPetrolCar = Math.round(safeKg / 0.155);
  const smartPhoneCharges = Math.round(safeKg / 0.0082);
  const lpgCylinders = Number((safeKg / 42.5).toFixed(1));

  return {
    treesPerYear,
    kmDrivenPetrolCar,
    smartPhoneCharges,
    lpgCylinders,
  };
}
