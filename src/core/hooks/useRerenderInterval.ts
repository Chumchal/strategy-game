"use client";

import { useEffect, useState } from "react";

// Pravidelně překresluje komponentu, která zobrazuje hodnoty odvozené z aktuálního času
export function useRerenderInterval(intervalMs: number) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);
}
