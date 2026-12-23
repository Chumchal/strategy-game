"use client";

import { useGameLoops } from "@/core/hooks/useGameLoops";
import { MinigamesLayout } from "@/features/minigames";

export default function MinigamesPage() {
  const ready = useGameLoops();
  return ready ? <MinigamesLayout /> : null;
}
