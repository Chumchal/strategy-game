"use client";

import { useState } from "react";
import { LEGATE, LEGATE_DEFEAT, LEGATE_RANKS, LEGATE_SPECIALTIES } from "@/config/legate";
import { useGame } from "@/core/contexts/GameContext";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { SettlementSelect } from "@/features/settlements/components/SettlementSelect";
import { CandidateCard } from "@/shared/ui/CandidateCard";
import { HelpNote } from "@/shared/ui/HelpNote";
import { Modal } from "@/shared/ui/Modal";
import { formatResourceAmounts } from "@/shared/utils/format";
import {
  findLegate,
  getCuriaLevel,
  getLegateCandidates,
  getLegateHireBlocker,
} from "../utils/legateUtils";
import { LegateCard } from "./LegateCard";

interface CuriaDialogProps {
  // Sídlo, ze kterého se okno otevřelo
  settlementId: string;
  onClose: () => void;
}

// Okno Kůrie: jmenování legáta a jeho řízení
export function CuriaDialog({ settlementId, onClose }: CuriaDialogProps) {
  const { gameState, selectSettlement, hireLegate } = useGame();
  const [chosenId, setChosenId] = useState(settlementId);
  useEscapeKey(onClose);
  if (!gameState) return null;

  const { settlements } = gameState;
  const location = findLegate(settlements);
  const blocker = getLegateHireBlocker(gameState);
  const [lowest, highest] = [LEGATE_RANKS[0], LEGATE_RANKS[LEGATE_RANKS.length - 1]];

  return (
    <Modal
      title="Kůrie"
      subtitle="Legát, vojenský velitel říše"
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <div className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto p-4">
        {location ? (
          <LegateCard
            location={location}
            gameState={gameState}
            onOpenSettlement={(id) => {
              selectSettlement(id);
              onClose();
            }}
          />
        ) : (
          <>
            {blocker && <p className="text-xs text-amber-400/90">{blocker}</p>}
            {getCuriaLevel(settlements) > 0 && (
              <>
                <label className="text-roman-stone/80 flex items-center gap-2 text-xs">
                  <span className="w-20 shrink-0">Nastoupí do</span>
                  <SettlementSelect
                    label="Sídlo legáta"
                    settlements={settlements}
                    value={chosenId}
                    onChange={setChosenId}
                  />
                </label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {getLegateCandidates(gameState).map(({ name, specialty }, index) => (
                    <CandidateCard
                      key={name}
                      name={name}
                      label={LEGATE_SPECIALTIES[specialty].label}
                      description={LEGATE_SPECIALTIES[specialty].description}
                      salary={LEGATE.salary}
                      blocker={blocker}
                      onHire={() => hireLegate(chosenId, index)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
        <p className="text-xs text-amber-400/90">
          Pozor: když vojsko pod jeho velením prohraje, legát se {LEGATE_DEFEAT.injurySeconds / 60}{" "}
          minut léčí a ztratí část zkušenosti. Při drtivé porážce může i padnout.
        </p>
        <HelpNote title="Jak legát funguje">
          Říše může mít jediného legáta. V sídle, kde je, zvyšuje obranu, zrychluje mobilizaci a
          dovoluje správci stavět vojenské budovy. Když vede oddíl na výpravu nebo na tábor banditů,
          posiluje místo sídla jeho. Za vítězství roste jeho hodnost a s ní bonus od{" "}
          {Math.round(lowest.bonus * 100)} do {Math.round(highest.bonus * 100)} %. Najmutí stojí{" "}
          {formatResourceAmounts(LEGATE.hireCost)}. Léčení zkrátí vojenský lazaret v sídle.
        </HelpNote>
      </div>
    </Modal>
  );
}
