import type { Age } from "@/core/types/game";
import { countArmy, getStationedGarrisons } from "@/features/military/utils/armyUtils";
import { hexToPoint } from "../../utils/hexUtils";
import { ShieldBadge } from "./ShieldBadge";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";

function Hut({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 0 H7 V8 H-7 Z" fill="#ecdcb6" />
      <path d="M-10 1 L0 -9 L10 1 Z" fill="#a9512f" />
    </g>
  );
}

// Chrám se sloupy, základ ikon od věku Město
function Temple() {
  return (
    <>
      <path d="M-15 -5 L0 -16 L15 -5 Z" fill="#c4633c" />
      <path d="M-13 -5 H13 V-2 H-13 Z M-15 11 H15 V15 H-15 Z" fill="#f4ead0" />
      <path d="M-11 -2 h4 v13 h-4 Z M-2 -2 h4 v13 h-4 Z M7 -2 h4 v13 h-4 Z" fill="#f4ead0" />
    </>
  );
}

function Walls() {
  return <path d="M-25 17 V3 H-21 V7 H-17 V17 H17 V7 H21 V3 H25 V22 H-25 Z" fill="#cdbb93" />;
}

/**
 * Ikona sídla, která roste s jeho věkem: chýše, vesnice, chrám, opevněné město a metropole.
 * @param {Age} age - Věk sídla.
 * @returns {JSX.Element} - SVG kresba kolem počátku.
 */
export function SettlementIcon({ age }: { age: Age }) {
  const icons: Record<Age, React.ReactNode> = {
    Osada: <Hut x={0} y={0} />,
    Vesnice: (
      <>
        <Hut x={-10} y={-4} />
        <Hut x={10} y={-2} />
        <Hut x={0} y={7} />
      </>
    ),
    Město: <Temple />,
    Provincie: (
      <>
        <Temple />
        <Walls />
      </>
    ),
    Říše: (
      <>
        <circle r="31" fill="#e0b13a" />
        <circle r="26" fill="#8b1a1a" />
        <Temple />
        <Walls />
      </>
    ),
  };
  return (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      {icons[age]}
    </g>
  );
}

// Sídla s názvy a počtem jednotek cizích posádek
export function SettlementLayer({ state, map, markerScale }: MapLayerProps) {
  return state.settlements.map((settlement) => {
    const position = map.positions[settlement.id];
    if (!position) return null;
    const { x, y } = hexToPoint(position);
    const guests = getStationedGarrisons(settlement.id, state.settlements).reduce(
      (sum, { units }) => sum + countArmy(units),
      0
    );
    return (
      <g key={settlement.id} transform={`translate(${x} ${y}) scale(${markerScale})`}>
        <ellipse cy="12" rx="29" ry="13" fill="#2b1a10" opacity="0.22" />
        <SettlementIcon age={settlement.age} />
        {settlement.id === state.selectedSettlementId && (
          <path d="M-6 -41 H6 L0 -33 Z" fill="#e0b13a" stroke={INK} strokeWidth="1.5" />
        )}
        <text
          y="46"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill={INK}
          stroke="#f6ecd2"
          strokeWidth="4"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {settlement.name}
        </text>
        {guests > 0 && (
          <ShieldBadge
            x={24}
            y={-20}
            text={String(guests)}
            color="#2f5f86"
            title={`Posádky jiných sídel: ${guests} jednotek`}
          />
        )}
      </g>
    );
  });
}
