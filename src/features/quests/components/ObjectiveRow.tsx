import type { GameState } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { QuestObjective } from "../types";
import { checkObjectiveMet, countBuildings, getTotalPopulation } from "../utils/questUtils";

const CLASS_LABELS = { otroci: "Otroci", plebejci: "Plebejci", patricijove: "Patricijové" };

// Text cíle a jeho aktuální plnění
function describeObjective(
  obj: QuestObjective,
  gameState: GameState
): { label: string; progress: string } {
  switch (obj.type) {
    case "build":
      return {
        label: `Postav ${obj.buildingKey} (úroveň ≥${obj.minLevel}) × ${obj.count}`,
        progress: `${countBuildings(gameState, obj.buildingKey, obj.minLevel)}/${obj.count}`,
      };
    case "have_resource":
      return {
        label: `Zásoby: ${RESOURCE_LABELS[obj.resource]} ≥ ${obj.amount}`,
        progress: `${Math.floor(gameState.resources[obj.resource] ?? 0)}/${obj.amount}`,
      };
    case "pay_resource":
      return {
        label: `Zaplať: ${RESOURCE_LABELS[obj.resource]} ${obj.amount}`,
        progress: `${Math.floor(gameState.resources[obj.resource] ?? 0)} dostupné`,
      };
    case "population":
      return {
        label: `Populace: ${CLASS_LABELS[obj.cls]} ≥ ${obj.amount}`,
        progress: `${getTotalPopulation(gameState)[obj.cls]}/${obj.amount}`,
      };
    case "settlements":
      return {
        label: `Sídla věku ${obj.age}: ${obj.count}`,
        progress: `${gameState.settlements.filter((s) => s.age === obj.age).length}/${obj.count}`,
      };
  }
}

interface ObjectiveRowProps {
  obj: QuestObjective;
  gameState: GameState;
}

export function ObjectiveRow({ obj, gameState }: ObjectiveRowProps) {
  const met = checkObjectiveMet(obj, gameState);
  const { label, progress } = describeObjective(obj, gameState);

  return (
    <div className="flex items-start gap-2">
      <span
        className={`mt-0.5 text-xs leading-none ${met ? "text-green-400" : "text-roman-stone-dark"}`}
      >
        {met ? "✓" : "○"}
      </span>
      <div className="min-w-0 flex-1">
        <span
          className={`text-xs ${met ? "text-roman-stone/60 line-through" : "text-roman-stone/80"}`}
        >
          {label}
        </span>
        <span className={`ml-1.5 text-xs ${met ? "text-green-400" : "text-roman-gold"}`}>
          ({progress})
        </span>
      </div>
    </div>
  );
}
