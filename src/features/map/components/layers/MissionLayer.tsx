import {
  countArmy,
  getDetachmentStrength,
  getMilitaryEffects,
} from "@/features/military/utils/armyUtils";
import { CAMP_MISSION_LABELS, getSurveyRadius } from "@/features/military/utils/banditCampUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { HEX_SIZE, hexToPoint } from "../../utils/hexUtils";
import { getPointOnPath, getTravelRoute } from "../../utils/travelUtils";
import type { MapLayerProps } from "./types";

const COLORS = { raid: "#a81d12", recon: "#9a7a1e", survey: "#9a7a1e" };
const ARRIVAL_LABELS = { raid: "útok", recon: "průzkum", survey: "průzkum" };

// Oddíly sídel u táborů banditů (cesta tam a zpět) a průzkum okolí jako kruh dosahu
export function MissionLayer({ state, map, markerScale }: MapLayerProps) {
  return state.settlements.map((settlement) => {
    const mission = settlement.military.mission;
    const home = map.positions[settlement.id];
    if (!mission || !home) return null;
    const color = COLORS[mission.kind];
    const strength = Math.floor(
      getDetachmentStrength(mission.units, getMilitaryEffects(settlement))
    );
    const phase = mission.resolved ? "návrat" : "na cestě";
    const label = `${CAMP_MISSION_LABELS[mission.kind]} ze sídla ${settlement.name} (${phase}): síla ${strength}, ${countArmy(mission.units)} jednotek`;
    // Nejdřív čas do příchodu k cíli (útok, průzkum), po vyhodnocení čas do návratu
    const countdown = mission.resolved
      ? `návrat ${formatCountdown(mission.secondsLeft)}`
      : `${ARRIVAL_LABELS[mission.kind]} ${formatCountdown(mission.secondsLeft - mission.duration / 2)}`;

    if (mission.kind === "survey" || !mission.target) {
      const center = hexToPoint(home);
      const radius = (getSurveyRadius(settlement) + 0.5) * HEX_SIZE * Math.sqrt(3);
      return (
        <g key={settlement.id}>
          <title>{label}</title>
          <circle
            cx={center.x}
            cy={center.y}
            r={radius}
            fill={color}
            fillOpacity="0.06"
            stroke={color}
            strokeWidth="4"
            strokeDasharray="14 10"
            className="animate-map-march"
          />
          <text
            x={center.x}
            y={center.y - radius - 8}
            textAnchor="middle"
            fontSize={14 * markerScale}
            fontWeight="700"
            fill={color}
            stroke="#f6ecd2"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {countdown}
          </text>
        </g>
      );
    }

    const route = getTravelRoute(map, home, mission.target);
    const elapsed = 1 - mission.secondsLeft / Math.max(1, mission.duration);
    const share = elapsed < 0.5 ? elapsed * 2 : (1 - elapsed) * 2;
    // Praporek se rozšíří pro delší číslo síly
    const flagWidth = Math.max(22, String(strength).length * 7 + 10);
    const { x, y } = getPointOnPath(route.path, share);
    return (
      <g
        key={settlement.id}
        className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        style={{ transform: `translate(${x}px, ${y}px) scale(${markerScale})` }}
      >
        <title>{label}</title>
        <path d="M0 16 V-20" stroke="#3a2a17" strokeWidth="3" strokeLinecap="round" />
        <path
          d={`M0 -20 H${flagWidth} L${flagWidth - 6} -12 L${flagWidth} -4 H0 Z`}
          fill={color}
          stroke="#3a2a17"
        />
        <text
          x={(flagWidth - 6) / 2}
          y="-8"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#fff"
        >
          {strength}
        </text>
        <text
          y="31"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={color}
          stroke="#f6ecd2"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {countdown}
        </text>
      </g>
    );
  });
}
