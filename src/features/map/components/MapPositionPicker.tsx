"use client";

import { useMemo } from "react";
import type { GameState, HexCoord, MapState } from "@/core/types/game";
import { getHexesWithin, getHexPoints, hexKey } from "../utils/hexUtils";
import { getPlacementBlocker } from "../utils/placementUtils";
import { getTerritoryRadius } from "../utils/territoryUtils";
import { MAP_LAYERS } from "./layers";
import { WorldMap } from "./WorldMap";

const PICKER_LAYERS = MAP_LAYERS.filter((layer) => layer.inPicker);

interface MapPositionPickerProps {
  state: GameState;
  map: MapState;
  value: HexCoord | null;
  onChange: (coord: HexCoord) => void;
  // Přesouvané sídlo; bez něj se vybírá místo pro nové
  movingId?: string;
}

// Mapa pro výběr místa sídla: vhodná pole jsou zelená, ostatní území ztmavené
export function MapPositionPicker({
  state,
  map,
  value,
  onChange,
  movingId,
}: MapPositionPickerProps) {
  const { settlements, banditCamps } = state;
  const radius = getTerritoryRadius(state.age);
  const overlay = useMemo(
    () =>
      getHexesWithin(radius).map((coord) => {
        const isFree =
          getPlacementBlocker(map, settlements, radius, coord, movingId, banditCamps) === null;
        return (
          <polygon
            key={hexKey(coord)}
            points={getHexPoints(coord)}
            fill={isFree ? "#3f8f3a" : "#2b1a10"}
            fillOpacity={isFree ? 0.35 : 0.22}
            stroke={isFree ? "#2f6d2b" : "none"}
            strokeWidth="2"
          />
        );
      }),
    [map, settlements, radius, movingId, banditCamps]
  );

  return (
    <WorldMap
      state={state}
      map={map}
      layers={PICKER_LAYERS}
      selected={value}
      onSelect={onChange}
      overlay={overlay}
    />
  );
}
