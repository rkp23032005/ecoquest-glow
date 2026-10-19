/**
 * Core domain types for EcoQuest Glow
 * Strict TypeScript, no any, fully documented.
 */

export const CATEGORIES = ['transport', 'electricity', 'diet', 'travel'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EmissionFactor {
  readonly id: string;
  readonly label: string;
  readonly value: number; // in kg CO2e per unit
  readonly unit: string; // e.g. "kg CO2e / km", "kg CO2e / kWh", "kg CO2e / year"
  readonly source: string;
  readonly sourceUrl?: string;
  readonly year: number;
  readonly notes?: string;
}

export type TransportMode =
  | 'petrol_car'
  | 'diesel_car'
  | 'cng_car'
  | 'ev_car'
  | 'two_wheeler_petrol'
  | 'two_wheeler_ev'
  | 'bus'
  | 'metro'
  | 'train'
  | 'auto_rickshaw'
  | 'walking'
  | 'cycling';

export interface TransportHabits {
  readonly primaryMode: TransportMode;
  readonly kmPerDay: number; // Daily commute distance in km
  readonly daysPerWeek: number; // Commute days per week (0-7)
  readonly carpoolOccupancy?: number; // Default 1 (solo)
}

export interface ElectricityHabits {
  readonly monthlyKWh: number; // Average monthly consumption in kWh
  readonly householdSize: number; // Number of people sharing the bill (>= 1)
  readonly hasSolar: boolean; // Whether household has rooftop solar PV
  readonly solarSharePercent?: number; // Share of electricity covered by solar (0-100)
  readonly ledSharePercent: number; // Share of lighting that is LED (0-100)
}

export const DIET_TYPES = ['vegan', 'vegetarian', 'eggetarian', 'non_vegetarian'] as const;
export type DietType = (typeof DIET_TYPES)[number];

export interface DietHabits {
  readonly type: DietType;
  readonly meatMealsPerWeek: number; // Relevant if non_vegetarian or occasional
}

export interface TravelHabits {
  readonly shortHaulFlightsPerYear: number; // Typically domestic / under 3 hours (< 1500 km)
  readonly longHaulFlightsPerYear: number; // Typically international / over 3 hours (> 1500 km)
  readonly trainKmPerYear: number; // Inter-city train travel in km per year
}

export interface UserHabits {
  readonly transport: TransportHabits;
  readonly electricity: ElectricityHabits;
  readonly diet: DietHabits;
  readonly travel: TravelHabits;
}

export interface CategoryBreakdown {
  readonly transport: number;
  readonly electricity: number;
  readonly diet: number;
  readonly travel: number;
}

export interface BenchmarkTarget {
  readonly id: string;
  readonly label: string;
  readonly valueKgPerYear: number; // in kg CO2e / year
  readonly source: string;
  readonly year: number;
  readonly notes?: string;
}

export interface BenchmarkComparison {
  readonly userTotalKg: number;
  readonly indiaAverageKg: number;
  readonly globalAverageKg: number;
  readonly parisTargetKg: number;
  readonly ratioToIndiaAverage: number; // e.g. 1.2x
  readonly ratioToGlobalAverage: number;
  readonly deltaToParisTargetKg: number; // positive = above target, negative = below target
  readonly status: 'below_target' | 'moderate' | 'high' | 'very_high';
}

export interface FootprintResult {
  readonly totalKgPerYear: number;
  readonly byCategory: CategoryBreakdown;
  readonly categoryPercentages: CategoryBreakdown;
  readonly perMonth: number; // total / 12
  readonly perDay: number; // total / 365
  readonly comparison: BenchmarkComparison;
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type HabitChanges = DeepPartial<UserHabits>;

export interface Scenario {
  readonly habitChanges: HabitChanges;
  readonly deltaKg: number; // baseline total - scenario total (positive = kg saved)
  readonly deltaPercent: number; // percentage saved relative to baseline
  readonly resultingFootprint: FootprintResult;
}

export const QUEST_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type QuestDifficulty = (typeof QUEST_DIFFICULTIES)[number];

export const QUEST_STATUSES = ['available', 'active', 'completed'] as const;
export type QuestStatus = (typeof QUEST_STATUSES)[number];

export interface Quest {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: Category;
  readonly kgSavedPerCompletion: number;
  readonly durationDays: number;
  readonly difficulty: QuestDifficulty;
  readonly status: QuestStatus;
  readonly actionableTip?: string;
  readonly completedAt?: string; // ISO date string
}

export interface Equivalents {
  readonly treesPerYear: number; // Trees needed to absorb this CO2 (~21 kg/tree/year)
  readonly kmDrivenPetrolCar: number; // Equivalent km in a standard petrol car
  readonly smartPhoneCharges: number; // Equivalent smartphone full charges
  readonly lpgCylinders: number; // Equivalent standard 14.2kg domestic LPG cylinders
}

export interface ValidationResult {
  readonly isValid: boolean;
  readonly errors: ReadonlyArray<{
    readonly field: string;
    readonly message: string;
  }>;
}
