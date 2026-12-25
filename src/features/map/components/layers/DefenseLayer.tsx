import { THREATS } from "@/config/military";
import { getDefenseStrength } from "@/features/military/utils/armyUtils";
import { formatWholeNumber } from "@/shared/utils/format";
import { hexToPoint } from "../../utils/hexUtils";
import { ShieldBadge } from "./ShieldBadge";
import type { MapLayerProps } from "./types";

const COLORS = { none: "#6f665a", calm: "#7a5a1e", enough: "#3b7434", weak: "#a81d12" };

// Síla obrany sídel včetně posádek. Při ohlášeném útoku platí proti jeho druhu a barva ukazuje,
// zda na útočníky stačí.
export function DefenseLayer({ state, map, markerScale }: MapLayerProps) {
  return state.settlements.map((settlement) => {
    const position = map.positions[settlement.id];
    if (!position) return null;
    const { x, y } = hexToPoint(position);
    const { threat } = settlement.military;
    const defense = getDefenseStrength(settlement, state.settlements, threat?.kind);
    const text = formatWholeNumber(defense);

    let color = defense >= 1 ? COLORS.calm : COLORS.none;
    if (threat) color = defense >= threat.strength ? COLORS.enough : COLORS.weak;

    return (
      <g key={settlement.id} transform={`translate(${x} ${y}) scale(${markerScale})`}>
        <ShieldBadge
          x={-24}
          y={-20}
          text={text}
          color={color}
          title={
            threat
              ? `Síla obrany: ${text}, ${THREATS[threat.kind].label.toLowerCase()}: ~${threat.strength}`
              : `Síla obrany: ${text}`
          }
        />
      </g>
    );
  });
}
