import { useState, useEffect, useCallback } from "react";

/**
 * A versioned, type-safe localStorage hook.
 * - Versions the schema so old/corrupted data is discarded safely.
 * - Catches JSON parse errors and corrupted payloads without crashing.
 * - Returns a stable setter that mirrors React.useState signature.
 */

const SCHEMA_VERSION = 1;

interface StoredEnvelope<T> {
  readonly v: number; // schema version
  readonly data: T;
  readonly savedAt: string; // ISO timestamp for debugging
}

function isEnvelope<T>(raw: unknown): raw is StoredEnvelope<T> {
  return (
    typeof raw === "object" &&
    raw !== null &&
    "v" in raw &&
    typeof (raw as Record<string, unknown>).v === "number" &&
    "data" in raw
  );
}

export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const readFromStorage = useCallback((): T => {
    if (typeof window === "undefined") return defaultValue;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;

      const parsed: unknown = JSON.parse(raw);

      // Accept versioned envelope
      if (isEnvelope<T>(parsed)) {
        if (parsed.v !== SCHEMA_VERSION) {
          // Schema mismatch — discard and use default
          localStorage.removeItem(key);
          return defaultValue;
        }
        return parsed.data;
      }

      // Corrupted / un-enveloped legacy data — discard
      localStorage.removeItem(key);
      return defaultValue;
    } catch {
      // JSON.parse failure — discard
      localStorage.removeItem(key);
      return defaultValue;
    }
  }, [key, defaultValue]);

  const [value, setValueState] = useState<T>(readFromStorage);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)): void => {
      setValueState((prev) => {
        const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;

        try {
          const envelope: StoredEnvelope<T> = {
            v: SCHEMA_VERSION,
            data: next,
            savedAt: new Date().toISOString(),
          };
          localStorage.setItem(key, JSON.stringify(envelope));
        } catch {
          // localStorage write failure (e.g., storage quota exceeded) — no crash
        }

        return next;
      });
    },
    [key]
  );

  const clearValue = useCallback((): void => {
    localStorage.removeItem(key);
    setValueState(defaultValue);
  }, [key, defaultValue]);

  // Sync across tabs
  useEffect(() => {
    const handleStorageEvent = (e: StorageEvent): void => {
      if (e.key === key) {
        setValueState(readFromStorage());
      }
    };
    window.addEventListener("storage", handleStorageEvent);
    return () => window.removeEventListener("storage", handleStorageEvent);
  }, [key, readFromStorage]);

  return [value, setValue, clearValue];
}
