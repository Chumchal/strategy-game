"use client";

import { useGame } from "@/core/contexts/GameContext";
import type { GameState } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import { TRADING_CONFIG } from "../../config/tradingConfig";
import type { BasicTradeKey } from "../../config/tradingConfig";
import { getAgreementTradeBonus } from "@/features/military/utils/tradeBonusUtils";
import { getTradeDirection } from "../../hooks/useTradeAmount";
import { getTradeExchange } from "../../utils/tradeAgreementUtils";
import { TradeSlider } from "../TradeSlider";
import { TradeRowHeader } from "./TradeRowHeader";

// Posuvník pracuje v jednotkách 0,1 stříbra/s
const MAX_TENTHS = TRADING_CONFIG.autoTradeMaxSilverPerSecond * 10;

interface AutoTradeRowProps {
  resourceKey: BasicTradeKey;
  gameState: GameState;
}

// Obchodní dohoda: automatická směna suroviny za stříbro každou sekundu
export function AutoTradeRow({ resourceKey, gameState }: AutoTradeRowProps) {
  const { setTradeAgreement } = useGame();
  const { resources, tradeAgreements } = gameState;
  const exchange = getTradeExchange(resourceKey, getAgreementTradeBonus(gameState.settlements));

  const rate = tradeAgreements?.[resourceKey] ?? 0;
  const direction = getTradeDirection(rate);
  const silverRate = direction ? Math.abs(rate) / exchange[direction] : 0;

  const suspended =
    (direction === "sell" && resources[resourceKey] === 0) ||
    (direction === "buy" && resources.stribro === 0);

  // Převod pozice posuvníku (0,1 stříbra/s) na surovinu za sekundu
  function handleChange(tenths: number) {
    const newDirection = getTradeDirection(tenths);
    const amount = newDirection ? Math.round((Math.abs(tenths) * exchange[newDirection]) / 10) : 0;
    setTradeAgreement(resourceKey, newDirection === "sell" ? -amount : amount);
  }

  const sliderPosition = Math.round(silverRate * 10);

  return (
    <div className="border-roman-stone-dark/30 space-y-2 border p-3">
      <TradeRowHeader
        label={RESOURCE_LABELS[resourceKey]}
        stock={resources[resourceKey]}
        silver={resources.stribro}
      />
      <TradeSlider
        value={direction === "sell" ? -sliderPosition : sliderPosition}
        direction={direction}
        maxSell={MAX_TENTHS}
        maxBuy={MAX_TENTHS}
        sellLabel="Prodávat"
        buyLabel="Kupovat"
        onChange={handleChange}
        onReset={() => setTradeAgreement(resourceKey, 0)}
      />

      <div
        className={`flex items-center justify-between text-xs ${direction === "sell" ? "text-red-400" : direction === "buy" ? "text-amber-400" : "text-roman-stone/30"}`}
      >
        {direction === "sell" && (
          <span>
            Prodej: {Math.abs(rate).toLocaleString("cs-CZ")}/s → +{silverRate.toFixed(2)} stříbra/s
          </span>
        )}
        {direction === "buy" && (
          <span>
            Nákup: +{rate.toLocaleString("cs-CZ")}/s → -{silverRate.toFixed(2)} stříbra/s
          </span>
        )}
        {direction === null && <span>Automatické obchodování vypnuto</span>}
        {suspended && <span className="ml-2 text-yellow-500">⚠ Pozastaveno</span>}
      </div>
    </div>
  );
}
