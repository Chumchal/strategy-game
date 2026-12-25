import type { Population, ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

// Množství surovin jako text, např. "Dřevo: 100, Kámen: 50"
export function formatResourceAmounts(amounts: ResourceAmounts): string {
  return getResourceEntries(amounts)
    .map(([key, amount]) => `${RESOURCE_LABELS[key]}: ${amount}`)
    .join(", ");
}

// Počty obyvatel se zkratkami tříd, např. "10 otr., 4 pleb."; nulové třídy vynechá
export function formatPopulationShort(
  { otroci, plebejci, patricijove }: Population,
  prefix = ""
): string {
  return [
    otroci > 0 && `${prefix}${otroci} otr.`,
    plebejci > 0 && `${prefix}${plebejci} pleb.`,
    patricijove > 0 && `${prefix}${patricijove} pat.`,
  ]
    .filter(Boolean)
    .join(", ");
}

// Poměrná změna v procentech se znaménkem, např. 0.1 → "+10 %"
export function formatPercentChange(value: number): string {
  const percent = Math.round(value * 100);
  if (percent === 0) return "0 %";
  return `${percent > 0 ? "+" : "−"}${Math.abs(percent)} %`;
}

// Přírůstek za sekundu při rychlosti 1x, např. "+0,35/s"
export function formatRate(value: number): string {
  return `+${value.toLocaleString("cs-CZ", { maximumFractionDigits: 2 })}/s`;
}

// Celé číslo s českým oddělením tisíců
export function formatWholeNumber(value: number): string {
  return Math.floor(value).toLocaleString("cs-CZ");
}
