import { memo } from "react";
import { RESOURCE_KEYS } from "@/core/types/game";
import type { ResourceKey } from "@/core/types/game";
import {
  EMPTY_EXPLORATION,
  getExplorationProgress,
  getFind,
} from "@/features/exploration/utils/explorationUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { getHexesWithin, hexKey, hexToPoint } from "../../utils/hexUtils";
import type { MapLayerProps } from "./types";

const INK = "#3a2a17";
// Posun značky pod střed pole, aby nezakrývala naleziště ani kresbu terénu
const MARK_OFFSET = 25;

const FIND_COLORS: Record<ResourceKey, string> = {
  jidlo: "#4f8a3a",
  drevo: "#8a5a2b",
  kamen: "#9a958a",
  zelezo: "#59636b",
  stribro: "#d5dbe0",
  zlato: "#f2c230",
  vliv: "#7a4a94",
};

interface MarksProps {
  seed: number;
  radius: number;
  explored: string[];
  // Klíče obsazených polí spojené do textu, aby se dal porovnat mezi vykresleními
  occupied: string;
}

// Otazník na neprozkoumaném poli, barevná tečka podle nalezené suroviny na prozkoumaném
const Marks = memo(function Marks({ seed, radius, explored, occupied }: MarksProps) {
  const exploredKeys = new Set(explored);
  const occupiedKeys = new Set(occupied.split(";"));
  return getHexesWithin(radius).map((coord) => {
    const key = hexKey(coord);
    if (occupiedKeys.has(key)) return null;
    const { x, y } = hexToPoint(coord);
    if (!exploredKeys.has(key)) {
      return (
        <text
          key={key}
          x={x}
          y={y + MARK_OFFSET + 5}
          textAnchor="middle"
          fontSize="15"
          fontWeight="700"
          fill={INK}
          fillOpacity="0.4"
        >
          ?
        </text>
      );
    }
    const { label, reward } = getFind(seed, coord);
    const resource = RESOURCE_KEYS.find((k) => reward[k]);
    if (!resource) return null;
    return (
      <circle
        key={key}
        cx={x}
        cy={y + MARK_OFFSET}
        r="4.5"
        fill={FIND_COLORS[resource]}
        stroke={INK}
        strokeWidth="1.2"
      >
        <title>{`${label}, ${RESOURCE_LABELS[resource]}: ${reward[resource]}`}</title>
      </circle>
    );
  });
});

// Neprozkoumaná pole, dosavadní nálezy a zvědové na cestě s obloukem průběhu
export function ExplorationLayer({ state, map, radius, markerScale }: MapLayerProps) {
  const exploration = state.exploration ?? EMPTY_EXPLORATION;
  const { party, explored } = exploration;
  const occupied = [
    ...Object.values(map.positions),
    ...state.settlements.flatMap((s) => (s.vici ?? []).map((v) => v.position)),
    ...(state.banditCamps ?? []).filter((c) => !c.hidden).map((c) => c.position),
    ...(party ? [party.position] : []),
  ]
    .map(hexKey)
    .join(";");
  const target = party && hexToPoint(party.position);

  return (
    <>
      <Marks seed={map.seed} radius={radius} explored={explored} occupied={occupied} />
      {target && (
        <g transform={`translate(${target.x} ${target.y}) scale(${markerScale})`} fill="none">
          <title>Zvědové na průzkumu</title>
          <circle r="16" fill="#f6ecd2" stroke={INK} strokeWidth="2" />
          <circle
            r="16"
            pathLength={1}
            transform="rotate(-90)"
            stroke="#e0b13a"
            strokeWidth="4"
            strokeDasharray={`${getExplorationProgress(exploration)} 1`}
          />
          <path d="M-9 0 Q0 -9 9 0 Q0 9 -9 0 Z" stroke={INK} strokeWidth="1.8" />
          <circle r="3" fill={INK} />
        </g>
      )}
    </>
  );
}
