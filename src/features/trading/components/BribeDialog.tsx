"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { canAfford } from "@/features/buildings/utils/buildingUtils";
import { Modal } from "@/shared/ui/Modal";
import { TRADING_CONFIG } from "../config/tradingConfig";

interface BribeDialogProps {
  onClose: () => void;
}

export function BribeDialog({ onClose }: BribeDialogProps) {
  const { gameState, updateResources } = useGame();
  const [goldAmount, setGoldAmount] = useState(0);

  if (!gameState) return null;
  const resources = gameState.resources;

  const vlivGained = goldAmount > 0 ? goldAmount * TRADING_CONFIG.bribeRate : 0;
  const canExecute = goldAmount > 0 && canAfford(resources, { zlato: goldAmount });

  function executeBribe() {
    if (!canExecute) return;
    updateResources({ zlato: -goldAmount, vliv: vlivGained });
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
          <div>
            <label className="text-roman-stone/50 mb-1 block text-xs tracking-wider uppercase">
              Množství zlata
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={Math.floor(resources.zlato)}
                value={goldAmount || ""}
                onChange={(e) => {
                  const v = Math.min(
                    Math.max(0, parseInt(e.target.value) || 0),
                    Math.floor(resources.zlato)
                  );
                  setGoldAmount(v);
                }}
                className="bg-roman-dark border-roman-stone-dark/60 text-roman-stone focus:border-roman-gold/50 flex-1 border px-3 py-2 text-right text-sm focus:outline-none"
              />
              <span className="text-roman-stone/40 text-xs">/ {resources.zlato.toFixed(0)}</span>
            </div>
          </div>

          {/* Náhled */}
          <div className="border-roman-stone-dark/30 flex items-center justify-between border px-3 py-2">
            <span className="text-roman-stone/50 text-sm">Získáte vlivu</span>
            <span
              className={`text-lg font-semibold ${vlivGained > 0 ? "text-roman-gold" : "text-roman-stone/30"}`}
            >
              {vlivGained > 0 ? `+${vlivGained}` : "–"}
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
