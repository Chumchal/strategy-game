import type { GameState } from "@/core/types/game";
import { UNITS } from "@/config/military";
import { getBuildingName } from "@/features/buildings/utils/configUtils";
import { countVici } from "@/features/vici/utils/vicusBonusUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { QuestObjective } from "../types";
import {
  checkObjectiveMet,
  countBattlesWon,
  countBuildings,
  countCityFocuses,
  countStationedGarrisons,
  countUnits,
  getCapitalSatisfaction,
  getCapitalSecurity,
  getTotalPopulation,
} from "../utils/questUtils";

const CLASS_LABELS = { otroci: "Otroci", plebejci: "Plebejci", patricijove: "Patricijové" };

// Text cíle a jeho aktuální plnění
function describeObjective(
  obj: QuestObjective,
  gameState: GameState
): { label: string; progress: string } {
  switch (obj.type) {
    case "build":
      return {
        label: `Postav: ${getBuildingName(obj.buildingKey)} (úroveň ≥${obj.minLevel}) × ${obj.count}`,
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
    case "army":
      return {
        label: `Vojsko: ${UNITS[obj.unit].label} ≥ ${obj.amount}`,
        progress: `${countUnits(gameState, obj.unit)}/${obj.amount}`,
      };
    case "battles_won":
      return {
        label:
          obj.kind === "barbarians"
            ? `Odražené nájezdy barbarů: ${obj.count}`
            : `Odražené útoky: ${obj.count}`,
        progress: `${countBattlesWon(gameState, obj.kind)}/${obj.count}`,
      };
    case "garrisons":
      return {
        label: `Posádky v jiných sídlech: ${obj.count}`,
        progress: `${countStationedGarrisons(gameState)}/${obj.count}`,
      };
    case "triumphs":
      return {
        label: `Oslavené triumfy: ${obj.count}`,
        progress: `${gameState.militaryStats?.triumphs ?? 0}/${obj.count}`,
      };
    case "expeditions":
      return {
        label: `Úspěšné výpravy: ${obj.count}`,
        progress: `${gameState.militaryStats?.expeditionsDone ?? 0}/${obj.count}`,
      };
    case "camps_destroyed":
      return {
        label: `Zničené tábory banditů: ${obj.count}`,
        progress: `${gameState.militaryStats?.campsDestroyed ?? 0}/${obj.count}`,
      };
    case "leader_defeated":
      return {
        label: obj.count > 1 ? `Dopadení vůdci banditů: ${obj.count}` : "Dopaden vůdce banditů",
        progress: `${gameState.militaryStats?.leadersDefeated ?? 0}/${obj.count}`,
      };
    case "vici":
      return {
        label:
          obj.minLevel > 1
            ? `Vici na mapě (úroveň ≥${obj.minLevel}): ${obj.count}`
            : `Vici na mapě: ${obj.count}`,
        progress: `${countVici(gameState.settlements, obj.minLevel)}/${obj.count}`,
      };
    case "trades":
      return {
        label: `Nákup nebo prodej na tržišti: ${obj.count}`,
        progress: `${gameState.tradesDone ?? 0}/${obj.count}`,
      };
    case "explored":
      return {
        label: `Prozkoumaná pole na mapě: ${obj.count}`,
        progress: `${gameState.exploration?.explored.length ?? 0}/${obj.count}`,
      };
    case "purchase_agreement":
      return {
        label: `Obchodní dohoda na nákup: ${RESOURCE_LABELS[obj.resource]}`,
        progress: checkObjectiveMet(obj, gameState) ? "běží" : "neběží",
      };
    case "city_focus":
      return {
        label: `Města se zvoleným zaměřením: ${obj.count}`,
        progress: `${countCityFocuses(gameState)}/${obj.count}`,
      };
    case "architect":
      return {
        label: "Najmi v radnici architekta říše",
        progress: gameState.architect ? "najatý" : "nenajatý",
      };
    case "legate":
      return {
        label: "Najmi v Kůrii legáta",
        progress: gameState.settlements.some((s) => s.military.legate) ? "najatý" : "nenajatý",
      };
    case "satisfaction":
      return {
        label: `Spokojenost všech tříd hlavního sídla ≥ ${obj.amount}`,
        progress: `${Math.floor(getCapitalSatisfaction(gameState))}/${obj.amount}`,
      };
    case "security":
      return {
        label: `Bezpečnost hlavního sídla ≥ ${obj.amount}`,
        progress: `${Math.floor(getCapitalSecurity(gameState))}/${obj.amount}`,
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
