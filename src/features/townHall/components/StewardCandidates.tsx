"use client";

import { STEWARD, STEWARD_TRAITS } from "@/config/steward";
import { useGame } from "@/core/contexts/GameContext";
import type { GameState, Settlement } from "@/core/types/game";
import { getHireBlocker, getStewardCandidates } from "../utils/townHallUtils";
import { CandidateCard } from "@/shared/ui/CandidateCard";

interface StewardCandidatesProps {
  settlement: Settlement;
  gameState: GameState;
}

// Výběr správce podsídla z kandidátů s různou povahou
export function StewardCandidates({ settlement, gameState }: StewardCandidatesProps) {
  const { hireSteward } = useGame();
  const blocker = getHireBlocker(gameState, settlement);

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {getStewardCandidates(gameState, settlement.id).map(({ name, trait }, index) => {
        const { label, description, salary = STEWARD.salary } = STEWARD_TRAITS[trait];
        return (
          <CandidateCard
            key={name}
            name={name}
            label={label}
            description={description}
            salary={salary}
            blocker={blocker}
            onHire={() => hireSteward(settlement.id, index)}
          />
        );
      })}
    </div>
  );
}
