import { LEGATE, LEGATE_RANKS, LEGATE_SPECIALTIES } from "@/config/legate";
import type { Legate, Settlement } from "@/core/types/game";

// Tento soubor čte i výpočet produkce, proto smí importovat jen konfiguraci

// Dosažená hodnost podle bodů za vítězství
export function getLegateRank({ victories }: Legate) {
  return LEGATE_RANKS.findLast(({ from }) => victories >= from) ?? LEGATE_RANKS[0];
}

// Legát, který v sídle právě působí: je na místě, zdravý, zaplacený a nevede oddíl
export function getHomeLegate({ military }: Settlement): Legate | null {
  const { legate } = military;
  if (!legate?.ready || legate.leading) return null;
  return legate.secondsLeft <= 0 && legate.injuredFor <= 0 ? legate : null;
}

// Legát, který vede daný oddíl sídla
export function getLeadingLegate(
  { military }: Settlement,
  slot: NonNullable<Legate["leading"]>
): Legate | null {
  const { legate } = military;
  return legate?.ready && legate.leading === slot && legate.injuredFor <= 0 ? legate : null;
}

export interface LegateCombatBonus {
  // Podíl síly navíc
  strength: number;
  // Snížení ztrát, přičítá se k lazaretu
  lossReduction: number;
}

function getCombatBonus(legate: Legate | null, role: "defense" | "attack"): LegateCombatBonus {
  if (!legate) return { strength: 0, lossReduction: 0 };
  const specialty = LEGATE_SPECIALTIES[legate.specialty];
  return {
    strength: getLegateRank(legate).bonus + (specialty[role] ?? 0),
    lossReduction: specialty.lossReduction ?? 0,
  };
}

export function getLegateDefenseBonus(settlement: Settlement): LegateCombatBonus {
  return getCombatBonus(getHomeLegate(settlement), "defense");
}

// Bonus oddílu, který legát vede nebo by vedl
export function getLegateAttackBonus(legate: Legate | null): LegateCombatBonus {
  return getCombatBonus(legate, "attack");
}

// Násobič tempa mobilizace i propouštění
export function getMobilizationSpeed(settlement: Settlement): number {
  const legate = getHomeLegate(settlement);
  if (!legate) return 1;
  return 1 + (LEGATE_SPECIALTIES[legate.specialty].mobilizationSpeed ?? LEGATE.mobilizationSpeed);
}

// Násobič poklesu produkce při mobilizaci
export function getMobilizationPenaltyFactor(settlement: Settlement): number {
  const legate = getHomeLegate(settlement);
  return (legate && LEGATE_SPECIALTIES[legate.specialty].mobilizationPenalty) ?? 1;
}

export function getLegateRecruitSpeed(settlement: Settlement): number {
  const legate = getHomeLegate(settlement);
  return (legate && LEGATE_SPECIALTIES[legate.specialty].recruitSpeed) ?? 0;
}
