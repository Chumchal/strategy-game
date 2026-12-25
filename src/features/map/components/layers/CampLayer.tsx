import { getDefenseStrength } from "@/features/military/utils/armyUtils";
import { getCampEstimate, getCampName } from "@/features/military/utils/banditCampUtils";
import type { CampRating } from "@/features/military/utils/banditCampUtils";
import { getHexDistance, hexToPoint } from "../../utils/hexUtils";
import { ShieldBadge } from "./ShieldBadge";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
const RATING_COLORS: Record<CampRating, string> = {
  slabý: "#3b7434",
  vyrovnaný: "#9a7a1e",
  silný: "#b4500f",
  drtivý: "#a81d12",
};

// Stan s ohništěm; doupě vůdce má navíc červený prapor
function CampIcon({ leader }: { leader: boolean }) {
  return (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      {leader && (
        <>
          <path d="M14 8 V-24" strokeWidth="2" />
          <path d="M14 -24 H30 L25 -18 L30 -12 H14 Z" fill="#8b1a1a" />
        </>
      )}
      <path d="M-16 10 L-4 -12 L8 10 Z" fill="#7a5a3a" />
      <path d="M-4 -12 L-1 10 H-7 Z" fill="#3a2a17" />
      <path d="M8 10 L16 -2 L24 10 Z" fill="#9c7a52" />
      <path d="M-2 16 Q2 8 6 16 Z" fill="#e8742a" stroke="#a8401a" />
    </g>
  );
}

// Odhalené tábory banditů s odhadem síly vůči obraně nejbližšího sídla
export function CampLayer({ state, map, markerScale }: MapLayerProps) {
  return (state.banditCamps ?? []).map((camp) => {
    if (camp.hidden) return null;
    const { x, y } = hexToPoint(camp.position);
    const nearest = state.settlements
      .filter((s) => map.positions[s.id])
      .sort(
        (a, b) =>
          getHexDistance(map.positions[a.id], camp.position) -
          getHexDistance(map.positions[b.id], camp.position)
      )[0];
    const defense = nearest ? getDefenseStrength(nearest, state.settlements) : 0;
    const estimate = getCampEstimate(camp, defense);
    const text =
      estimate.exact !== null ? String(estimate.exact) : `~${estimate.min}–${estimate.max}`;
    return (
      <g key={camp.id} transform={`translate(${x} ${y}) scale(${markerScale})`}>
        <title>{`${getCampName(camp)}: ${estimate.rating}${nearest ? ` pro sídlo ${nearest.name}` : ""}`}</title>
        <CampIcon leader={!!camp.leader} />
        <ShieldBadge
          x={0}
          y={-30}
          text={text}
          color={RATING_COLORS[estimate.rating]}
          title={
            estimate.exact !== null
              ? `Síla zjištěná jezdci: ${estimate.exact}`
              : `Odhad síly: ${estimate.min}–${estimate.max}; přesnou zjistí jezdci`
          }
        />
        {camp.leader && (
          <text
            y="34"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#8b1a1a"
            stroke="#f6ecd2"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {camp.leader}
          </text>
        )}
      </g>
    );
  });
}
