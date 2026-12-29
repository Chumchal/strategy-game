"use client";

import { STEWARD } from "@/config/steward";
import type { GameState, Settlement } from "@/core/types/game";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getHireBlocker, getStewardedSettlements } from "../utils/townHallUtils";
import { PRIMARY_BUTTON } from "@/shared/ui/buttonClasses";
import { HelpNote } from "@/shared/ui/HelpNote";
import { SettlementLink } from "@/features/settlements/components/SettlementLink";
import { StewardCandidates } from "./StewardCandidates";
import { StewardCard } from "./StewardCard";

interface StewardsSectionProps {
  gameState: GameState;
  // Podsídlo s rozbaleným správcem nebo výběrem kandidátů
  openId: string | null;
  onOpenChange: (settlementId: string | null) => void;
  onOpenSettlement: (settlementId: string) => void;
}

// Správci podsídel: nastavení najatých a najímání dalších
export function StewardsSection({
  gameState,
  openId,
  onOpenChange,
  onOpenSettlement,
}: StewardsSectionProps) {
  const { settlements } = gameState;
  const unmanaged = settlements.filter((s) => s.parentId !== null && !s.steward);
  const toggle = (settlement: Settlement) =>
    onOpenChange(openId === settlement.id ? null : settlement.id);

  return (
    <section className="flex flex-col gap-3">
      <p className="text-xs text-amber-400/90">
        Pozor: správce se může rozhodnout špatně a zablokovat rozvoj sídla, například obsadit
        všechny volné pracovníky nebo místo na mřížce. Nápravu pak musíš udělat ručně, třeba dočasně
        pozastavit některou budovu, a uvolnit tak její pracovníky, nebo ji zbourat.
      </p>
      <HelpNote title="Jak správci fungují">
        Správce se stará o jedno podsídlo a staví ze surovin, které mu přidělíš. Od radnice úrovně{" "}
        {STEWARD.autoDrawLevel} může čerpat i sám z pokladny. Najmutí stojí{" "}
        {formatResourceAmounts(STEWARD.hireCost)}, plat za minutu bývá{" "}
        {formatResourceAmounts(STEWARD.salary)}. S každou stavbou získává zkušenost a staví levněji.
        Přidělené suroviny se nepočítají do podmínek povýšení. Vojenské budovy staví jen v sídle,
        kde působí legát z Kůrie.
      </HelpNote>
      {getStewardedSettlements(settlements).map((s) =>
        s.steward ? (
          <StewardCard
            key={s.id}
            settlement={s}
            steward={s.steward}
            gameState={gameState}
            isOpen={openId === s.id}
            onToggle={() => toggle(s)}
            onOpenSettlement={onOpenSettlement}
          />
        ) : null
      )}
      {unmanaged.map((s) => {
        const blocker = getHireBlocker(gameState, s);
        const isHiring = openId === s.id && blocker === null;
        return (
          <div
            key={s.id}
            className="border-roman-stone-dark/30 flex flex-col gap-2 border px-3 py-2"
          >
            <div className="flex items-center justify-between gap-3">
              <SettlementLink settlement={s} onOpen={onOpenSettlement} />
              <span className="flex items-center gap-2">
                {blocker && <span className="text-roman-stone/60 text-xs">{blocker}</span>}
                <button
                  onClick={() => toggle(s)}
                  disabled={blocker !== null}
                  className={PRIMARY_BUTTON}
                >
                  {isHiring ? "Zavřít výběr" : "Vybrat správce"}
                </button>
              </span>
            </div>
            {isHiring && <StewardCandidates settlement={s} gameState={gameState} />}
          </div>
        );
      })}
      {settlements.length === 1 && (
        <p className="text-roman-stone/60 text-xs">
          Zatím nemáš žádné podsídlo, o které by se správce staral.
        </p>
      )}
    </section>
  );
}
