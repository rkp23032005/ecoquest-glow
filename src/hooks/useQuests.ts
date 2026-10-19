import { useState, useEffect, useCallback, useMemo } from "react";
import { Quest, QuestStatus } from "@/types";
import { createDefaultQuests } from "@/data/quests";

const QUESTS_STORAGE_KEY = "ecoquest_quests_data_v1";
const SCHEMA_VERSION = 1;

interface StoredQuestData {
  v: number;
  quests: Quest[];
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null; // "YYYY-MM-DD"
  totalKgSaved: number;
}

export interface UseQuestsReturn {
  quests: Quest[];
  activeQuests: Quest[];
  availableQuests: Quest[];
  completedQuests: Quest[];
  currentStreak: number;
  bestStreak: number;
  totalKgSaved: number;
  acceptQuest: (id: string) => void;
  completeQuest: (id: string) => void;
  skipQuest: (id: string) => void;
  resetQuests: () => void;
}

function getTodayDateString(): string {
  // Use local date (en-CA gives YYYY-MM-DD format in the user's local timezone).
  // Avoids streak breaks at midnight IST when UTC date differs by a day.
  return new Date().toLocaleDateString('en-CA');
}

function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === yesterday.toLocaleDateString('en-CA');
}

export function useQuests(): UseQuestsReturn {
  // Read and initialize state from versioned localStorage
  const [data, setData] = useState<StoredQuestData>(() => {
    const defaults: StoredQuestData = {
      v: SCHEMA_VERSION,
      quests: createDefaultQuests(),
      currentStreak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      totalKgSaved: 0,
    };

    if (typeof window === "undefined") return defaults;

    try {
      const raw = localStorage.getItem(QUESTS_STORAGE_KEY);
      if (!raw) return defaults;

      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "v" in parsed &&
        (parsed as StoredQuestData).v === SCHEMA_VERSION &&
        Array.isArray((parsed as StoredQuestData).quests)
      ) {
        const stored = parsed as StoredQuestData;

        // Check streak decay if more than 1 day missed
        const today = getTodayDateString();
        let currentStreak = stored.currentStreak;
        if (
          stored.lastCompletedDate &&
          stored.lastCompletedDate !== today &&
          !isYesterday(stored.lastCompletedDate)
        ) {
          currentStreak = 0; // Streak decayed
        }

        // Check if there are newly created custom quests from the Simulator stored in ecoquest_saved_quests
        const simRaw = localStorage.getItem("ecoquest_saved_quests");
        let mergedQuests = stored.quests;
        if (simRaw) {
          try {
            const simQuests: Quest[] = JSON.parse(simRaw);
            const existingTitles = new Set(stored.quests.map((q) => q.title));
            const newFromSim = simQuests.filter((q) => !existingTitles.has(q.title));
            if (newFromSim.length > 0) {
              mergedQuests = [...newFromSim, ...stored.quests];
            }
          } catch {
            // ignore simulator parse error
          }
        }

        return {
          ...stored,
          quests: mergedQuests,
          currentStreak,
        };
      }

      // Schema mismatch or corrupted data: fallback
      return defaults;
    } catch {
      return defaults;
    }
  });

  // Write changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // quota or write error
    }
  }, [data]);

  // Derived quest groups
  const activeQuests = useMemo(
    () => data.quests.filter((q) => q.status === "active"),
    [data.quests]
  );

  const availableQuests = useMemo(
    () => data.quests.filter((q) => q.status === "available"),
    [data.quests]
  );

  const completedQuests = useMemo(
    () => data.quests.filter((q) => q.status === "completed"),
    [data.quests]
  );

  // Actions
  const acceptQuest = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === id ? { ...q, status: "active" as QuestStatus } : q
      ),
    }));
  }, []);

  const completeQuest = useCallback((id: string) => {
    const today = getTodayDateString();

    setData((prev) => {
      const target = prev.quests.find((q) => q.id === id);
      if (!target || target.status === "completed") return prev;

      const addedKg = target.kgSavedPerCompletion;
      const newTotalKgSaved = Number((prev.totalKgSaved + addedKg).toFixed(1));

      // Calculate streak logic
      let newStreak = prev.currentStreak;
      if (!prev.lastCompletedDate) {
        newStreak = 1;
      } else if (prev.lastCompletedDate === today) {
        // Already completed a quest today, keep streak
        newStreak = prev.currentStreak === 0 ? 1 : prev.currentStreak;
      } else if (isYesterday(prev.lastCompletedDate)) {
        newStreak = prev.currentStreak + 1;
      } else {
        newStreak = 1;
      }

      const newBestStreak = Math.max(prev.bestStreak, newStreak);

      return {
        ...prev,
        quests: prev.quests.map((q) =>
          q.id === id
            ? {
                ...q,
                status: "completed" as QuestStatus,
                completedAt: new Date().toISOString(),
              }
            : q
        ),
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        lastCompletedDate: today,
        totalKgSaved: newTotalKgSaved,
      };
    });
  }, []);

  const skipQuest = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === id ? { ...q, status: "available" as QuestStatus } : q
      ),
    }));
  }, []);

  const resetQuests = useCallback(() => {
    localStorage.removeItem(QUESTS_STORAGE_KEY);
    localStorage.removeItem("ecoquest_saved_quests");
    setData({
      v: SCHEMA_VERSION,
      quests: createDefaultQuests(),
      currentStreak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      totalKgSaved: 0,
    });
  }, []);

  return {
    quests: data.quests,
    activeQuests,
    availableQuests,
    completedQuests,
    currentStreak: data.currentStreak,
    bestStreak: data.bestStreak,
    totalKgSaved: data.totalKgSaved,
    acceptQuest,
    completeQuest,
    skipQuest,
    resetQuests,
  };
}
