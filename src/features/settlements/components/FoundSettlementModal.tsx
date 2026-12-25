"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { lowerAge } from "@/core/types/game";
import type { HexCoord, Settlement } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getFoundingRequirements } from "@/features/age/utils/settlementAgeUtils";
import { MapPositionPicker } from "@/features/map/components/MapPositionPicker";
import { getPlacementBlocker, suggestPosition } from "@/features/map/utils/placementUtils";
import { getTerritoryRadius } from "@/features/map/utils/territoryUtils";
import { getTravelRoute } from "@/features/map/utils/travelUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { RESOURCE_LABELS } from "@/shared/constants/labels";

interface FoundSettlementModalProps {
  parent: Settlement;
  // Předvybrané pole; bez něj se navrhne místo poblíž rodiče
  initialPosition?: HexCoord;
  onClose: () => void;
}

// Dialog založení podsídla: název, cena a místo na mapě
export function FoundSettlementModal({
  parent,
  initialPosition,
  onClose,
}: FoundSettlementModalProps) {
  const { gameState, foundSettlement } = useGame();
  const map = gameState?.map;
  const radius = gameState ? getTerritoryRadius(gameState.age) : 0;
  const [name, setName] = useState("");
  const [position, setPosition] = useState<HexCoord | null>(
    () =>
      initialPosition ??
      (gameState && map ? suggestPosition(map, gameState.settlements, radius, parent.id) : null)
  );
  useEscapeKey(onClose);

  const newAge = lowerAge(parent.age);
  if (!gameState || !map || !newAge) return null;

  const cost = getResourceEntries(getFoundingRequirements(newAge)?.resources ?? {});
  const blocker = position
    ? getPlacementBlocker(
        map,
        gameState.settlements,
        radius,
        position,
        undefined,
        gameState.banditCamps
      )
    : "Uvnitř hranic není volné místo. Říši rozšíří vyšší hodnost.";
  const route = position && !blocker && getTravelRoute(map, map.positions[parent.id], position);
  const isValid = name.trim().length > 0 && position !== null && blocker === null;

  const confirm = () => {
    if (!isValid || !position) return;
    foundSettlement(parent.id, name.trim(), position);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-roman-dark-lighter border-roman-stone-dark/60 flex h-[80vh] max-h-[720px] w-full max-w-5xl flex-col border md:flex-row">
        {/* Výběr místa */}
        <div className="min-h-0 min-w-0 flex-1">
          <MapPositionPicker state={gameState} map={map} value={position} onChange={setPosition} />
        </div>

        {/* Název, cena a potvrzení */}
        <div className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto p-6 md:w-80">
          <h2 className="text-roman-gold text-lg font-semibold">Nové sídlo: {newAge}</h2>
          <p className="text-roman-stone/70 text-sm">
            Pod sídlem <span className="text-roman-stone">{parent.name}</span>. Místo vyber na mapě,
            vhodná pole jsou zelená.
          </p>
          <input
            type="text"
            className="bg-roman-dark border-roman-stone-dark/60 text-roman-stone focus:border-roman-gold/60 border px-3 py-2 text-sm focus:outline-none"
            placeholder="Název sídla..."
            aria-label="Název sídla"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") confirm();
            }}
            autoFocus
          />
          {blocker && <p className="text-sm text-red-400">{blocker}</p>}
          {route && (
            <p className="text-roman-stone/70 text-sm">
              Cesta ze sídla {parent.name}:{" "}
              <span className="text-roman-gold">{formatCountdown(route.seconds)}</span>
            </p>
          )}
          {cost.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="text-roman-stone/50 text-xs">Náklady na založení</p>
              {cost.map(([key, amount]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-roman-stone/70">{RESOURCE_LABELS[key]}</span>
                  <span className="text-roman-gold">{amount.toLocaleString("cs-CZ")}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-auto flex justify-end gap-2">
            <button
              className="text-roman-stone/70 hover:text-roman-stone border-roman-stone-dark/40 hover:border-roman-stone-dark/70 border px-4 py-2 text-sm transition-colors"
              onClick={onClose}
            >
              Zrušit
            </button>
            <button
              className="text-roman-dark bg-roman-gold hover:bg-roman-gold/80 px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              onClick={confirm}
              disabled={!isValid}
            >
              Založit
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
