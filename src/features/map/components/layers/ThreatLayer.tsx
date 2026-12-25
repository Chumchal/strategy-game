import { THREATS } from "@/config/military";
import type { HexCoord, Threat } from "@/core/types/game";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { hexToPoint } from "../../utils/hexUtils";
import type { Point } from "../../utils/hexUtils";
import { getThreatOrigin } from "../../utils/threatMapUtils";
import { getPointOnPath, getTravelRoute } from "../../utils/travelUtils";
import type { MapLayerProps } from "./types";

const RED = "#a81d12";
// Odstup hrotu šipky od středu sídla
const ARROW_GAP = 40;

// Postup nepřítele 0–1 podle uplynulé části varování
function getProgress(threat: Threat): number {
  return Math.min(1, Math.max(0, 1 - threat.secondsLeft / threat.warningSeconds));
}

// Značka postupujícího nepřítele
function EnemyMarker() {
  return (
    <>
      <circle r="15" fill={RED} stroke="#f6ecd2" strokeWidth="2.5" />
      <path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#f6ecd2" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

// Nájezd z tábora banditů: tlupa táhne po trase přes terén a cesty až k sídlu
function RoutePath({
  path,
  threat,
  markerScale,
}: {
  path: HexCoord[];
  threat: Threat;
  markerScale: number;
}) {
  const points = path.map(hexToPoint);
  const { x, y } = getPointOnPath(path, getProgress(threat));
  return (
    <>
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        className="animate-map-march"
        stroke={RED}
        strokeWidth="6"
        strokeDasharray="14 10"
        strokeLinejoin="round"
      />
      <g
        className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        style={{ transform: `translate(${x}px, ${y}px) scale(${markerScale})` }}
      >
        <EnemyMarker />
      </g>
    </>
  );
}

// Útok odjinud (barbaři, hry bez tábora): rovná šipka od místa původu k sídlu
function StraightArrow({
  origin,
  target,
  threat,
  markerScale,
}: {
  origin: Point;
  target: Point;
  threat: Threat;
  markerScale: number;
}) {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const end = Math.max(0, Math.hypot(dx, dy) - ARROW_GAP * markerScale);
  const travelled = end * getProgress(threat);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${origin.x} ${origin.y}) rotate(${angle})`}>
      <path
        d={`M0 0 H${end}`}
        className="animate-map-march"
        stroke={RED}
        strokeWidth="6"
        strokeDasharray="14 10"
      />
      <path d={`M${end + 6} 0 l-18 -11 v22 Z`} fill={RED} />
      <g
        className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        style={{ transform: `translateX(${travelled}px)` }}
      >
        <g transform={`rotate(${-angle}) scale(${markerScale})`}>
          <EnemyMarker />
        </g>
      </g>
    </g>
  );
}

// Ohlášené útoky: trasa nebo šipka od místa původu, postup nepřítele a odpočet
export function ThreatLayer({ state, map, radius, markerScale }: MapLayerProps) {
  return state.settlements.map((settlement) => {
    const { threat } = settlement.military;
    const position = map.positions[settlement.id];
    if (!threat || !position) return null;

    const target = hexToPoint(position);
    const camp = threat.campId && state.banditCamps?.find((c) => c.id === threat.campId);
    const text = `${THREATS[threat.kind].label} ${formatCountdown(threat.secondsLeft)}`;

    let approach = null;
    if (camp) {
      const { path } = getTravelRoute(map, camp.position, position);
      approach = <RoutePath path={path} threat={threat} markerScale={markerScale} />;
    } else {
      const originHex = getThreatOrigin(map, radius, settlement, threat.kind);
      if (originHex) {
        approach = (
          <StraightArrow
            origin={hexToPoint(originHex)}
            target={target}
            threat={threat}
            markerScale={markerScale}
          />
        );
      }
    }

    return (
      <g key={settlement.id}>
        {approach}
        <g transform={`translate(${target.x} ${target.y}) scale(${markerScale})`}>
          <circle
            r="36"
            fill="none"
            stroke={RED}
            strokeWidth="5"
            className="animate-pulse motion-reduce:animate-none"
          />
          <text
            y="-46"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill={RED}
            stroke="#f6ecd2"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {text}
          </text>
        </g>
      </g>
    );
  });
}
