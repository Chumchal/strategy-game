"use client";

import { useRouter } from "next/navigation";
import { SettlementChip } from "@/features/settlements/components/SettlementChip";
import { useMinigamesOverview } from "../hooks/useMinigames";
import { DiceIcon } from "./DiceIcon";

// Chip v panelu sídla, který vede na stránku miniher; ukazuje odemčené a připravené hry
export function MinigamesChip() {
  const router = useRouter();
  const overview = useMinigamesOverview();
  const unlocked = overview.filter((s) => s.unlocked);
  const ready = unlocked.filter((s) => s.cooldownRemaining === 0).length;

  return (
    <SettlementChip
      icon={<DiceIcon />}
      label="Minihry"
      badge={
        <span className={unlocked.length > 0 ? "text-roman-gold/70" : "text-roman-stone/50"}>
          {unlocked.length}/{overview.length}
        </span>
      }
      subline={
        unlocked.length === 0 ? (
          "Žádná hra zatím"
        ) : (
          <>
            Připraveno:{" "}
            <span className={ready > 0 ? "text-green-400" : "text-roman-stone/50"}>{ready}</span>
          </>
        )
      }
      isOpen={false}
      onToggle={() => router.push("/minigames")}
    />
  );
}
