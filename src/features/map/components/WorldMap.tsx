"use client";

import { Maximize, Minus, Plus } from "lucide-react";
import { TERRITORY } from "@/config/map";
import type { GameState, HexCoord, MapState } from "@/core/types/game";
import { useMapView } from "../hooks/useMapView";
import {
  addHex,
  getHexPoints,
  getHexRadius,
  HEX_DIRECTIONS,
  HEX_SIZE,
  hexToPoint,
  MAP_CENTER,
  pointToHex,
} from "../utils/hexUtils";
import { getTerritoryRadius } from "../utils/territoryUtils";
import type { MapLayer } from "./layers/types";

// Rozměr mapy v polích, do kterého jsou značky v základní velikosti
const BASE_EXTENT = 7;

// Směry šipek na klávesnici jako indexy HEX_DIRECTIONS
const ARROW_DIRECTIONS: Record<string, number> = {
  ArrowRight: 0,
  ArrowDown: 1,
  ArrowLeft: 3,
  ArrowUp: 4,
};

interface WorldMapProps {
  state: GameState;
  map: MapState;
  layers: MapLayer[];
  selected: HexCoord | null;
  onSelect: (coord: HexCoord) => void;
  // Kresba nad terénem pod výběrem, např. vhodná místa pro sídlo
  overlay?: React.ReactNode;
  // Klíč, pod kterým si mapa pamatuje posun a přiblížení i po odchodu ze stránky
  viewKey?: string;
}

/**
 * Mapa říše v SVG s posunem, přiblížením a výběrem pole myší i šipkami. Obsah kreslí vrstvy.
 * @param {WorldMapProps} props - Stav hry, vrstvy a vybrané pole.
 * @returns {JSX.Element} - Mapa vyplňující nadřazený prvek.
 */
export function WorldMap({
  state,
  map,
  layers,
  selected,
  onSelect,
  overlay,
  viewKey,
}: WorldMapProps) {
  const radius = getTerritoryRadius(state.age);
  const extent = radius + TERRITORY.foreignRings;
  const halfWidth = hexToPoint({ q: extent, r: 0 }).x + HEX_SIZE;
  const halfHeight = hexToPoint({ q: 0, r: extent }).y + HEX_SIZE;

  const select = (coord: HexCoord) => {
    if (getHexRadius(coord) <= extent) onSelect(coord);
  };
  const { svgRef, svgProps, zoom, zoomIn, zoomOut, resetView } = useMapView(
    halfWidth,
    halfHeight,
    (point) => select(pointToHex(point)),
    viewKey
  );

  const markerScale = Math.max(1, extent / BASE_EXTENT / zoom);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const direction = ARROW_DIRECTIONS[e.key];
    if (direction !== undefined) {
      e.preventDefault();
      select(selected ? addHex(selected, HEX_DIRECTIONS[direction]) : MAP_CENTER);
    } else if (e.key === "+") zoomIn();
    else if (e.key === "-") zoomOut();
  };

  const controls = [
    { label: "Přiblížit", icon: <Plus size={16} />, onClick: zoomIn },
    { label: "Oddálit", icon: <Minus size={16} />, onClick: zoomOut },
    { label: "Celá mapa", icon: <Maximize size={16} />, onClick: resetView },
  ];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#4a3a26]">
      <svg
        ref={svgRef}
        {...svgProps}
        className="focus-visible:outline-roman-gold h-full w-full cursor-grab touch-none outline-offset-[-3px] select-none active:cursor-grabbing"
        role="application"
        aria-label="Mapa říše; pole vybereš kliknutím nebo šipkami"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {layers.map(({ id, Component }) => (
          <Component key={id} state={state} map={map} radius={radius} markerScale={markerScale} />
        ))}
        {overlay}
        {selected && (
          <polygon
            points={getHexPoints(selected)}
            fill="none"
            stroke="#fff6d8"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}
      </svg>

      <div className="absolute right-3 bottom-3 flex flex-col gap-1">
        {controls.map(({ label, icon, onClick }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            className="bg-roman-dark-lighter border-roman-stone-dark/60 text-roman-stone hover:border-roman-gold hover:text-roman-gold flex h-8 w-8 items-center justify-center border transition-colors"
          >
            {icon}
          </button>
        ))}
      </div>
    </div>
  );
}
