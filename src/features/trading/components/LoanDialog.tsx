"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { TRADING_CONFIG } from "../config/tradingConfig";
import { getDebtInfluenceDrain } from "../utils/tradingUtils";

interface LoanDialogProps {
  onClose: () => void;
}

function oneWaySlider(value: number, max: number) {
  const fillPercent = max > 0 ? (value / max) * 100 : 0;
  return {
    trackBg: `linear-gradient(to right, #78350f 0% ${fillPercent.toFixed(2)}%, #2a2520 ${fillPercent.toFixed(2)}% 100%)`,
    thumbColor: value > 0 ? "#d97706" : "#6b7280",
  };
}

export function LoanDialog({ onClose }: LoanDialogProps) {
  const { gameState, updateResources, addDebt, repayDebt } = useGame();
  const [goldAmount, setGoldAmount] = useState(0);
  const [repayAmount, setRepayAmount] = useState(0);

  if (!gameState) return null;
  const resources = gameState.resources;
  const debt = gameState.debt ?? 0;
  const { loanRate } = TRADING_CONFIG;

  // Půjčka
  const maxGold = Math.floor(resources.vliv / loanRate);
  const clampedGold = Math.min(goldAmount, maxGold);
  const vlivCost = clampedGold * loanRate;
  const canLoan = clampedGold > 0 && resources.vliv >= vlivCost;

  function executeLoan() {
    if (!canLoan) return;
    updateResources({ vliv: -vlivCost, zlato: clampedGold });
    addDebt(clampedGold);
    setGoldAmount(0);
  }

  // Splátka
  const maxRepay = Math.min(Math.floor(resources.zlato), debt);
  const clampedRepay = Math.min(repayAmount, maxRepay);
  const canRepay = clampedRepay > 0;

  function executeRepay() {
    if (!canRepay) return;
    repayDebt(clampedRepay);
    setRepayAmount(0);
  }

  const drainPerSecond = getDebtInfluenceDrain(debt);

  // Slider styles
  const loanSlider = oneWaySlider(clampedGold, maxGold);
  const repaySlider = oneWaySlider(clampedRepay, maxRepay);

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark mx-4 w-full max-w-md border-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hlavička */}
        <div className="border-roman-stone-dark/60 flex items-center justify-between border-b px-4 py-3">
          <div>
            <h2 className="text-roman-gold text-sm font-semibold tracking-wider uppercase">
              Půjčky
            </h2>
            <p className="text-roman-stone/50 mt-0.5 text-xs">
              Směňte vliv za zlato – splácejte zlatem
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone text-lg leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Stav dluhu */}
          {debt > 0 && (
            <div
              className={`border px-3 py-2 text-xs ${
                debt >= TRADING_CONFIG.debtWarningThreshold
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
                <span>−{drainPerSecond.toFixed(3)} / s</span>
              </div>
              {debt >= TRADING_CONFIG.debtWarningThreshold && (
                <div className="mt-1 text-red-400/80">Vysoký dluh výrazně snižuje váš vliv.</div>
              )}
            </div>
          )}

          {/* Nová půjčka */}
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-roman-stone/50 text-xs tracking-wider uppercase">
                Nová půjčka
              </span>
              <span className="text-roman-stone/30 text-xs">
                Vliv: {Math.floor(resources.vliv).toLocaleString("cs-CZ")} · kurz {loanRate}:1
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-roman-stone/40 text-xs">0</span>
                <button
                  onClick={() => setGoldAmount(0)}
                  disabled={clampedGold === 0}
                  className="text-roman-stone/30 hover:text-roman-stone/60 text-xs transition-colors disabled:opacity-0"
                >
                  ↺ reset
                </button>
                <span className="text-roman-stone/40 text-xs">max {maxGold}</span>
              </div>
              <input
                type="range"
                min={0}
                max={maxGold || 1}
                value={clampedGold}
                step={1}
                disabled={maxGold === 0}
                onChange={(e) => setGoldAmount(Number(e.target.value))}
                className="trade-slider w-full"
                style={
                  {
                    "--track-bg": loanSlider.trackBg,
                    "--thumb-color": loanSlider.thumbColor,
                  } as React.CSSProperties
                }
              />
            </div>

            {/* Preview — kliknutím provede půjčku */}
            <button
              onClick={executeLoan}
              disabled={!canLoan}
              className={`flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors ${
                canLoan
                  ? "border border-amber-800/30 bg-amber-950/30 hover:border-amber-600/50 hover:bg-amber-900/40"
                  : "border-roman-stone-dark/20 bg-roman-dark/30 cursor-default border"
              } disabled:cursor-not-allowed`}
            >
              {clampedGold > 0 ? (
                <span className="text-roman-stone/80">
                  Půjčíte si <span className="text-roman-gold font-semibold">{clampedGold}</span>{" "}
                  zlata → zaplatíte <span className="font-semibold text-amber-400">{vlivCost}</span>{" "}
                  vlivu
                  <span className="text-roman-stone/40 ml-2 text-xs">
                    (dluh +{clampedGold} → celkem {debt + clampedGold})
                  </span>
                </span>
              ) : (
                <span className="text-roman-stone/30 text-xs">
                  Posuňte posuvník pro nastavení půjčky
                </span>
              )}
            </button>
          </div>

          {/* Splátka */}
          {debt > 0 && (
            <div className="border-roman-stone-dark/30 space-y-3 border-t pt-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-roman-stone/50 text-xs tracking-wider uppercase">
                  Splátka dluhu
                </span>
                <span className="text-roman-stone/30 text-xs">
                  Dluh: {debt} · Zlato: {Math.floor(resources.zlato).toLocaleString("cs-CZ")}
                </span>
              </div>

              {/* Slider */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-roman-stone/40 text-xs">0</span>
                  <button
                    onClick={() => setRepayAmount(0)}
                    disabled={clampedRepay === 0}
                    className="text-roman-stone/30 hover:text-roman-stone/60 text-xs transition-colors disabled:opacity-0"
                  >
                    ↺ reset
                  </button>
                  <span className="text-roman-stone/40 text-xs">max {maxRepay}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxRepay || 1}
                  value={clampedRepay}
                  step={1}
                  disabled={maxRepay === 0}
                  onChange={(e) => setRepayAmount(Number(e.target.value))}
                  className="trade-slider w-full"
                  style={
                    {
                      "--track-bg": repaySlider.trackBg,
                      "--thumb-color": repaySlider.thumbColor,
                    } as React.CSSProperties
                  }
                />
              </div>

              {/* Preview — kliknutím provede splátku */}
              <button
                onClick={executeRepay}
                disabled={!canRepay}
                className={`flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors ${
                  canRepay
                    ? "border-roman-stone-dark/50 bg-roman-dark/50 hover:border-roman-stone-dark hover:bg-roman-dark/80 border"
                    : "border-roman-stone-dark/20 bg-roman-dark/30 cursor-default border"
                } disabled:cursor-not-allowed`}
              >
                {clampedRepay > 0 ? (
                  <span className="text-roman-stone/80">
                    Splatíte <span className="text-roman-stone font-semibold">{clampedRepay}</span>{" "}
                    zlata → dluh <span className="font-semibold text-red-400">{debt}</span> →{" "}
                    <span className="text-roman-gold font-semibold">{debt - clampedRepay}</span>
                  </span>
                ) : (
                  <span className="text-roman-stone/30 text-xs">
                    Posuňte posuvník pro nastavení splátky
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
