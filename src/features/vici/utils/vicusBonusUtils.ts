import { HARASSMENT } from "@/config/military";
import { VICUS, VICUS_KINDS, VICUS_LEVELS } from "@/config/vici";
import type { ResourceKey, Settlement, Vicus } from "@/core/types/game";

// Smí importovat jen konfiguraci: závisí na něm výpočet produkce

export function getVicusResource({ terrain }: Pick<Vicus, "terrain">): ResourceKey {
  return VICUS_KINDS[terrain].resource;
}

// Bonus vicu dané úrovně (0.2 = +20 %); úroveň 0 ještě žádný nemá
export function getVicusBonus({ level, rich }: Pick<Vicus, "level" | "rich">): number {
  const config = VICUS_LEVELS[level - 1];
  return config ? config.bonus + (rich ? VICUS.richBonus : 0) : 0;
}

// Počet dokončených vici alespoň dané úrovně ve všech zadaných sídlech
export function countVici(settlements: Settlement[], minLevel = 1): number {
  return settlements.reduce(
    (sum, { vici = [] }) => sum + vici.filter(({ level }) => level >= minLevel).length,
    0
  );
}

// Součet bonusů všech vici sídla pro jednu surovinu; vici u tábora banditů vynášejí méně
export function getViciBonus({ vici = [], military }: Settlement, resource: ResourceKey): number {
  const harassed = military.harassment?.vici ?? [];
  return vici
    .filter((vicus) => getVicusResource(vicus) === resource)
    .reduce((sum, vicus) => {
      const factor = harassed.includes(vicus.id) ? 1 - HARASSMENT.vicusPenalty : 1;
      return sum + getVicusBonus(vicus) * factor;
    }, 0);
}
