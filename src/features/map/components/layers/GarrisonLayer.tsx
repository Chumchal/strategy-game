import { countArmy } from "@/features/military/utils/armyUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { getPointOnPath, getSettlementRoute } from "../../utils/travelUtils";
import type { MapLayerProps } from "./types";

// Posádky na cestě mezi sídly
export function GarrisonLayer({ state, map, markerScale }: MapLayerProps) {
  return state.settlements.flatMap((owner) =>
    owner.military.garrisons.map((garrison) => {
      if (garrison.travelLeft <= 0) return null;
      const route = getSettlementRoute(map, owner.id, garrison.hostId);
      if (!route) return null;
      const total = garrison.travelTotal ?? route.seconds;
      const travelled = 1 - garrison.travelLeft / Math.max(1, total);
      const { x, y } = getPointOnPath(route.path, garrison.returning ? 1 - travelled : travelled);
      return (
        <g
          key={garrison.id}
          className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
          style={{ transform: `translate(${x}px, ${y}px) scale(${markerScale})` }}
        >
          <title>{`${garrison.reinforces ? "Posily" : "Posádka"} ze sídla ${owner.name}: ${countArmy(garrison.units)} jednotek`}</title>
          <path d="M0 16 V-20" stroke="#3a2a17" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 -20 H22 L16 -12 L22 -4 H0 Z" fill="#2f5f86" stroke="#3a2a17" />
          <text x="9" y="-8" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
            {countArmy(garrison.units)}
          </text>
          <text
            y="31"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#1f4562"
            stroke="#f6ecd2"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {formatCountdown(garrison.travelLeft)}
          </text>
        </g>
      );
    })
  );
}
