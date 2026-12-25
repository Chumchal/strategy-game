import type { ComponentType } from "react";
import type { GameState, MapState } from "@/core/types/game";

// Data, která dostává každá vrstva mapy; kreslí se do společného SVG v jednotkách hexUtils
export interface MapLayerProps {
  state: GameState;
  map: MapState;
  // Poloměr území říše
  radius: number;
  // Zvětšení ikon a popisků, aby zůstaly čitelné i na celé velké mapě
  markerScale: number;
}

// Vrstva mapy; pořadí v seznamu určuje pořadí kreslení odspodu
export interface MapLayer {
  id: string;
  label: string;
  Component: ComponentType<MapLayerProps>;
  // Vrstvu lze na stránce mapy skrýt
  toggleable?: boolean;
  // Vrstva se kreslí i ve výběru místa pro sídlo
  inPicker?: boolean;
}
