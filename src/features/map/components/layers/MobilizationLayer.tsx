import { getMobilizationShare, getMobilizedCount } from "@/features/military/utils/armyUtils";
import { hexToPoint } from "../../utils/hexUtils";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
const FLAG = "#b4500f";

// Sídla s mobilizovanými plebejci: korouhev s podílem mobilizace vpravo dole u sídla
export function MobilizationLayer({ state, map, markerScale }: MapLayerProps) {
  return state.settlements.map((settlement) => {
    const position = map.positions[settlement.id];
    const share = getMobilizationShare(settlement);
    if (!position || share <= 0) return null;
    const { x, y } = hexToPoint(position);
    const percent = Math.round(share * 100);

    return (
      <g key={settlement.id} transform={`translate(${x} ${y}) scale(${markerScale})`}>
        <g transform="translate(26 0)">
          <title>
            {`Mobilizace ${percent} % plebejců (${getMobilizedCount(settlement)} mužů), produkce −${percent} %`}
          </title>
          <path d="M0 -6 V26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M0 -6 H32 L27 2 L32 10 H0 Z" fill={FLAG} stroke={INK} strokeWidth="1.5" />
          <text x="14" y="6.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
            {percent} %
          </text>
        </g>
      </g>
    );
  });
}
