"use client";

import { useState } from "react";
import type { TradeDirection } from "../types";

// Směr obchodu podle znaménka: záporné množství je prodej, kladné nákup
export function getTradeDirection(signedAmount: number): TradeDirection | null {
  if (signedAmount === 0) return null;
  return signedAmount < 0 ? "sell" : "buy";
}

/**
 * Drží množství nastavené k obchodu a průběžně ho omezuje aktuálními zásobami.
 * @param {number} maxSell - Nejvyšší možný prodej.
 * @param {number} maxBuy - Nejvyšší možný nákup.
 * @returns {object} - Množství se znaménkem (units), jeho velikost, směr obchodu a funkce pro změnu.
 */
export function useTradeAmount(maxSell: number, maxBuy: number) {
  const [rawUnits, setRawUnits] = useState(0);
  const clamp = (value: number) => Math.max(-maxSell, Math.min(maxBuy, value));
  const units = clamp(rawUnits);

  return {
    units,
    amount: Math.abs(units),
    direction: getTradeDirection(units),
    setUnits: (value: number) => setRawUnits(clamp(value)),
    reset: () => setRawUnits(0),
  };
}
