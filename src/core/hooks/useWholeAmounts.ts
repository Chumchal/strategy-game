"use client";

import { useCallback, useRef } from "react";
import type { ResourceAmounts, ResourceKey } from "@/core/types/game";

/**
 * Střádá zlomky surovin mezi herními smyčkami, aby se do stavu zapisovala jen celá čísla.
 * @returns {Function} - Funkce, která přičte množství suroviny a vrátí nastřádanou celou část.
 */
export function useWholeAmounts() {
  const remaindersRef = useRef<ResourceAmounts>({});

  return useCallback((key: ResourceKey, amount: number): number => {
    const total = (remaindersRef.current[key] ?? 0) + amount;
    const whole = Math.floor(total);
    remaindersRef.current[key] = total - whole;
    return whole;
  }, []);
}
