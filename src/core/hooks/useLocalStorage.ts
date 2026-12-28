"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

// Aktuální hodnoty klíčů, jediný zdroj pravdy pro všechny instance
const values = new Map<string, unknown>();
const subscribers = new Map<string, Set<() => void>>();

// Hodnota klíče; při prvním čtení se načte z localStorage
function readValue<T>(key: string, initialValue: T): T {
  if (!values.has(key)) {
    let value: unknown = initialValue;
    try {
      const item = localStorage.getItem(key);
      if (item !== null) value = JSON.parse(item);
    } catch {
      // Nedostupné úložiště nebo poškozený záznam: platí výchozí hodnota
    }
    values.set(key, value);
  }
  return values.get(key) as T;
}

function writeValue(key: string, value: unknown) {
  values.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Úložiště je plné nebo blokované, hodnota platí do zavření stránky
  }
  subscribers.get(key)?.forEach((notify) => notify());
}

/**
 * Hodnota uložená v localStorage a sdílená všemi instancemi se stejným klíčem. Změna se počítá
 * hned z aktuální hodnoty, ne až při vykreslení, takže se souběžné herní smyčky nepřepisují.
 * @param {string} key - Klíč v localStorage.
 * @param {T} initialValue - Hodnota, dokud v úložišti nic není, a při vykreslení na serveru.
 * @returns {Array} - Aktuální hodnota a funkce pro její změnu (nová hodnota, nebo funkce předchozí).
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // Stálá reference i pro výchozí hodnoty zapsané přímo ve volání
  const [initial] = useState<T>(() => initialValue);

  const subscribe = useCallback(
    (notify: () => void) => {
      const listeners = subscribers.get(key) ?? new Set();
      subscribers.set(key, listeners.add(notify));
      return () => {
        listeners.delete(notify);
      };
    },
    [key]
  );

  const value = useSyncExternalStore(
    subscribe,
    () => readValue(key, initial),
    () => initial
  );

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = readValue(key, initial);
      const nextValue = next instanceof Function ? next(current) : next;
      if (!Object.is(nextValue, current)) writeValue(key, nextValue);
    },
    [key, initial]
  );

  return [value, setValue];
}
