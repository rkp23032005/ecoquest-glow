import { HabitChanges, FootprintResult } from "@/types";

export interface SavedScenario {
  id: string;
  name: string;
  createdAt: string;
  habitChanges: HabitChanges;
  deltaKg: number;
  deltaPercent: number;
  resultingTotalKg: number;
  resultingFootprint: FootprintResult;
}

export const MAX_SAVED_SCENARIOS = 3;
export const SAVED_SCENARIOS_STORAGE_KEY = "ecoquest_saved_scenarios";
