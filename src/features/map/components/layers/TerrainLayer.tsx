import { memo } from "react";
import { NEIGHBORS, TERRAINS, TERRITORY } from "@/config/map";
import type { TerrainKey } from "@/config/map";
import { getHexesWithin, getHexPoints, hexKey, hexToPoint } from "../../utils/hexUtils";
import { getTerrain, hashNumber } from "../../utils/terrainUtils";
import { getNeighbor, isInTerritory } from "../../utils/territoryUtils";
import type { MapLayerProps } from "./types";

const FOREIGN_COLORS = { barbarian: "#5a2d20", province: "#7d7058" };
const INK = "#5d4a2c";

// Kresba terénu kolem středu pole
function TerrainGlyph({ terrain }: { terrain: TerrainKey }) {
  switch (terrain) {
    case "forest":
      return (
        <path
          d="M-14 8 L-8 -6 L-2 8 Z M0 4 L7 -12 L14 4 Z M-3 16 L3 3 L9 16 Z"
          fill="#6f7d49"
          stroke="#525e35"
          strokeWidth="1"
        />
      );
    case "hills":
      return (
        <path
          d="M-20 8 Q-10 -10 0 8 M-4 12 Q8 -8 20 12"
          fill="none"
          stroke="#8f6a37"
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    case "mountains":
      return (
        <>
          <path d="M-20 14 L-6 -14 L4 6 L10 -6 L21 14 Z" fill="#8a7b6a" stroke={INK} />
          <path d="M-10 -6 L-6 -14 L-2 -6 L-6 -3 Z" fill="#f3ead6" />
        </>
      );
    case "water":
      return (
        <path
          d="M-16 -4 q4 -5 8 0 t8 0 t8 0 M-12 7 q4 -5 8 0 t8 0 t8 0"
          fill="none"
          stroke="#5f8a8e"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      );
    case "plain":
      return (
        <path
          d="M-9 5 l2 -5 l2 5 M6 -5 l2 -5 l2 5"
          fill="none"
          stroke="#b39c60"
          strokeWidth="1.2"
        />
      );
  }
}

interface TerrainProps {
  seed: number;
  radius: number;
}

// Překresluje se jen při změně velikosti mapy, ne každou sekundu se stavem hry
const Terrain = memo(function Terrain({ seed, radius }: TerrainProps) {
  return getHexesWithin(radius + TERRITORY.foreignRings).map((coord) => {
    const terrain = getTerrain(seed, coord);
    const { x, y } = hexToPoint(coord);
    const points = getHexPoints(coord);
    // Drobné posunutí kreseb, aby mapa nepůsobila jako dlaždice
    const shift = (salt: number) => (hashNumber(seed + salt, coord.q, coord.r) - 0.5) * 10;
    return (
      <g key={hexKey(coord)}>
        <polygon
          points={points}
          fill={TERRAINS[terrain].color}
          stroke="#8b7345"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <g transform={`translate(${(x + shift(7)).toFixed(1)} ${(y + shift(8)).toFixed(1)})`}>
          <TerrainGlyph terrain={terrain} />
        </g>
        {!isInTerritory(coord, radius) && (
          <polygon
            points={points}
            fill={FOREIGN_COLORS[getNeighbor(coord).kind]}
            fillOpacity="0.52"
          />
        )}
      </g>
    );
  });
});

export function TerrainLayer({ map, radius }: MapLayerProps) {
  return <Terrain seed={map.seed} radius={radius} />;
}

// Názvy sousedů ve středu jejich výseče za hranicí
export function NeighborLayer({ radius }: MapLayerProps) {
  // Mapa je nižší než širší, názvy proto leží na elipse
  const distanceX = hexToPoint({ q: radius + 2, r: 0 }).x * 0.95;
  const distanceY = hexToPoint({ q: 0, r: radius + 2 }).y;
  return NEIGHBORS.map(({ name, kind }, i) => {
    const angle = (i / NEIGHBORS.length) * 2 * Math.PI;
    return (
      <text
        key={name}
        x={Math.sin(angle) * distanceX}
        y={-Math.cos(angle) * distanceY}
        textAnchor="middle"
        dominantBaseline="middle"
        className="font-script"
        fontSize={26 + radius * 3}
        fill={kind === "barbarian" ? "#f3c9a8" : "#f6ecd2"}
        stroke="#2b1a10"
        strokeWidth="4"
        strokeOpacity="0.55"
        paintOrder="stroke"
      >
        {name}
      </text>
    );
  });
}
