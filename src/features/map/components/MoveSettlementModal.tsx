"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import type { HexCoord, Settlement } from "@/core/types/game";
import { Modal } from "@/shared/ui/Modal";
import { getMoveBlocker, getPlacementBlocker } from "../utils/placementUtils";
import { getTerritoryRadius } from "../utils/territoryUtils";
import { MapPositionPicker } from "./MapPositionPicker";

interface MoveSettlementModalProps {
  settlement: Settlement;
  onClose: () => void;
  onMoved: (position: HexCoord) => void;
}

// Výběr nového místa sídla s upozorněním na zaniklé cesty a vici
export function MoveSettlementModal({ settlement, onClose, onMoved }: MoveSettlementModalProps) {
  const { gameState, moveSettlement } = useGame();
  const [position, setPosition] = useState<HexCoord | null>(null);
  const map = gameState?.map;
  if (!gameState || !map) return null;

  const lostRoads = map.roads.filter(
    (r) => r.fromId === settlement.id || r.toId === settlement.id
  ).length;
  const lostVici = settlement.vici?.length ?? 0;
  const blocker =
    getMoveBlocker(settlement, gameState.settlements) ??
    (position &&
      getPlacementBlocker(
        map,
        gameState.settlements,
        getTerritoryRadius(gameState.age),
        position,
        settlement.id,
        gameState.banditCamps
      ));

  return (
    <Modal title={`Přesunout sídlo ${settlement.name}`} maxWidthClass="max-w-4xl" onClose={onClose}>
      <div className="h-[60vh]">
        <MapPositionPicker
          state={gameState}
          map={map}
          value={position}
          onChange={setPosition}
          movingId={settlement.id}
        />
      </div>
      <div className="flex items-center justify-between gap-4 p-4 text-sm">
        <div>
          <p className={blocker ? "text-red-400" : "text-roman-stone/70"}>
            {blocker ?? (position ? "Sídlo se přesune hned a zdarma." : "Vyber zelené pole.")}
          </p>
          {lostRoads > 0 && (
            <p className="text-amber-500">
              Zaniknou cesty vedoucí do sídla ({lostRoads}), suroviny se nevrátí.
            </p>
          )}
          {lostVici > 0 && (
            <p className="text-amber-500">
              Zboří se všechny vici sídla ({lostVici}), suroviny se nevrátí.
            </p>
          )}
        </div>
        <button
          disabled={!position || !!blocker}
          onClick={() => {
            if (!position) return;
            moveSettlement(settlement.id, position);
            onMoved(position);
          }}
          className="text-roman-dark bg-roman-gold hover:bg-roman-gold/80 shrink-0 px-4 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        >
          Přesunout
        </button>
      </div>
    </Modal>
  );
}
