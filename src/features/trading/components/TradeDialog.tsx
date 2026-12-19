"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { RESOURCE_LABELS } from "@/shared/constants";
import { TRADING_CONFIG, BASIC_TRADE_KEYS } from "../config/tradingConfig";
import { canAccessAutoTrade, getPristavLevel } from "../utils/tradingUtils";
import type { TradingLevel } from "../types";
import type { ResourceKey } from "@/core/types/game";

interface TradeDialogProps {
  marketLevel: TradingLevel;
  onClose: () => void;
}

type Tab = "basic" | "gold" | "agreements";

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
        const snapped = step > 1 ? Math.floor(v / step) * step : v;
        onChange(max !== undefined ? Math.min(snapped, max) : snapped);
      }}
      className="bg-roman-dark border-roman-stone-dark/60 text-roman-stone focus:border-roman-gold/50 w-20 border px-2 py-1 text-right text-sm focus:outline-none"
    />
  );
}

interface ResourceTradeRowProps {
  resourceKey: string;
}

function ResourceTradeRow({ resourceKey }: ResourceTradeRowProps) {
  const { gameState, updateResources } = useGame();
  const resources = gameState!.resources;
  const rate = TRADING_CONFIG.basicTrades[resourceKey as keyof typeof TRADING_CONFIG.basicTrades];
  const [silverUnitsRaw, setSilverUnitsRaw] = useState(0);

  const maxSellSilver = Math.floor(resources[resourceKey as ResourceKey] / rate.sell);
  const maxBuySilver = Math.floor(resources.stribro);

  // Clamp to current resource limits on every render
  const su = Math.max(-maxSellSilver, Math.min(maxBuySilver, silverUnitsRaw));

  const isBuying = su > 0;
  const isSelling = su < 0;
  const resourceAmt = isBuying ? su * rate.buy : Math.abs(su) * rate.sell;
  const silverAmt = Math.abs(su);

  function setSilverUnits(v: number) {
    setSilverUnitsRaw(Math.max(-maxSellSilver, Math.min(maxBuySilver, v)));
  }

  function handleResourceInput(rawValue: number) {
    if (rawValue <= 0) {
      setSilverUnits(0);
      return;
    }
    if (su < 0) {
      // Sell mode: resources → silver units
      setSilverUnits(-Math.floor(rawValue / rate.sell));
    } else {
      // Buy mode (default when neutral)
      setSilverUnits(Math.floor(rawValue / rate.buy));
    }
  }

  function handleSilverInput(rawValue: number) {
    if (rawValue <= 0) {
      setSilverUnits(0);
      return;
    }
    setSilverUnits(su < 0 ? -rawValue : rawValue);
  }

  const canTrade =
    (isBuying && resources.stribro >= su) ||
    (isSelling && resources[resourceKey as ResourceKey] >= Math.abs(su) * rate.sell);

  function executeTrade() {
    if (!canTrade) return;
    if (isBuying) {
      updateResources({ stribro: -su, [resourceKey]: su * rate.buy });
    } else if (isSelling) {
      updateResources({ [resourceKey]: -(Math.abs(su) * rate.sell), stribro: Math.abs(su) });
    }
    setSilverUnitsRaw(0);
  }

  // Slider track gradient (sell zone = red-brown, buy zone = amber, inactive = dark gray)
  const totalRange = maxSellSilver + maxBuySilver;
  const zeroPercent = totalRange > 0 ? (maxSellSilver / totalRange) * 100 : 50;
  const thumbPercent = totalRange > 0 ? ((su + maxSellSilver) / totalRange) * 100 : 50;

  let trackBg: string;
  if (isSelling) {
    const t = thumbPercent.toFixed(2);
    const z = zeroPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #1c0a0a 0% ${t}%, #7f1d1d ${t}% ${z}%, #2a2520 ${z}% 100%)`;
  } else if (isBuying) {
    const z = zeroPercent.toFixed(2);
    const t = thumbPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #2a2520 0% ${z}%, #78350f ${z}% ${t}%, #1a1206 ${t}% 100%)`;
  } else {
    trackBg = "#2a2520";
  }

  const thumbColor = isSelling ? "#ef4444" : isBuying ? "#d97706" : "#6b7280";
  const disabled = maxSellSilver === 0 && maxBuySilver === 0;

  return (
    <div className="border-roman-stone-dark/30 space-y-3 border p-3">
      {/* Header: surovina | kurz | stříbro */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-roman-gold text-sm font-semibold">
            {RESOURCE_LABELS[resourceKey as ResourceKey]}
          </span>
          <span className="text-roman-stone/50 ml-2 text-xs">
            {Math.floor(resources[resourceKey as ResourceKey]).toLocaleString("cs-CZ")}
          </span>
        </div>
        <div className="text-roman-stone/30 shrink-0 text-center text-xs">
          <div>prodej {rate.sell}:1</div>
          <div>nákup 1:{rate.buy}</div>
        </div>
        <div className="text-roman-stone/40 text-right text-xs">
          <div>Stříbro</div>
          <div>{Math.floor(resources.stribro).toLocaleString("cs-CZ")}</div>
        </div>
      </div>

      {/* Bidirectional slider */}
      <div className="space-y-0.5">
        <div className="text-roman-stone/40 flex items-center justify-between px-0.5 text-xs tracking-wider uppercase">
          <span>← Prodat</span>
          <button
            onClick={() => setSilverUnitsRaw(0)}
            disabled={su === 0}
            className="text-roman-stone/30 hover:text-roman-stone/60 normal-case transition-colors disabled:opacity-0"
          >
            ↺ reset
          </button>
          <span>Koupit →</span>
        </div>
        <div className="relative py-0">
          <input
            type="range"
            min={-maxSellSilver}
            max={maxBuySilver}
            value={su}
            step={1}
            disabled={disabled}
            onChange={(e) => setSilverUnits(Number(e.target.value))}
            className="trade-slider w-full"
            style={
              {
                "--track-bg": trackBg,
                "--thumb-color": thumbColor,
              } as React.CSSProperties
            }
          />
          {/* Tick mark at zero */}
          {totalRange > 0 && (
            <div
              className="bg-roman-stone/25 pointer-events-none absolute top-1/2 h-3 w-px -translate-y-1/2"
              style={{ left: `${zeroPercent}%` }}
            />
          )}
        </div>
      </div>

      {/* Trade preview — kliknutím provede obchod */}
      <button
        onClick={executeTrade}
        disabled={!canTrade || (!isBuying && !isSelling)}
        className={`flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors ${
          isSelling
            ? "border border-red-900/30 bg-red-950/40 hover:border-red-700/50 hover:bg-red-900/50 disabled:cursor-not-allowed disabled:hover:border-red-900/30 disabled:hover:bg-red-950/40"
            : isBuying
              ? "border border-amber-800/30 bg-amber-950/30 hover:border-amber-600/50 hover:bg-amber-900/40 disabled:cursor-not-allowed disabled:hover:border-amber-800/30 disabled:hover:bg-amber-950/30"
              : "bg-roman-dark/30 border-roman-stone-dark/20 cursor-default border"
        }`}
      >
        {/* Trade preview */}
        {isSelling && (
          <span className="text-roman-stone/80">
            Prodáte{" "}
            <span className="font-semibold text-red-400">
              {resourceAmt.toLocaleString("cs-CZ")}
            </span>{" "}
            {RESOURCE_LABELS[resourceKey as ResourceKey]} &rarr; získáte{" "}
            <span className="text-roman-gold font-semibold">{silverAmt}</span> stříbra
          </span>
        )}
        {isBuying && (
          <span className="text-roman-stone/80">
            Koupíte{" "}
            <span className="text-roman-gold font-semibold">
              {resourceAmt.toLocaleString("cs-CZ")}
            </span>{" "}
            {RESOURCE_LABELS[resourceKey as ResourceKey]} &rarr; zaplatíte{" "}
            <span className="font-semibold text-amber-400">{silverAmt}</span> stříbra
          </span>
        )}
        {!isBuying && !isSelling && (
          <span className="text-roman-stone/30 text-xs">
            Posuňte posuvník pro nákup nebo prodej
          </span>
        )}
      </button>

      {/* Ruční vstupy */}
      {/* <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-roman-stone/40 mb-1 truncate text-xs">
            {isSelling ? "Prodat surovin" : "Koupit surovin"}
          </div>
          <NumberInput
            value={resourceAmt}
            onChange={handleResourceInput}
            max={isSelling ? maxSellSilver * rate.sell : maxBuySilver * rate.buy}
            step={isSelling ? rate.sell : rate.buy}
          />
        </div>
        <div className="text-roman-stone/30 mb-2.5 text-xs">↔</div>
        <div className="min-w-0 flex-1">
          <div className="text-roman-stone/40 mb-1 text-xs">Stříbra</div>
          <NumberInput
            value={silverAmt}
            onChange={handleSilverInput}
            max={isSelling ? maxSellSilver : maxBuySilver}
          />
        </div>
      </div> */}
    </div>
  );
}

function GoldTradeRow() {
  const { gameState, updateResources } = useGame();
  const resources = gameState!.resources;
  const { goldToSilver, silverToGold } = TRADING_CONFIG.goldSilver;
  const [goldUnitsRaw, setGoldUnitsRaw] = useState(0);

  const maxSellGold = Math.floor(resources.zlato);
  const maxBuyGold = Math.floor(resources.stribro / silverToGold);

  const gu = Math.max(-maxSellGold, Math.min(maxBuyGold, goldUnitsRaw));
  const isBuying = gu > 0;
  const isSelling = gu < 0;
  const goldAmt = Math.abs(gu);
  const silverAmt = isBuying ? goldAmt * silverToGold : goldAmt * goldToSilver;

  function setGoldUnits(v: number) {
    setGoldUnitsRaw(Math.max(-maxSellGold, Math.min(maxBuyGold, v)));
  }

  function handleGoldInput(rawValue: number) {
    if (rawValue <= 0) {
      setGoldUnits(0);
      return;
    }
    setGoldUnits(gu < 0 ? -rawValue : rawValue);
  }

  function handleSilverInput(rawValue: number) {
    if (rawValue <= 0) {
      setGoldUnits(0);
      return;
    }
    if (gu < 0) {
      setGoldUnits(-Math.floor(rawValue / goldToSilver));
    } else {
      setGoldUnits(Math.floor(rawValue / silverToGold));
    }
  }

  const canTrade =
    (isBuying && resources.stribro >= gu * silverToGold) ||
    (isSelling && resources.zlato >= goldAmt);

  function executeTrade() {
    if (!canTrade) return;
    if (isBuying) {
      updateResources({ stribro: -(gu * silverToGold), zlato: gu });
    } else if (isSelling) {
      updateResources({ zlato: -goldAmt, stribro: goldAmt * goldToSilver });
    }
    setGoldUnitsRaw(0);
  }

  const totalRange = maxSellGold + maxBuyGold;
  const zeroPercent = totalRange > 0 ? (maxSellGold / totalRange) * 100 : 50;
  const thumbPercent = totalRange > 0 ? ((gu + maxSellGold) / totalRange) * 100 : 50;

  let trackBg: string;
  if (isSelling) {
    const t = thumbPercent.toFixed(2);
    const z = zeroPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #1c0a0a 0% ${t}%, #7f1d1d ${t}% ${z}%, #2a2520 ${z}% 100%)`;
  } else if (isBuying) {
    const z = zeroPercent.toFixed(2);
    const t = thumbPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #2a2520 0% ${z}%, #78350f ${z}% ${t}%, #1a1206 ${t}% 100%)`;
  } else {
    trackBg = "#2a2520";
  }

  const thumbColor = isSelling ? "#ef4444" : isBuying ? "#d97706" : "#6b7280";
  const disabled = maxSellGold === 0 && maxBuyGold === 0;

  return (
    <div className="border-roman-stone-dark/30 space-y-3 border p-3">
      {/* Header: zlato | kurz | stříbro */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-roman-gold text-sm font-semibold">Zlato</span>
          <span className="text-roman-stone/50 ml-2 text-xs">
            {Math.floor(resources.zlato).toLocaleString("cs-CZ")}
          </span>
        </div>
        <div className="text-roman-stone/30 shrink-0 text-center text-xs">
          <div>prodej 1:{goldToSilver}</div>
          <div>nákup {silverToGold}:1</div>
        </div>
        <div className="text-roman-stone/40 text-right text-xs">
          <div>Stříbro</div>
          <div>{Math.floor(resources.stribro).toLocaleString("cs-CZ")}</div>
        </div>
      </div>

      {/* Bidirectional slider */}
      <div className="space-y-0.5">
        <div className="text-roman-stone/40 flex items-center justify-between px-0.5 text-xs tracking-wider uppercase">
          <span>← Prodat</span>
          <button
            onClick={() => setGoldUnitsRaw(0)}
            disabled={gu === 0}
            className="text-roman-stone/30 hover:text-roman-stone/60 normal-case transition-colors disabled:opacity-0"
          >
            ↺ reset
          </button>
          <span>Koupit →</span>
        </div>
        <div className="relative py-0">
          <input
            type="range"
            min={-maxSellGold}
            max={maxBuyGold}
            value={gu}
            step={1}
            disabled={disabled}
            onChange={(e) => setGoldUnits(Number(e.target.value))}
            className="trade-slider w-full"
            style={{ "--track-bg": trackBg, "--thumb-color": thumbColor } as React.CSSProperties}
          />
          {totalRange > 0 && (
            <div
              className="bg-roman-stone/25 pointer-events-none absolute top-1/2 h-3 w-px -translate-y-1/2"
              style={{ left: `${zeroPercent}%` }}
            />
          )}
        </div>
      </div>

      {/* Trade preview — kliknutím provede obchod */}
      <button
        onClick={executeTrade}
        disabled={!canTrade || (!isBuying && !isSelling)}
        className={`flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors ${
          isSelling
            ? "border border-red-900/30 bg-red-950/40 hover:border-red-700/50 hover:bg-red-900/50 disabled:cursor-not-allowed disabled:hover:border-red-900/30 disabled:hover:bg-red-950/40"
            : isBuying
              ? "border border-amber-800/30 bg-amber-950/30 hover:border-amber-600/50 hover:bg-amber-900/40 disabled:cursor-not-allowed disabled:hover:border-amber-800/30 disabled:hover:bg-amber-950/30"
              : "bg-roman-dark/30 border-roman-stone-dark/20 cursor-default border"
        }`}
      >
        {isSelling && (
          <span className="text-roman-stone/80">
            Prodáte <span className="font-semibold text-red-400">{goldAmt}</span> zlata &rarr;
            získáte <span className="text-roman-gold font-semibold">{silverAmt}</span> stříbra
          </span>
        )}
        {isBuying && (
          <span className="text-roman-stone/80">
            Koupíte <span className="text-roman-gold font-semibold">{goldAmt}</span> zlata &rarr;
            zaplatíte <span className="font-semibold text-amber-400">{silverAmt}</span> stříbra
          </span>
        )}
        {!isBuying && !isSelling && (
          <span className="text-roman-stone/30 text-xs">
            Posuňte posuvník pro nákup nebo prodej
          </span>
        )}
      </button>

      {/* Ruční vstupy */}
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-roman-stone/40 mb-1 text-xs">
            {isSelling ? "Prodat zlata" : "Koupit zlata"}
          </div>
          <NumberInput
            value={goldAmt}
            onChange={handleGoldInput}
            max={isSelling ? maxSellGold : maxBuyGold}
          />
        </div>
        <div className="text-roman-stone/30 mb-2.5 text-xs">↔</div>
        <div className="min-w-0 flex-1">
          <div className="text-roman-stone/40 mb-1 text-xs">Stříbra</div>
          <NumberInput
            value={silverAmt}
            onChange={handleSilverInput}
            max={isSelling ? maxSellGold * goldToSilver : maxBuyGold * silverToGold}
          />
        </div>
      </div>
    </div>
  );
}

function AutoTradeRow({ resourceKey }: { resourceKey: string }) {
  const { gameState, setTradeAgreement } = useGame();
  if (!gameState) return null;

  const resources = gameState.resources;
  const tradeRate =
    TRADING_CONFIG.basicTrades[resourceKey as keyof typeof TRADING_CONFIG.basicTrades];
  // Slider pracuje v jednotkách 0,1 stříbra/s → vždy 50 kroků na každou stranu
  const MAX_TENTHS = TRADING_CONFIG.autoTradeMaxSilverPerSecond * 10;

  const currentResourceRate = gameState.tradeAgreements?.[resourceKey as ResourceKey] ?? 0;
  const isSelling = currentResourceRate < 0;
  const isBuying = currentResourceRate > 0;

  const silverRate = isSelling
    ? Math.abs(currentResourceRate) / tradeRate.sell
    : isBuying
      ? currentResourceRate / tradeRate.buy
      : 0;

  const suspended =
    (isSelling && resources[resourceKey as ResourceKey] === 0) ||
    (isBuying && resources.stribro === 0);

  // Převod: resource rate (surovin/s) ↔ slider position (0,1 stříbra/s)
  function sliderToResourceRate(sv: number): number {
    if (sv === 0) return 0;
    if (sv < 0) return -Math.round((Math.abs(sv) * tradeRate.sell) / 10);
    return Math.round((sv * tradeRate.buy) / 10);
  }

  function resourceRateToSlider(rate: number): number {
    if (rate === 0) return 0;
    if (rate < 0) return -Math.round((Math.abs(rate) / tradeRate.sell) * 10);
    return Math.round((rate / tradeRate.buy) * 10);
  }

  const sliderValue = resourceRateToSlider(currentResourceRate);
  const thumbPercent = ((sliderValue + MAX_TENTHS) / (2 * MAX_TENTHS)) * 100;

  let trackBg: string;
  if (isSelling) {
    const t = thumbPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #1c0a0a 0% ${t}%, #7f1d1d ${t}% 50%, #2a2520 50% 100%)`;
  } else if (isBuying) {
    const t = thumbPercent.toFixed(2);
    trackBg = `linear-gradient(to right, #2a2520 0% 50%, #78350f 50% ${t}%, #1a1206 ${t}% 100%)`;
  } else {
    trackBg = "#2a2520";
  }

  const thumbColor = isSelling ? "#ef4444" : isBuying ? "#d97706" : "#6b7280";

  return (
    <div className="border-roman-stone-dark/30 space-y-2 border p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-roman-gold text-sm font-semibold">
            {RESOURCE_LABELS[resourceKey as ResourceKey]}
          </span>
          <span className="text-roman-stone/50 ml-2 text-xs">
            {Math.floor(resources[resourceKey as ResourceKey]).toLocaleString("cs-CZ")}
          </span>
        </div>
        <div className="text-roman-stone/40 text-right text-xs">
          <div>Stříbro</div>
          <div>{Math.floor(resources.stribro).toLocaleString("cs-CZ")}</div>
        </div>
      </div>

      <div className="space-y-0.5">
        <div className="text-roman-stone/40 flex items-center justify-between px-0.5 text-xs tracking-wider uppercase">
          <span>← Prodávat</span>
          <button
            onClick={() => setTradeAgreement(resourceKey as ResourceKey, 0)}
            disabled={currentResourceRate === 0}
            className="text-roman-stone/30 hover:text-roman-stone/60 normal-case transition-colors disabled:opacity-0"
          >
            ↺ reset
          </button>
          <span>Kupovat →</span>
        </div>
        <div className="relative py-0">
          <input
            type="range"
            min={-MAX_TENTHS}
            max={MAX_TENTHS}
            value={sliderValue}
            step={1}
            onChange={(e) =>
              setTradeAgreement(
                resourceKey as ResourceKey,
                sliderToResourceRate(Number(e.target.value))
              )
            }
            className="trade-slider w-full"
            style={{ "--track-bg": trackBg, "--thumb-color": thumbColor } as React.CSSProperties}
          />
          <div
            className="bg-roman-stone/25 pointer-events-none absolute top-1/2 h-3 w-px -translate-y-1/2"
            style={{ left: "50%" }}
          />
        </div>
      </div>

      <div
        className={`flex items-center justify-between text-xs ${isSelling ? "text-red-400" : isBuying ? "text-amber-400" : "text-roman-stone/30"}`}
      >
        {isSelling && (
          <span>
            Prodej: {Math.abs(currentResourceRate).toLocaleString("cs-CZ")}/s → +
            {silverRate.toFixed(2)} stříbra/s
          </span>
        )}
        {isBuying && (
          <span>
            Nákup: +{currentResourceRate.toLocaleString("cs-CZ")}/s → -{silverRate.toFixed(2)}{" "}
            stříbra/s
          </span>
        )}
        {!isSelling && !isBuying && <span>Automatické obchodování vypnuto</span>}
        {suspended && <span className="ml-2 text-yellow-500">⚠ Pozastaveno</span>}
      </div>
    </div>
  );
}

export function TradeDialog({ marketLevel, onClose }: TradeDialogProps) {
  const { gameState, selectedSettlement } = useGame();
  const [tab, setTab] = useState<Tab>("basic");

  if (!gameState) return null;

  const showAutoTrade = !!selectedSettlement && canAccessAutoTrade(selectedSettlement);
  const pristavLevel = selectedSettlement ? getPristavLevel(selectedSettlement) : 0;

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
          {showAutoTrade && (
            <button
              onClick={() => setTab("agreements")}
              className={`px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors ${
                tab === "agreements"
                  ? "text-roman-gold border-roman-gold border-b-2"
                  : "text-roman-stone/50 hover:text-roman-stone"
              }`}
            >
              Dohody · lv.{pristavLevel}
            </button>
          )}
        </div>

        {/* Obsah */}
        <div className="max-h-[70dvh] space-y-3 overflow-y-auto p-4 sm:max-h-none sm:overflow-y-visible">
          {tab === "basic" && (
            <div className="space-y-3">
              {BASIC_TRADE_KEYS.map((key) => (
                <ResourceTradeRow key={key} resourceKey={key} />
              ))}
            </div>
          )}

          {tab === "gold" && <GoldTradeRow />}

          {tab === "agreements" && (
            <div className="space-y-3">
              <p className="text-roman-stone/50 text-xs">
                Nastavte automatické obchodování surovin za stříbro každou sekundu. Obchod se
                pozastaví, pokud dojdou suroviny nebo stříbro.
              </p>
              {BASIC_TRADE_KEYS.map((key) => (
                <AutoTradeRow key={key} resourceKey={key} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
