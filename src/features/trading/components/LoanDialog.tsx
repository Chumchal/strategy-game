"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { canAfford } from "@/features/buildings/utils/buildingUtils";
import { TRADING_CONFIG } from "../config/tradingConfig";
import { getDebtInfluenceDrain } from "../utils/tradingUtils";

interface LoanDialogProps {
  onClose: () => void;
}

export function LoanDialog({ onClose }: LoanDialogProps) {
  const { gameState, updateResources, addDebt, repayDebt } = useGame();
  const [vlivAmount, setVlivAmount] = useState(0);
  const [repayAmount, setRepayAmount] = useState(0);

  if (!gameState) return null;
  const resources = gameState.resources;
  const debt = gameState.debt ?? 0;

  // Půjčka: X vliv -> floor(X / loanRate) zlato + debt
  const goldFromLoan = vlivAmount > 0 ? Math.floor(vlivAmount / TRADING_CONFIG.loanRate) : 0;
  const actualVlivCost = goldFromLoan * TRADING_CONFIG.loanRate;
  const canLoan =
    goldFromLoan > 0 &&
    canAfford(resources, { vliv: actualVlivCost });

  function executeLoan() {
    if (!canLoan) return;
    updateResources({ vliv: -actualVlivCost, zlato: goldFromLoan });
    addDebt(goldFromLoan);
    setVlivAmount(0);
  }

  // Splátka
  const canRepay = repayAmount > 0 && debt > 0 && canAfford(resources, { zlato: repayAmount });
  const actualRepayment = Math.min(repayAmount, debt, Math.floor(resources.zlato));

  function executeRepay() {
    if (!canRepay) return;
    repayDebt(actualRepayment);
    setRepayAmount(0);
  }

  const drainPerSecond = getDebtInfluenceDrain(debt);

  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div
        className="bg-roman-dark-lighter border-2 border-roman-stone-dark w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hlavička */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-roman-stone-dark/60">
          <div>
            <h2 className="text-roman-gold font-semibold tracking-wider uppercase text-sm">
              Půjčky
            </h2>
            <p className="text-roman-stone/50 text-xs mt-0.5">Směňte vliv za zlato – splácejte zlatem</p>
          </div>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Stav dluhu */}
          {debt > 0 && (
            <div className={`px-3 py-2 border text-xs ${debt >= TRADING_CONFIG.debtWarningThreshold ? "border-red-800/60 bg-red-900/20 text-red-400" : "border-roman-stone-dark/30 text-roman-stone/50"}`}>
              <div className="flex justify-between items-center">
                <span className="font-medium">Aktuální dluh</span>
                <span className="text-base font-semibold">{debt}</span>
              </div>
              <div className="flex justify-between items-center mt-1 text-roman-stone/40">
                <span>Drain vlivu</span>
                <span>−{drainPerSecond.toFixed(3)} / s</span>
              </div>
              {debt >= TRADING_CONFIG.debtWarningThreshold && (
                <div className="mt-1 text-red-400/80">
                  Vysoký dluh výrazně snižuje váš vliv.
                </div>
              )}
            </div>
          )}

          {/* Nová půjčka */}
          <div className="space-y-3">
            <div className="text-xs text-roman-stone/50 uppercase tracking-wider">
              Nová půjčka
            </div>
            <div className="flex items-center justify-between text-xs text-roman-stone/40 bg-roman-dark/40 px-3 py-2 border border-roman-stone-dark/30">
              <span>Kurz</span>
              <span>{TRADING_CONFIG.loanRate} vlivu = 1 zlato (+1 dluh)</span>
            </div>
            <div>
              <label className="text-xs text-roman-stone/50 block mb-1">
                Vložit vliv (máte {resources.vliv.toFixed(0)})
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={Math.floor(resources.vliv)}
                  value={vlivAmount || ""}
                  onChange={(e) => {
                    const v = Math.min(
                      Math.max(0, parseInt(e.target.value) || 0),
                      Math.floor(resources.vliv)
                    );
                    setVlivAmount(v);
                  }}
                  className="flex-1 bg-roman-dark border border-roman-stone-dark/60 text-roman-stone text-right px-3 py-2 text-sm focus:outline-none focus:border-roman-gold/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between px-3 py-2 border border-roman-stone-dark/30">
                <span className="text-roman-stone/40">Vliv (skutečná cena)</span>
                <span className="text-roman-stone">{actualVlivCost > 0 ? `-${actualVlivCost}` : "–"}</span>
              </div>
              <div className="flex justify-between px-3 py-2 border border-roman-stone-dark/30">
                <span className="text-roman-stone/40">Zlato</span>
                <span className={goldFromLoan > 0 ? "text-roman-gold" : "text-roman-stone/30"}>
                  {goldFromLoan > 0 ? `+${goldFromLoan}` : "–"}
                </span>
              </div>
            </div>
            <button
              onClick={executeLoan}
              disabled={!canLoan}
              className="w-full py-2 text-sm font-medium uppercase tracking-wider border border-roman-gold/50 text-roman-gold hover:bg-roman-gold/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Půjčit
            </button>
          </div>

          {/* Splátka */}
          {debt > 0 && (
            <div className="space-y-3 pt-3 border-t border-roman-stone-dark/30">
              <div className="text-xs text-roman-stone/50 uppercase tracking-wider">
                Splátka dluhu
              </div>
              <div className="flex items-center justify-between text-xs text-roman-stone/40 bg-roman-dark/40 px-3 py-2 border border-roman-stone-dark/30">
                <span>Kurz splátky</span>
                <span>1 zlato = 1 dluhová jednotka</span>
              </div>
              <div>
                <label className="text-xs text-roman-stone/50 block mb-1">
                  Zlatých na splátku (máte {resources.zlato.toFixed(0)}, dluh: {debt})
                </label>
                <input
                  type="number"
                  min={0}
                  max={Math.min(Math.floor(resources.zlato), debt)}
                  value={repayAmount || ""}
                  onChange={(e) => {
                    const v = Math.min(
                      Math.max(0, parseInt(e.target.value) || 0),
                      Math.min(Math.floor(resources.zlato), debt)
                    );
                    setRepayAmount(v);
                  }}
                  className="w-full bg-roman-dark border border-roman-stone-dark/60 text-roman-stone text-right px-3 py-2 text-sm focus:outline-none focus:border-roman-gold/50"
                />
              </div>
              <button
                onClick={executeRepay}
                disabled={!canRepay}
                className="w-full py-2 text-sm font-medium uppercase tracking-wider border border-roman-stone-dark/60 text-roman-stone hover:bg-roman-stone-dark/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Splatit {actualRepayment > 0 ? actualRepayment : ""}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
