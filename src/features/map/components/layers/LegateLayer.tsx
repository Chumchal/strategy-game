import { formatCountdown } from "@/features/military/utils/formatUtils";
import { getLegateRank } from "@/features/military/utils/legateBonusUtils";
import {
  describeLegate,
  findLegate,
  getLegateJourney,
  isLegateIdle,
} from "@/features/military/utils/legateUtils";
import { hexToPoint } from "../../utils/hexUtils";
import type { Point } from "../../utils/hexUtils";
import { getPointOnPath } from "../../utils/travelUtils";
import { getMissionPoint } from "./missionPosition";
import { TravellerRoute } from "./TravellerRoute";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
const COLOR = "#8b1a1a";
const IDLE_COLOR = "#8a8175";

// Legát říše: značka přilby u sídla, na cestě putuje po trase, v čele útoku jde s oddílem.
// Na výpravu odchází mimo mapu, proto tehdy zůstává u sídla zešedlý.
export function LegateLayer({ state, map, markerScale }: MapLayerProps) {
  const location = findLegate(state.settlements);
  const home = location && map.positions[location.settlement.id];
  if (!location || !home) return null;

  const { legate, settlement } = location;
  const journey = getLegateJourney(state);
  const isTravelling = legate.secondsLeft > 0;
  const mission = legate.leading === "mission" ? getMissionPoint(settlement, map) : null;
  const point: Point = journey
    ? getPointOnPath(journey.path, journey.share)
    : (mission ?? hexToPoint(home));
  // U sídla stojí nad ním, s oddílem vedle praporku, aby nic nezakrýval
  const offset = mission ? "translate(-18 0)" : isTravelling ? undefined : "translate(0 -58)";
  const isIdle = isLegateIdle(location) || legate.leading === "expedition";

  return (
    <>
      {journey && <TravellerRoute journey={journey} color={COLOR} />}
      <g
        className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        style={{ transform: `translate(${point.x}px, ${point.y}px) scale(${markerScale})` }}
      >
        <title>
          {`${getLegateRank(legate).label} ${legate.name}, ${isTravelling ? "cíl" : "sídlo"} ${settlement.name}: ${describeLegate(state)}`}
        </title>
        <g transform={offset}>
          <circle r="14" fill={isIdle ? IDLE_COLOR : COLOR} stroke={INK} strokeWidth="2" />
          {/* Přilba s chocholem */}
          <path
            d="M-8 -4 Q-6 -11 2 -10 Q9 -9 9 -2"
            fill="none"
            stroke="#e0b13a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M-7 6 V1 Q-7 -6 0 -6 Q7 -6 7 1 H1 V6 Z" fill="#fff6d8" />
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
              {formatCountdown(legate.secondsLeft)}
            </text>
          )}
        </g>
      </g>
    </>
  );
}
