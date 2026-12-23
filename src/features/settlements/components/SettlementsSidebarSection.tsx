"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { lowerAge } from "@/core/types/game";
import type { Settlement } from "@/core/types/game";
import { FoundSettlementModal } from "./FoundSettlementModal";
import { FoundingConditionsDialog } from "./FoundingConditionsDialog";
import {
  checkSettlementFoundingRequirements,
  getFoundingRequirements,
} from "@/features/age/utils/settlementAgeUtils";

function SettlementNode({
  settlement,
  settlements,
  depth,
}: {
  settlement: Settlement;
  settlements: Settlement[];
  depth: number;
}) {
  const { gameState, selectedSettlement, selectSettlement, canFound, foundSettlement } = useGame();
  const [founding, setFounding] = useState(false);
  const [showConditions, setShowConditions] = useState(false);

  const isSelected = selectedSettlement?.id === settlement.id;
  const children = settlements.filter((s) => s.parentId === settlement.id);
  const childAge = lowerAge(settlement.age);
  const canFoundHere = canFound(settlement.id);

  const foundingCheck =
    childAge && gameState
      ? checkSettlementFoundingRequirements(
          childAge,
          settlement,
          gameState.resources,
          gameState.settlements
        )
      : null;
  const conditionsMet = foundingCheck?.met ?? false;

  return (
    <div style={{ paddingLeft: depth * 16 }}>
      <button
        onClick={() => selectSettlement(settlement.id)}
        className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm transition-colors ${
          isSelected
            ? "text-roman-gold bg-roman-gold/10 font-semibold"
            : "text-roman-stone/80 hover:text-roman-stone hover:bg-roman-stone/5"
        }`}
      >
        <span className="text-roman-stone/40">📍</span>
        <span>{settlement.name}</span>
        <span className="text-roman-stone/40 ml-auto text-xs">({settlement.age})</span>
      </button>

      {children.map((child) => (
        <SettlementNode
          key={child.id}
          settlement={child}
          settlements={settlements}
          depth={depth + 1}
        />
      ))}

      {canFoundHere && childAge && (
        <div style={{ paddingLeft: 16 }} className="flex items-center gap-1">
          <button
            onClick={() => conditionsMet && setFounding(true)}
            disabled={!conditionsMet}
            className={`px-2 py-1 text-xs transition-colors ${
              conditionsMet
                ? "cursor-pointer text-green-400 hover:text-green-300"
                : "text-roman-stone/30 cursor-not-allowed"
            }`}
          >
            + Nová {childAge}
          </button>
          <button
            onClick={() => setShowConditions(true)}
            className="text-roman-stone/40 hover:text-roman-stone/70 cursor-pointer px-1 py-1 text-xs transition-colors"
            title="Podmínky pro nové sídlo"
          >
            info
          </button>
        </div>
      )}

      {showConditions && childAge && foundingCheck && (
        <FoundingConditionsDialog
          childAge={childAge}
          details={foundingCheck.details}
          onClose={() => setShowConditions(false)}
        />
      )}

      {founding && childAge && (
        <FoundSettlementModal
          parentName={settlement.name}
          newAge={childAge}
          resourceCost={getFoundingRequirements(childAge)?.resources}
          onConfirm={(name) => {
            foundSettlement(settlement.id, name);
            setFounding(false);
          }}
          onCancel={() => setFounding(false)}
        />
      )}
    </div>
  );
}

export function SettlementsSidebarSection() {
  const { gameState } = useGame();
  if (!gameState) return null;

  const { settlements } = gameState;
  const capital = settlements.find((s) => s.parentId === null);
  if (!capital) return null;

  return (
    <div className="overflow-y-auto py-2">
      <SettlementNode settlement={capital} settlements={settlements} depth={0} />
    </div>
  );
}
