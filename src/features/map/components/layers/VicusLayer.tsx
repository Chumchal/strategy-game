import { memo } from "react";
import type { TerrainKey } from "@/config/map";
import { VICUS_KINDS } from "@/config/vici";
import { getVicusProgress, isRichDeposit } from "@/features/vici/utils/vicusUtils";
import { getHexesWithin, hexKey, hexToPoint } from "../../utils/hexUtils";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
// Vici jsou menší než sídla a na velké mapě se zvětšují jen málo, aby nepřesahovaly pole
const BASE_SCALE = 0.8;
const MAX_SCALE = 1.15;

// Znak druhu vicu uvnitř kruhového štítku
function VicusGlyph({ terrain }: { terrain: TerrainKey }) {
  switch (terrain) {
    case "plain":
      return (
        <path
          d="M0 10 V-9 M0 -3 L-5 -8 M0 -3 L5 -8 M0 3 L-5 -2 M0 3 L5 -2 M0 9 L-5 4 M0 9 L5 4"
          stroke="#a87a14"
          strokeWidth="2.4"
        />
      );
    case "forest":
      return (
        <>
          <path d="M-7 9 L5 -8" stroke="#7a5426" strokeWidth="3" />
          <path d="M0 -9 L8 -3 Q10 -9 4 -12 Z" fill="#8f979c" stroke={INK} strokeWidth="1" />
        </>
      );
    case "hills":
      return (
        <path
          d="M-9 8 V0 H0 V8 Z M0 8 V0 H9 V8 Z M-5 0 V-8 H5 V0 Z"
          fill="#c9c1b0"
          stroke={INK}
          strokeWidth="1.4"
        />
      );
    case "mountains":
      return (
        <>
          <path d="M0 10 V-6" stroke="#7a5426" strokeWidth="3" />
          <path d="M-10 -2 Q0 -12 10 -2" stroke="#59636b" strokeWidth="3.4" />
        </>
      );
    case "water":
      return (
        <path
          d="M-9 0 Q-1 -8 6 0 L10 -5 V5 L6 0 Q-1 8 -9 0 Z"
          fill="#5f8a9e"
          stroke={INK}
          strokeWidth="1.2"
        />
      );
  }
}

// Vici sídel s linkou směrem k mateřskému sídlu, která začíná až za jeho ikonou; tečky ukazují úroveň, zlatý oblouk průběh stavby
export function VicusLayer({ state, map, markerScale }: MapLayerProps) {
  const scale = Math.min(markerScale * BASE_SCALE, MAX_SCALE);
  return state.settlements.flatMap((settlement) => {
    const home = map.positions[settlement.id];
    if (!home) return [];
    const from = hexToPoint(home);
    return (settlement.vici ?? []).map((vicus) => {
      const { x, y } = hexToPoint(vicus.position);
      const { level, terrain, construction } = vicus;
      return (
        <g key={vicus.id} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d={`M${(from.x + x) / 2} ${(from.y + y) / 2} L${x} ${y}`}
            stroke={INK}
            strokeOpacity="0.6"
            strokeWidth="2.5"
            strokeDasharray="2 6"
          />
          <g transform={`translate(${x} ${y}) scale(${scale})`}>
            <title>{`${VICUS_KINDS[terrain].label}, vicus sídla ${settlement.name}`}</title>
            <circle r="17" fill="#f6ecd2" stroke={INK} strokeWidth="2" />
            <g opacity={level === 0 ? 0.4 : 1}>
              <VicusGlyph terrain={terrain} />
            </g>
            {construction && (
              <circle
                r="17"
                pathLength={1}
                transform="rotate(-90)"
                stroke="#e0b13a"
                strokeWidth="4"
                strokeLinecap="butt"
                strokeDasharray={`${getVicusProgress(vicus)} 1`}
              />
            )}
            {Array.from({ length: level }, (_, i) => (
              <circle
                key={i}
                cx={(i - (level - 1) / 2) * 9}
                cy="19"
                r="3.6"
                fill="#8b1a1a"
                stroke="#f6ecd2"
                strokeWidth="1.2"
              />
            ))}
          </g>
        </g>
      );
    });
  });
}

// Překresluje se jen při změně velikosti mapy
const Deposits = memo(function Deposits({ seed, radius }: { seed: number; radius: number }) {
  return getHexesWithin(radius)
    .filter((coord) => isRichDeposit(seed, coord))
    .map((coord) => {
      const { x, y } = hexToPoint(coord);
      return (
        <path
          key={hexKey(coord)}
          transform={`translate(${x} ${y - 25})`}
          d="M0 -8 L7 0 L0 8 L-7 0 Z M-7 0 H7"
          fill="#f2c230"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <title>Bohaté naleziště</title>
        </path>
      );
    });
});

export function DepositLayer({ map, radius }: MapLayerProps) {
  return <Deposits seed={map.seed} radius={radius} />;
}
