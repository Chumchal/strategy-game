import type { MapState, Settlement } from "@/core/types/game";
import type { Point } from "../../utils/hexUtils";
import { getPointOnPath, getTravelRoute } from "../../utils/travelUtils";

// Kde je oddíl na cestě k táboru a zpět; null, když žádný není nebo jen zkoumá okolí
export function getMissionPoint(settlement: Settlement, map: MapState): Point | null {
  const { mission } = settlement.military;
  const home = map.positions[settlement.id];
  if (!mission?.target || !home || mission.kind === "survey") return null;
  const { path } = getTravelRoute(map, home, mission.target);
  const elapsed = 1 - mission.secondsLeft / Math.max(1, mission.duration);
  return getPointOnPath(path, elapsed < 0.5 ? elapsed * 2 : (1 - elapsed) * 2);
}
