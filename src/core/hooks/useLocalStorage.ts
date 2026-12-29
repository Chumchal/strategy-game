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

// Klíče, jejichž poslední zápis selhal, a odložené zápisy
const failedKeys = new Set<string>();
const failureListeners = new Set<() => void>();
const pendingSaves = new Map<string, ReturnType<typeof setTimeout>>();

function saveValue(key: string) {
  clearTimeout(pendingSaves.get(key));
  pendingSaves.delete(key);
  const hadFailed = failedKeys.has(key);
  try {
    localStorage.setItem(key, JSON.stringify(values.get(key)));
    failedKeys.delete(key);
  } catch {
    // Úložiště je plné nebo blokované, hodnota platí do zavření stránky
    failedKeys.add(key);
  }
  if (failedKeys.has(key) !== hadFailed) failureListeners.forEach((notify) => notify());
}

// Odložené zápisy se musí stihnout, než se stránka zavře nebo ji prohlížeč na pozadí ukončí
function flushPendingSaves() {
  for (const key of [...pendingSaves.keys()]) saveValue(key);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushPendingSaves);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingSaves();
  });
}

function writeValue(key: string, value: unknown, saveDelayMs: number) {
  values.set(key, value);
  if (saveDelayMs === 0) {
    saveValue(key);
  } else if (!pendingSaves.has(key)) {
    pendingSaves.set(
      key,
      setTimeout(() => saveValue(key), saveDelayMs)
    );
  }
  subscribers.get(key)?.forEach((notify) => notify());
}

function subscribeFailures(notify: () => void) {
  failureListeners.add(notify);
  return () => {
    failureListeners.delete(notify);
  };
}

// Zda se poslední zápis klíče do úložiště nepodařil
export function useSaveFailed(key: string): boolean {
  return useSyncExternalStore(
    subscribeFailures,
    () => failedKeys.has(key),
    () => false
  );
}

/**
 * Hodnota uložená v localStorage a sdílená všemi instancemi se stejným klíčem. Změna se počítá
 * hned z aktuální hodnoty, ne až při vykreslení, takže se souběžné herní smyčky nepřepisují.
 * @param {string} key - Klíč v localStorage.
 * @param {T} initialValue - Hodnota, dokud v úložišti nic není, a při vykreslení na serveru.
 * @param {number} saveDelayMs - Zapisuje se nejvýš jednou za tuto dobu (a při opuštění stránky);
 *   0 = hned. Hodnota v paměti se mění vždy okamžitě.
 * @returns {Array} - Aktuální hodnota a funkce pro její změnu (nová hodnota, nebo funkce předchozí).
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  saveDelayMs = 0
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
      if (!Object.is(nextValue, current)) writeValue(key, nextValue, saveDelayMs);
    },
    [key, initial, saveDelayMs]
  );

  return [value, setValue];
}
