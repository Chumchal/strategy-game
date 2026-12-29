import type { GameState } from "@/core/types/game";
import { canAfford } from "@/features/buildings/utils/requirementUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getArchitectTemplate, getRebuildStep } from "./layoutUtils";
import { getArchitectIdleReason, getArchitectStats } from "./townHallUtils";

// Co architekt právě dělá nebo proč nepracuje
export function describeArchitect(state: GameState): string {
  const { architect } = state;
  if (architect && architect.secondsLeft > 0) {
    return `Je na cestě, dorazí za ${formatCountdown(architect.secondsLeft)}`;
  }
  const idleReason = getArchitectIdleReason(state);
  if (!architect || idleReason) return idleReason ?? "";
  if (!architect.rebuild) return "Dohlíží na stavby";
  const settlement = state.settlements.find((s) => s.id === architect.settlementId);
  const template = getArchitectTemplate(state);
  if (!settlement || !template) return "K přestavbě potřebuje vzor";
  if (!getRebuildStep(state, settlement, template)) return "Přestavba je hotová";
  const { rebuildCost } = getArchitectStats(architect.specialty);
  if (!canAfford(state.resources, rebuildCost)) {
    return `Přestavba stojí, na další přesun je potřeba ${formatResourceAmounts(rebuildCost)}`;
  }
  return "Přestavuje sídlo";
}
