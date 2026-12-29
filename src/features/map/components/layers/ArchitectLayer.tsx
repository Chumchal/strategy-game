import { formatCountdown } from "@/features/military/utils/formatUtils";
import { describeArchitect } from "@/features/townHall/utils/architectLabels";
import {
  getArchitectIdleReason,
  getArchitectJourney,
} from "@/features/townHall/utils/townHallUtils";
import { hexToPoint } from "../../utils/hexUtils";
import { getPointOnPath } from "../../utils/travelUtils";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
const COLOR = "#1f6f78";
const IDLE_COLOR = "#8a8175";

// Architekt říše: značka kružítka u sídla, na cestě putuje po vyznačené trase
export function ArchitectLayer({ state, map, markerScale }: MapLayerProps) {
  const { architect } = state;
  const target = architect && map.positions[architect.settlementId];
  if (!architect || !target) return null;

  const journey = getArchitectJourney(state);
  const isTravelling = architect.secondsLeft > 0;
  const { x, y } = journey ? getPointOnPath(journey.path, journey.share) : hexToPoint(target);
  const settlement = state.settlements.find((s) => s.id === architect.settlementId);
  const isIdle = !isTravelling && getArchitectIdleReason(state) !== null;
  const color = isIdle ? IDLE_COLOR : COLOR;

  return (
    <>
      {journey && (
        <polyline
          points={journey.path
            .map(hexToPoint)
            .map((p) => `${p.x},${p.y}`)
            .join(" ")}
          fill="none"
          stroke={COLOR}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="14 10"
          className="animate-map-march"
          pointerEvents="none"
        />
      )}
      <g
        className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        style={{ transform: `translate(${x}px, ${y}px) scale(${markerScale})` }}
      >
        <title>
          {`${architect.name ? `Architekt ${architect.name}` : "Architekt"}, ${isTravelling ? "cíl" : "sídlo"} ${settlement?.name}: ${describeArchitect(state)}`}
        </title>
        {/* V sídle stojí vlevo dole, kde nezakrývá obranu, posádky ani mobilizaci */}
        <g transform={isTravelling ? undefined : "translate(-40 10)"}>
          <circle r="14" fill={color} stroke={INK} strokeWidth="2" />
          <g fill="none" stroke="#fff6d8" strokeWidth="2.2" strokeLinecap="round">
            <path d="M-1 -4 L-6 8 M1 -4 L6 8 M-6 2 Q0 6 6 2" />
            <circle cy="-6.5" r="2.4" />
          </g>
          {isTravelling && (
            <text
              y="31"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={COLOR}
              stroke="#f6ecd2"
              strokeWidth="4"
              paintOrder="stroke"
            >
              {formatCountdown(architect.secondsLeft)}
            </text>
          )}
        </g>
      </g>
    </>
  );
}
