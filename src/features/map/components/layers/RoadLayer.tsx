import type { HexCoord } from "@/core/types/game";
import { hexToPoint } from "../../utils/hexUtils";
import { getRoadProgress } from "../../utils/roadNetworkUtils";
import type { MapLayerProps } from "./types";

function toLine(path: HexCoord[]): string {
  return path
    .map((coord, i) => {
      const { x, y } = hexToPoint(coord);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
}

// Vzhled cesty: tečkovaná polní, plná štěrková a široká dlážděná
function RoadLine({ d, level }: { d: string; level: number }) {
  if (level === 0) return null;
  if (level === 1) {
    return <path d={d} stroke="#7a5426" strokeWidth="5" strokeDasharray="1 10" />;
  }
  const isPaved = level >= 3;
  return (
    <>
      <path d={d} stroke="#5b4426" strokeWidth={isPaved ? 13 : 8} />
      <path d={d} stroke={isPaved ? "#e4dac2" : "#c69c5d"} strokeWidth={isPaved ? 9 : 4.5} />
      {isPaved && (
        <path d={d} stroke="#8d8065" strokeWidth="9" strokeDasharray="1.5 9" strokeLinecap="butt" />
      )}
    </>
  );
}

// Cesty mezi sídly; vyšší úrovně nahoře, u rozestavěných přibývá zlatá linka
export function RoadLayer({ map }: MapLayerProps) {
  const roads = [...map.roads].sort((a, b) => a.level - b.level);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {roads.map((road) => {
        const d = toLine(road.path);
        return (
          <g key={road.id}>
            <RoadLine d={d} level={road.level} />
            {road.construction && (
              <>
                <path d={d} stroke="#5b4426" strokeWidth="2" strokeDasharray="6 8" />
                <path
                  d={d}
                  pathLength={1}
                  stroke="#e0b13a"
                  strokeWidth="5"
                  strokeLinecap="butt"
                  strokeDasharray={`${getRoadProgress(road)} 1`}
                />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}
