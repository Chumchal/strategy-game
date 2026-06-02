"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { RESOURCE_LABELS } from "@/shared/constants";
import { canAfford } from "@/features/buildings/utils/buildingUtils";
import { TRADING_CONFIG, BASIC_TRADE_KEYS } from "../config/tradingConfig";
import type { TradingLevel } from "../types";

interface TradeDialogProps {
  marketLevel: TradingLevel;
  onClose: () => void;
}

type Tab = "basic" | "gold";

function NumberInput({
  value,
  onChange,
  max,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  step?: number;
}) {
  return (
    <input
      type="number"
      min={0}
      max={max}
      step={step}
      value={value || ""}
      onChange={(e) => {
        const v = Math.max(0, parseInt(e.target.value) || 0);
        const snapped = step > 1 ? Math.round(v / step) * step : v;
        onChange(max !== undefined ? Math.min(snapped, max) : snapped);
      }}
      className="bg-roman-dark border-roman-stone-dark/60 text-roman-stone focus:border-roman-gold/50 w-20 border px-2 py-1 text-right text-sm focus:outline-none"
    />
  );
}

export function TradeDialog({ marketLevel, onClose }: TradeDialogProps) {
  const { gameState, updateResources } = useGame();
  const [tab, setTab] = useState<Tab>("basic");
  const [amounts, setAmounts] = useState<Record<string, number>>({});

  if (!gameState) return null;
  const resources = gameState.resources;

  function setAmount(key: string, value: number) {
    setAmounts((prev) => ({ ...prev, [key]: value }));
  }

  function getAmount(key: string): number {
    return amounts[key] ?? 0;
  }

  // Lv1: prodat surovinu za stříbro (X surovin -> floor(X/sellRate) stříbra, krok = sellRate)
  function executeSell(resourceKey: string) {
    const rate = TRADING_CONFIG.basicTrades[resourceKey as keyof typeof TRADING_CONFIG.basicTrades];
    if (!rate) return;
    const amount = getAmount(`sell_${resourceKey}`);
    if (amount <= 0) return;
    const silverGained = Math.floor(amount / rate.sell);
    if (silverGained <= 0) return;
    if (!canAfford(resources, { [resourceKey]: amount })) return;
    updateResources({ [resourceKey]: -amount, stribro: silverGained });
    setAmount(`sell_${resourceKey}`, 0);
  }

  // Lv1: koupit surovinu za stříbro (X stříbra -> X*buyRate surovin)
  function executeBuy(resourceKey: string) {
    const rate = TRADING_CONFIG.basicTrades[resourceKey as keyof typeof TRADING_CONFIG.basicTrades];
    if (!rate) return;
    const silverAmount = getAmount(`buy_${resourceKey}`);
    if (silverAmount <= 0) return;
    if (!canAfford(resources, { stribro: silverAmount })) return;
    updateResources({ stribro: -silverAmount, [resourceKey]: silverAmount * rate.buy });
    setAmount(`buy_${resourceKey}`, 0);
  }

  // Lv2: zlato -> stříbro
  function executeGoldToSilver() {
    const amount = getAmount("goldToSilver");
    if (amount <= 0) return;
    if (!canAfford(resources, { zlato: amount })) return;
    updateResources({ zlato: -amount, stribro: amount * TRADING_CONFIG.goldSilver.goldToSilver });
    setAmount("goldToSilver", 0);
  }

  // Lv2: stříbro -> zlato
  function executeSilverToGold() {
    const silverNeeded = getAmount("silverToGold") * TRADING_CONFIG.goldSilver.silverToGold;
    const goldAmount = getAmount("silverToGold");
    if (goldAmount <= 0) return;
    if (!canAfford(resources, { stribro: silverNeeded })) return;
    updateResources({ stribro: -silverNeeded, zlato: goldAmount });
    setAmount("silverToGold", 0);
  }

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark mx-4 w-full max-w-lg border-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hlavička */}
        <div className="border-roman-stone-dark/60 flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-roman-gold text-sm font-semibold tracking-wider uppercase">
            Tržiště
          </h2>
          <button
            onClick={onClose}
            className="text-roman-stone/50 hover:text-roman-stone text-lg leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="border-roman-stone-dark/60 flex border-b">
          <button
            onClick={() => setTab("basic")}
            className={`px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors ${
              tab === "basic"
                ? "text-roman-gold border-roman-gold border-b-2"
                : "text-roman-stone/50 hover:text-roman-stone"
            }`}
          >
            Základní suroviny
          </button>
          {marketLevel >= 2 && (
            <button
              onClick={() => setTab("gold")}
              className={`px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors ${
                tab === "gold"
                  ? "text-roman-gold border-roman-gold border-b-2"
                  : "text-roman-stone/50 hover:text-roman-stone"
              }`}
            >
              Zlato ↔ Stříbro
            </button>
          )}
        </div>

        {/* Obsah */}
        <div className="max-h-[70vh] overflow-y-auto space-y-3 p-4">
          {tab === "basic" && (
            <>
              {/* Záhlaví tabulky */}
              <div className="text-roman-stone/40 mb-1 grid grid-cols-[120px_1fr_1fr] gap-2 text-xs tracking-wider uppercase">
                <span>Surovina</span>
                <span className="text-center">Prodat → Stříbro</span>
                <span className="text-center">Koupit za Stříbro</span>
              </div>
              {BASIC_TRADE_KEYS.map((key) => {
                const rate = TRADING_CONFIG.basicTrades[key];
                // Sell: vstup = množství surovin (krok = rate.sell), preview = stříbro
                const sellAmt = getAmount(`sell_${key}`);
                const silverFromSell = sellAmt > 0 ? Math.floor(sellAmt / rate.sell) : 0;
                const canSell =
                  sellAmt > 0 && silverFromSell > 0 && canAfford(resources, { [key]: sellAmt });
                // Buy: vstup = stříbro, preview = suroviny
                const buyAmt = getAmount(`buy_${key}`);
                const resourceFromBuy = buyAmt * rate.buy;
                const canBuy = buyAmt > 0 && canAfford(resources, { stribro: buyAmt });

                return (
                  <div
                    key={key}
                    className="border-roman-stone-dark/20 grid grid-cols-[120px_1fr_1fr] items-center gap-2 border-b py-1"
                  >
                    <div className="text-roman-stone text-sm font-medium">
                      {RESOURCE_LABELS[key]}
                      <div className="text-roman-stone/40 text-xs">{resources[key].toFixed(0)}</div>
                    </div>

                    {/* Prodat: vstup v surovinách, krok = rate.sell */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1">
                        <NumberInput
                          value={sellAmt}
                          onChange={(v) => setAmount(`sell_${key}`, v)}
                          max={Math.floor(resources[key] / rate.sell) * rate.sell}
                          step={rate.sell}
                        />
                        <span className="text-roman-stone/40 text-xs">→</span>
                        <span className="text-roman-gold w-10 text-center text-sm">
                          {silverFromSell > 0 ? silverFromSell : "–"}
                        </span>
                      </div>
                      <div className="text-roman-stone/30 text-xs">krok: {rate.sell}</div>
                      <button
                        onClick={() => executeSell(key)}
                        disabled={!canSell}
                        className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-2 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Prodat
                      </button>
                    </div>

                    {/* Koupit: vstup v stříbře */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1">
                        <NumberInput
                          value={buyAmt}
                          onChange={(v) => setAmount(`buy_${key}`, v)}
                          max={Math.floor(resources.stribro)}
                        />
                        <span className="text-roman-stone/40 text-xs">→</span>
                        <span className="text-roman-gold w-12 text-center text-sm">
                          {resourceFromBuy > 0 ? resourceFromBuy : "–"}
                        </span>
                      </div>
                      <div className="text-roman-stone/30 text-xs">1:{rate.buy}</div>
                      <button
                        onClick={() => executeBuy(key)}
                        disabled={!canBuy}
                        className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-2 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Koupit
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === "gold" && (
            <div className="space-y-4">
              {/* Zlato -> Stříbro */}
              <div className="border-roman-stone-dark/40 border p-3">
                <div className="text-roman-stone/60 mb-3 text-xs tracking-wider uppercase">
                  Zlato → Stříbro (kurz 1 : {TRADING_CONFIG.goldSilver.goldToSilver})
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <div className="text-roman-stone/40 mb-1 text-xs">
                      Zlato ({resources.zlato.toFixed(0)})
                    </div>
                    <NumberInput
                      value={getAmount("goldToSilver")}
                      onChange={(v) => setAmount("goldToSilver", v)}
                      max={Math.floor(resources.zlato)}
                    />
                  </div>
                  <span className="text-roman-gold mt-4">→</span>
                  <div>
                    <div className="text-roman-stone/40 mb-1 text-xs">Získáte stříbra</div>
                    <div className="text-roman-gold border-roman-stone-dark/40 w-20 border px-2 py-1 text-right text-sm">
                      {getAmount("goldToSilver") > 0
                        ? getAmount("goldToSilver") * TRADING_CONFIG.goldSilver.goldToSilver
                        : "–"}
                    </div>
                  </div>
                  <button
                    onClick={executeGoldToSilver}
                    disabled={
                      getAmount("goldToSilver") <= 0 ||
                      !canAfford(resources, { zlato: getAmount("goldToSilver") })
                    }
                    className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 mt-4 border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Směnit
                  </button>
                </div>
              </div>

              {/* Stříbro -> Zlato */}
              <div className="border-roman-stone-dark/40 border p-3">
                <div className="text-roman-stone/60 mb-3 text-xs tracking-wider uppercase">
                  Stříbro → Zlato (kurz {TRADING_CONFIG.goldSilver.silverToGold} : 1)
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <div className="text-roman-stone/40 mb-1 text-xs">Zlatých jednotek</div>
                    <NumberInput
                      value={getAmount("silverToGold")}
                      onChange={(v) => setAmount("silverToGold", v)}
                      max={Math.floor(resources.stribro / TRADING_CONFIG.goldSilver.silverToGold)}
                    />
                  </div>
                  <div>
                    <div className="text-roman-stone/40 mb-1 text-xs">
                      Cena (stříbro, máte {resources.stribro.toFixed(0)})
                    </div>
                    <div className="text-roman-stone border-roman-stone-dark/40 w-24 border px-2 py-1 text-right text-sm">
                      {getAmount("silverToGold") > 0
                        ? getAmount("silverToGold") * TRADING_CONFIG.goldSilver.silverToGold
                        : "–"}
                    </div>
                  </div>
                  <span className="text-roman-gold mt-4">→</span>
                  <div>
                    <div className="text-roman-stone/40 mb-1 text-xs">Získáte zlata</div>
                    <div className="text-roman-gold border-roman-stone-dark/40 w-16 border px-2 py-1 text-right text-sm">
                      {getAmount("silverToGold") > 0 ? getAmount("silverToGold") : "–"}
                    </div>
                  </div>
                  <button
                    onClick={executeSilverToGold}
                    disabled={
                      getAmount("silverToGold") <= 0 ||
                      !canAfford(resources, {
                        stribro: getAmount("silverToGold") * TRADING_CONFIG.goldSilver.silverToGold,
                      })
                    }
                    className="border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 mt-4 border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Směnit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
