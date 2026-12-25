import { VICUS_LEVELS } from "@/config/vici";
import type { GameState, HexCoord, Vicus } from "@/core/types/game";
import { subtractResources } from "@/core/utils/resources";
import {
  getVicusBlocker,
  getVicusSite,
  getVicusUpgradeBlocker,
  isVicusFinished,
} from "@/features/vici/utils/vicusUtils";
import { findSettlement, mapSettlement, patchState } from "./stateHelpers";

function createConstruction(targetLevel: number): Vicus["construction"] {
  const { duration } = VICUS_LEVELS[targetLevel - 1];
  return { targetLevel, startedAt: new Date().toISOString(), duration };
}

/**
 * Zaplatí a zahájí stavbu nového vicu. Druh a případné naleziště určuje pole.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Mateřské sídlo.
 * @param {HexCoord} position - Pole na mapě.
 * @returns {GameState} - Nový stav, nebo tentýž, pokud vicus založit nelze.
 */
export function foundVicus(state: GameState, settlementId: string, position: HexCoord): GameState {
  const settlement = findSettlement(state, settlementId);
  if (!state.map || !settlement || getVicusBlocker(state, settlement, position)) return state;
  const vicus: Vicus = {
    id: crypto.randomUUID(),
    position,
    ...getVicusSite(state.map.seed, position),
    level: 0,
    construction: createConstruction(1),
  };
  return patchState(state, {
    resources: subtractResources(state.resources, VICUS_LEVELS[0].cost),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      vici: [...(s.vici ?? []), vicus],
    })),
  });
}

// Zaplatí a zahájí vylepšení vicu o úroveň; do dokončení platí dosavadní bonus
export function upgradeVicus(state: GameState, settlementId: string, vicusId: string): GameState {
  const settlement = findSettlement(state, settlementId);
  const vicus = settlement?.vici?.find((v) => v.id === vicusId);
  if (!settlement || !vicus || getVicusUpgradeBlocker(state, settlement, vicus)) return state;
  const construction = createConstruction(vicus.level + 1);
  return patchState(state, {
    resources: subtractResources(state.resources, VICUS_LEVELS[vicus.level].cost),
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      vici: s.vici?.map((v) => (v.id === vicusId ? { ...v, construction } : v)),
    })),
  });
}

// Zboří vicus, i rozestavěný; suroviny se nevracejí
export function demolishVicus(state: GameState, settlementId: string, vicusId: string): GameState {
  if (!findSettlement(state, settlementId)?.vici?.some((v) => v.id === vicusId)) return state;
  return patchState(state, {
    settlements: mapSettlement(state.settlements, settlementId, (s) => ({
      ...s,
      vici: s.vici?.filter((v) => v.id !== vicusId),
    })),
  });
}

// Dokončí vici, kterým do okamžiku `now` (ms) uplynula doba stavby
export function completeVici(state: GameState, now: number): GameState {
  const isDone = (vicus: Vicus) => isVicusFinished(vicus, now);
  if (!state.settlements.some((s) => s.vici?.some(isDone))) return state;
  return patchState(state, {
    settlements: state.settlements.map((settlement) => {
      if (!settlement.vici?.some(isDone)) return settlement;
      return {
        ...settlement,
        vici: settlement.vici.map((vicus) => {
          if (!vicus.construction || !isDone(vicus)) return vicus;
          const { construction, ...rest } = vicus;
          return { ...rest, level: construction.targetLevel };
        }),
      };
    }),
  });
}
