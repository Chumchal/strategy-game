"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { Modal } from "@/shared/ui/Modal";
import { formatWholeNumber } from "@/shared/utils/format";
import { TRADING_CONFIG } from "../config/tradingConfig";
import { AmountSlider } from "./TradeSlider";

interface BribeDialogProps {
  onClose: () => void;
}

export function BribeDialog({ onClose }: BribeDialogProps) {
  const { gameState, updateResources } = useGame();
  const [goldAmount, setGoldAmount] = useState(0);

  if (!gameState) return null;
  const resources = gameState.resources;

  const maxGold = Math.floor(resources.zlato);
  const clampedGold = Math.min(goldAmount, maxGold);
  const vlivGained = clampedGold * TRADING_CONFIG.bribeRate;
  const canExecute = clampedGold > 0;

  function executeBribe() {
    if (!canExecute) return;
    updateResources({ zlato: -clampedGold, vliv: vlivGained });
    setGoldAmount(0);
  }

  return (
    <Modal
      title="Úplatky"
      subtitle="Přeměňte zlato na politický vliv"
      maxWidthClass="max-w-sm"
      onClose={onClose}
    >
      <div className="space-y-5 p-5">
        {/* Kurz */}
        <div className="text-roman-stone/50 bg-roman-dark/40 border-roman-stone-dark/30 flex items-center justify-between border px-3 py-2 text-xs">
          <span>Kurz</span>
          <span className="text-roman-gold">1 zlato = {TRADING_CONFIG.bribeRate} vlivu</span>
        </div>

        {/* Vstup */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-roman-stone/50 text-xs tracking-wider uppercase">
              Množství zlata
            </span>
            <span className="text-roman-gold text-sm font-semibold">
              {formatWholeNumber(clampedGold)}
            </span>
          </div>
          <AmountSlider value={clampedGold} max={maxGold} onChange={setGoldAmount} />

          {/* Náhled */}
          <div className="border-roman-stone-dark/30 flex items-center justify-between border px-3 py-2">
            <span className="text-roman-stone/50 text-sm">Získáte vlivu</span>
            <span
              className={`text-lg font-semibold ${vlivGained > 0 ? "text-roman-gold" : "text-roman-stone/30"}`}
            >
              {vlivGained > 0 ? `+${formatWholeNumber(vlivGained)}` : "–"}
            </span>
          </div>
        </div>

        {/* Tlačítko */}
        <button
          onClick={executeBribe}
          disabled={!canExecute}
          className="border-roman-gold/50 text-roman-gold hover:bg-roman-gold/10 w-full border py-2.5 text-sm font-medium tracking-wider uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-30"
        >
          Úplatit
        </button>
      </div>
    </Modal>
  );
}
