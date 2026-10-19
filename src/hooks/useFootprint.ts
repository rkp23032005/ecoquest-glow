import { useState, useEffect, useCallback, useMemo } from "react";
import { UserHabits, FootprintResult, Equivalents } from "@/types";
import { calculateFootprint } from "@/lib/calculations";
import { calculateEquivalents } from "@/lib/formatters";

const HABITS_STORAGE_KEY = "ecoquest_result_habits";

export interface UseFootprintReturn {
  habits: UserHabits | null;
  result: FootprintResult | null;
  equivalents: Equivalents | null;
  hasData: boolean;
  saveHabits: (habits: UserHabits) => void;
  clearHabits: () => void;
}

export function useFootprint(): UseFootprintReturn {
  const [habits, setHabitsState] = useState<UserHabits | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(HABITS_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as UserHabits;
    } catch {
      return null;
    }
  });

  // Calculate footprint result from habits safely
  const result = useMemo<FootprintResult | null>(() => {
    if (!habits) return null;
    try {
      return calculateFootprint(habits);
    } catch {
      return null;
    }
  }, [habits]);

  // Calculate equivalents safely
  const equivalents = useMemo<Equivalents | null>(() => {
    if (!result) return null;
    return calculateEquivalents(result.totalKgPerYear);
  }, [result]);

  const saveHabits = useCallback((newHabits: UserHabits) => {
    try {
      localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(newHabits));
      setHabitsState(newHabits);
    } catch {
      // ignore storage error
    }
  }, []);

  const clearHabits = useCallback(() => {
    try {
      localStorage.removeItem(HABITS_STORAGE_KEY);
      setHabitsState(null);
    } catch {
      // ignore storage error
    }
  }, []);

  // Listen for storage changes across tabs or other components
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === HABITS_STORAGE_KEY) {
        if (!e.newValue) {
          setHabitsState(null);
        } else {
          try {
            setHabitsState(JSON.parse(e.newValue) as UserHabits);
          } catch {
            setHabitsState(null);
          }
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return {
    habits,
    result,
    equivalents,
    hasData: result !== null,
    saveHabits,
    clearHabits,
  };
}
