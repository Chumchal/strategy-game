import { ArchitectLayer } from "./ArchitectLayer";
import { BorderLayer, LimesLayer } from "./BorderLayers";
import { CampLayer } from "./CampLayer";
import { DefenseLayer } from "./DefenseLayer";
import { ExplorationLayer } from "./ExplorationLayer";
import { GarrisonLayer } from "./GarrisonLayer";
import { LegateLayer } from "./LegateLayer";
import { MissionLayer } from "./MissionLayer";
import { MobilizationLayer } from "./MobilizationLayer";
import { RoadLayer } from "./RoadLayer";
import { SettlementLayer } from "./SettlementLayer";
import { NeighborLayer, TerrainLayer } from "./TerrainLayer";
import { ThreatLayer } from "./ThreatLayer";
import { DepositLayer, VicusLayer } from "./VicusLayer";
import type { MapLayer } from "./types";

// Vrstvy mapy odspodu; nová funkce mapy se přidá jako další položka
export const MAP_LAYERS: MapLayer[] = [
  { id: "terrain", label: "Terén", Component: TerrainLayer, inPicker: true },
  { id: "border", label: "Hranice", Component: BorderLayer, inPicker: true },
  { id: "limes", label: "Hraniční val", Component: LimesLayer, toggleable: true },
  { id: "neighbors", label: "Sousedé", Component: NeighborLayer, toggleable: true, inPicker: true },
  {
    id: "deposits",
    label: "Naleziště",
    Component: DepositLayer,
    toggleable: true,
    inPicker: true,
  },
  { id: "exploration", label: "Průzkum", Component: ExplorationLayer, toggleable: true },
  { id: "roads", label: "Cesty", Component: RoadLayer, toggleable: true, inPicker: true },
  { id: "vici", label: "Vici", Component: VicusLayer, toggleable: true, inPicker: true },
  { id: "camps", label: "Tábory banditů", Component: CampLayer, toggleable: true, inPicker: true },
  { id: "settlements", label: "Sídla", Component: SettlementLayer, inPicker: true },
  { id: "mobilization", label: "Mobilizace", Component: MobilizationLayer, toggleable: true },
  { id: "architect", label: "Architekt", Component: ArchitectLayer, toggleable: true },
  { id: "missions", label: "Oddíly", Component: MissionLayer, toggleable: true },
  { id: "legate", label: "Legát", Component: LegateLayer, toggleable: true },
  { id: "garrisons", label: "Posádky", Component: GarrisonLayer, toggleable: true },
  { id: "threats", label: "Útoky", Component: ThreatLayer, toggleable: true },
  { id: "defense", label: "Obrana", Component: DefenseLayer, toggleable: true },
];
