"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { canAfford } from "@/features/buildings/utils/buildingUtils";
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

  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div
        className="bg-roman-dark-lighter border-2 border-roman-stone-dark w-full max-w-sm mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hlavička */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-roman-stone-dark/60">
          <div>
            <h2 className="text-roman-gold font-semibold tracking-wider uppercase text-sm">
              Úplatky
            </h2>
            <p className="text-roman-stone/50 text-xs mt-0.5">Přeměňte zlato na politický vliv</p>
          </div>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Obsah */}
        <div className="p-5 space-y-5">
          {/* Kurz */}
          <div className="flex items-center justify-between text-xs text-roman-stone/50 bg-roman-dark/40 px-3 py-2 border border-roman-stone-dark/30">
            <span>Kurz</span>
            <span className="text-roman-gold">1 zlato = {TRADING_CONFIG.bribeRate} vlivu</span>
          </div>

          {/* Vstup */}
          <div className="space-y-3">
            <div>
              <label className="text-xs text-roman-stone/50 uppercase tracking-wider block mb-1">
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
                  className="flex-1 bg-roman-dark border border-roman-stone-dark/60 text-roman-stone text-right px-3 py-2 text-sm focus:outline-none focus:border-roman-gold/50"
                />
                <span className="text-roman-stone/40 text-xs">
                  / {resources.zlato.toFixed(0)}
                </span>
              </div>
            </div>

            {/* Náhled */}
            <div className="flex items-center justify-between px-3 py-2 border border-roman-stone-dark/30">
              <span className="text-roman-stone/50 text-sm">Získáte vlivu</span>
              <span className={`text-lg font-semibold ${vlivGained > 0 ? "text-roman-gold" : "text-roman-stone/30"}`}>
                {vlivGained > 0 ? `+${vlivGained}` : "–"}
              </span>
            </div>
          </div>

          {/* Tlačítko */}
          <button
            onClick={executeBribe}
            disabled={!canExecute}
            className="w-full py-2.5 text-sm font-medium uppercase tracking-wider border border-roman-gold/50 text-roman-gold hover:bg-roman-gold/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Úplatit
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
