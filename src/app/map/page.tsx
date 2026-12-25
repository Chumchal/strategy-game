"use client";

import { useGameLoops } from "@/core/hooks/useGameLoops";
import { MapLayout } from "@/features/map";

export default function MapPage() {
  const ready = useGameLoops();
  return ready ? <MapLayout /> : null;
}
