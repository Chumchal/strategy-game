"use client";

import { useState, useCallback, useEffect } from "react";

// Sdílená mapa subscriberů – všechny instance se stejným klíčem se vzájemně notifikují
const subscribers = new Map<string, Set<(value: unknown) => void>>();
const latestValues = new Map<string, unknown>();

function notify(key: string, value: unknown) {
  subscribers.get(key)?.forEach((fn) => fn(value));
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = localStorage.getItem(key);
      return item !== null ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    if (!subscribers.has(key)) subscribers.set(key, new Set());
    const handler = (value: unknown) => setStoredValue(value as T);
    subscribers.get(key)!.add(handler);
    return () => { subscribers.get(key)?.delete(handler); };
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // storage full or blocked
        }
        latestValues.set(key, nextValue);
        setTimeout(() => notify(key, latestValues.get(key)), 0);
        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
