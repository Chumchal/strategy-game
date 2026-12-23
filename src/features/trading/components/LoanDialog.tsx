"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import type { Resources } from "@/core/types/game";
import { Modal } from "@/shared/ui/Modal";
import { formatWholeNumber } from "@/shared/utils/format";
import { TRADING_CONFIG } from "../config/tradingConfig";
import { getDebtInfluenceDrain } from "../utils/tradingUtils";
import { AmountSlider } from "./TradeSlider";

const ACTION_BUTTON_CLASS =
  "flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors disabled:cursor-not-allowed";
const ACTION_DISABLED_CLASS = "border-roman-stone-dark/20 bg-roman-dark/30 cursor-default border";

interface SectionProps {
  resources: Resources;
  debt: number;
}

function SectionHeader({ title, info }: { title: string; info: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-roman-stone/50 text-xs tracking-wider uppercase">{title}</span>
      <span className="text-roman-stone/30 text-xs">{info}</span>
    </div>
  );
}

function DebtStatus({ debt }: { debt: number }) {
  const isHigh = debt >= TRADING_CONFIG.debtWarningThreshold;

  return (
    <div
      className={`border px-3 py-2 text-xs ${
        isHigh
          ? "border-red-800/60 bg-red-900/20 text-red-400"
          : "border-roman-stone-dark/30 text-roman-stone/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">Aktuální dluh</span>
        <span className="text-base font-semibold">{debt}</span>
      </div>
      <div className="text-roman-stone/40 mt-1 flex items-center justify-between">
        <span>Drain vlivu</span>
        <span>−{getDebtInfluenceDrain(debt).toFixed(3)} / s</span>
      </div>
      {isHigh && <div className="mt-1 text-red-400/80">Vysoký dluh výrazně snižuje váš vliv.</div>}
    </div>
  );
}

// Nová půjčka: vliv se smění za zlato a vznikne stejně velký dluh
function LoanSection({ resources, debt }: SectionProps) {
  const { updateResources, addDebt } = useGame();
  const [goldAmount, setGoldAmount] = useState(0);
  const { loanRate } = TRADING_CONFIG;

  const maxGold = Math.floor(resources.vliv / loanRate);
  const clampedGold = Math.min(goldAmount, maxGold);
  const vlivCost = clampedGold * loanRate;
  const canLoan = clampedGold > 0;

  function executeLoan() {
    if (!canLoan) return;
    updateResources({ vliv: -vlivCost, zlato: clampedGold });
    addDebt(clampedGold);
    setGoldAmount(0);
  }

  return (
    <div className="space-y-3">
      <SectionHeader
        title="Nová půjčka"
        info={`Vliv: ${formatWholeNumber(resources.vliv)} · kurz ${loanRate}:1`}
      />
      <AmountSlider value={clampedGold} max={maxGold} onChange={setGoldAmount} />

      {/* Náhled — kliknutím provede půjčku */}
      <button
        onClick={executeLoan}
        disabled={!canLoan}
        className={`${ACTION_BUTTON_CLASS} ${
          canLoan
            ? "border border-amber-800/30 bg-amber-950/30 hover:border-amber-600/50 hover:bg-amber-900/40"
            : ACTION_DISABLED_CLASS
        }`}
      >
        {clampedGold > 0 ? (
          <span className="text-roman-stone/80">
            Půjčíte si <span className="text-roman-gold font-semibold">{clampedGold}</span> zlata →
            zaplatíte <span className="font-semibold text-amber-400">{vlivCost}</span> vlivu
            <span className="text-roman-stone/40 ml-2 text-xs">
              (dluh +{clampedGold} → celkem {debt + clampedGold})
            </span>
          </span>
        ) : (
          <span className="text-roman-stone/30 text-xs">Posuňte posuvník pro nastavení půjčky</span>
        )}
      </button>
    </div>
  );
}

function RepaySection({ resources, debt }: SectionProps) {
  const { repayDebt } = useGame();
  const [repayAmount, setRepayAmount] = useState(0);

  const maxRepay = Math.min(Math.floor(resources.zlato), debt);
  const clampedRepay = Math.min(repayAmount, maxRepay);
  const canRepay = clampedRepay > 0;

  function executeRepay() {
    if (!canRepay) return;
    repayDebt(clampedRepay);
    setRepayAmount(0);
  }

  return (
    <div className="border-roman-stone-dark/30 space-y-3 border-t pt-4">
      <SectionHeader
        title="Splátka dluhu"
        info={`Dluh: ${debt} · Zlato: ${formatWholeNumber(resources.zlato)}`}
      />
      <AmountSlider value={clampedRepay} max={maxRepay} onChange={setRepayAmount} />

      {/* Náhled — kliknutím provede splátku */}
      <button
        onClick={executeRepay}
        disabled={!canRepay}
        className={`${ACTION_BUTTON_CLASS} ${
          canRepay
            ? "border-roman-stone-dark/50 bg-roman-dark/50 hover:border-roman-stone-dark hover:bg-roman-dark/80 border"
            : ACTION_DISABLED_CLASS
        }`}
      >
        {clampedRepay > 0 ? (
          <span className="text-roman-stone/80">
            Splatíte <span className="text-roman-stone font-semibold">{clampedRepay}</span> zlata →
            dluh <span className="font-semibold text-red-400">{debt}</span> →{" "}
            <span className="text-roman-gold font-semibold">{debt - clampedRepay}</span>
          </span>
        ) : (
          <span className="text-roman-stone/30 text-xs">
            Posuňte posuvník pro nastavení splátky
          </span>
        )}
      </button>
    </div>
  );
}

export function LoanDialog({ onClose }: { onClose: () => void }) {
  const { gameState } = useGame();
  if (!gameState) return null;

  const { resources, debt = 0 } = gameState;

  return (
    <Modal
      title="Půjčky"
      subtitle="Směňte vliv za zlato – splácejte zlatem"
      maxWidthClass="max-w-md"
      onClose={onClose}
    >
      <div className="space-y-5 p-5">
        {debt > 0 && <DebtStatus debt={debt} />}
        <LoanSection resources={resources} debt={debt} />
        {debt > 0 && <RepaySection resources={resources} debt={debt} />}
      </div>
    </Modal>
  );
}
