"use client";

import { STEWARD } from "@/config/steward";
import { useGame } from "@/core/contexts/GameContext";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { Modal } from "@/shared/ui/Modal";
import { formatResourceAmounts } from "@/shared/utils/format";
import { hasTownHall } from "../utils/cityBonusUtils";
import { getHireBlocker, getStewardedSettlements, getStewardLimit } from "../utils/townHallUtils";
import { CityFocusSection } from "./CityFocusSection";
import { SettlementLink } from "./SettlementLink";
import { StewardCard } from "./StewardCard";

interface TownHallDialogProps {
  // Sídlo, ze kterého se okno otevřelo
  settlementId: string;
  onClose: () => void;
}

// Okno Radnice: zaměření města a správci podsídel celé říše
export function TownHallDialog({ settlementId, onClose }: TownHallDialogProps) {
  const { gameState, hireSteward, selectSettlement } = useGame();
  useEscapeKey(onClose);
  const settlement = gameState?.settlements.find((s) => s.id === settlementId);
  if (!gameState || !settlement) return null;

  const { settlements } = gameState;
  const limit = getStewardLimit(settlements);
  const stewarded = getStewardedSettlements(settlements);
  const openSettlement = (id: string) => {
    selectSettlement(id);
    onClose();
  };
  const candidates = settlements.filter((s) => s.parentId !== null && !s.steward);

  return (
    <Modal
      title="Radnice"
      subtitle="Správa měst a podsídel"
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <div className="flex max-h-[75vh] flex-col gap-5 overflow-y-auto p-4">
        {hasTownHall(settlement) && (
          <CityFocusSection settlement={settlement} gameState={gameState} />
        )}

        <section className="flex flex-col gap-2">
          <h3 className="text-roman-stone text-xs tracking-wider uppercase">
            Správci {stewarded.length}/{limit}
          </h3>
          <p className="text-roman-stone/60 text-xs">
            Správce se stará o jedno podsídlo a staví ze surovin, které mu přidělíš. Od radnice
            úrovně {STEWARD.autoDrawLevel} může čerpat i sám z pokladny. Najmutí stojí{" "}
            {formatResourceAmounts(STEWARD.hireCost)}, plat za minutu{" "}
            {formatResourceAmounts(STEWARD.salary)}. Přidělené suroviny se nepočítají do podmínek
            povýšení.
          </p>
          <p className="text-xs text-amber-400/90">
            Pozor: správce se může rozhodnout špatně a zablokovat rozvoj sídla, například obsadit
            všechny volné pracovníky nebo místo na mřížce. Nápravu pak musíš udělat ručně, třeba
            dočasně pozastavit některou budovu, a uvolnit tak její pracovníky, nebo ji zbourat.
          </p>
          {stewarded.map((s) =>
            s.steward ? (
              <StewardCard
                key={s.id}
                settlement={s}
                steward={s.steward}
                gameState={gameState}
                onOpenSettlement={openSettlement}
              />
            ) : null
          )}
          {candidates.map((s) => {
            const blocker = getHireBlocker(gameState, s);
            return (
              <div
                key={s.id}
                className="border-roman-stone-dark/30 flex items-center justify-between gap-3 border px-3 py-2"
              >
                <SettlementLink settlement={s} onOpen={openSettlement} />
                <span className="flex items-center gap-2">
                  {blocker && <span className="text-roman-stone/50 text-xs">{blocker}</span>}
                  <button
                    onClick={() => hireSteward(s.id)}
                    disabled={blocker !== null}
                    className="border-roman-gold/50 bg-roman-gold/15 text-roman-gold hover:bg-roman-gold/25 border px-3 py-1 text-xs whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Najmout správce
                  </button>
                </span>
              </div>
            );
          })}
          {settlements.length === 1 && (
            <p className="text-roman-stone/50 text-xs">
              Zatím nemáš žádné podsídlo, o které by se správce staral.
            </p>
          )}
        </section>
      </div>
    </Modal>
  );
}
