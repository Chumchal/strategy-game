import { getBorderEdges } from "../../utils/territoryUtils";
import type { BorderEdge } from "../../utils/territoryUtils";
import { getLimesWall } from "../../utils/threatMapUtils";
import type { MapLayerProps } from "./types";

function toPath(edges: BorderEdge[]): string {
  return edges.map(({ from, to }) => `M${from.x} ${from.y}L${to.x} ${to.y}`).join("");
}

// Hranice říše; směrem k barbarům červená
export function BorderLayer({ radius }: MapLayerProps) {
  const edges = getBorderEdges(radius);
  return (["province", "barbarian"] as const).map((kind) => (
    <path
      key={kind}
      d={toPath(edges.filter((edge) => edge.kind === kind))}
      fill="none"
      stroke={kind === "barbarian" ? "#9c2a1c" : "#8a5a16"}
      strokeWidth="5"
      strokeDasharray="13 9"
      strokeLinecap="round"
    />
  ));
}

// Hraniční val: zeď s věžemi podél barbarské hranice, nefunkční je vybledlý
export function LimesLayer({ state, radius }: MapLayerProps) {
  const wall = getLimesWall(state.settlements, radius);
  if (!wall) return null;
  const path = toPath(wall.edges);
  const width = 7 + wall.level * 2;
  return (
    <g opacity={wall.active ? 1 : 0.4}>
      <title>{`Hraniční val, úroveň ${wall.level}${wall.active ? "" : " (nefunguje)"}`}</title>
      <path d={path} stroke="#3f3427" strokeWidth={width + 4} strokeLinecap="round" />
      <path d={path} stroke="#d8c9a6" strokeWidth={width} strokeLinecap="round" />
      <path d={path} stroke="#8a7a5c" strokeWidth={width - 4} strokeDasharray="6 5" />
      {wall.edges
        .filter((_, i) => i % 3 === 1)
        .map(({ from }) => (
          <path
            key={`${from.x},${from.y}`}
            transform={`translate(${from.x} ${from.y})`}
            d="M-9 11 V-11 H-5 V-7 H-2 V-11 H2 V-7 H5 V-11 H9 V11 Z"
            fill="#e6d9ba"
            stroke="#3f3427"
            strokeWidth="2"
          />
        ))}
    </g>
  );
}
