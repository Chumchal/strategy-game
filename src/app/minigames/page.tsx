"use client";

import { useGameLoops } from "@/core/hooks/useGameLoops";
import { MinigamesLayout } from "@/features/minigames";

export default function MinigamesPage() {
  // Během miniher nezačne žádný nový útok
  const ready = useGameLoops(true);
  return ready ? <MinigamesLayout /> : null;
}
