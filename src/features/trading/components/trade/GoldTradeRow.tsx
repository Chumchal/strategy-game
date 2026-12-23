"use client";

import { useGame } from "@/core/contexts/GameContext";
import type { Resources } from "@/core/types/game";
import { TRADING_CONFIG } from "../../config/tradingConfig";
import { useTradeAmount } from "../../hooks/useTradeAmount";
import { TradeSlider } from "../TradeSlider";
import { TradeButton } from "./TradeButton";
import { TradeRowHeader } from "./TradeRowHeader";

interface NumberInputProps {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

function NumberInput({ label, value, max, onChange }: NumberInputProps) {
  return (
    <div className="min-w-0 flex-1">
      <div className="text-roman-stone/40 mb-1 text-xs">{label}</div>
      <input
        type="number"
        min={0}
        max={max}
        step={1}
        value={value || ""}
        onChange={(e) => onChange(Math.min(Math.max(0, parseInt(e.target.value) || 0), max))}
        className="bg-roman-dark border-roman-stone-dark/60 text-roman-stone focus:border-roman-gold/50 w-20 border px-2 py-1 text-right text-sm focus:outline-none"
      />
    </div>
  );
}

// Směna zlata za stříbro; posuvník pracuje v jednotkách zlata
export function GoldTradeRow({ resources }: { resources: Resources }) {
  const { updateResources } = useGame();
  const { goldToSilver, silverToGold } = TRADING_CONFIG.goldSilver;

  const maxSell = Math.floor(resources.zlato);
  const maxBuy = Math.floor(resources.stribro / silverToGold);
  const { units, amount: gold, direction, setUnits, reset } = useTradeAmount(maxSell, maxBuy);

  const isSelling = direction === "sell";
  const silverPerGold = direction === "buy" ? silverToGold : goldToSilver;
  const silver = gold * silverPerGold;

  // Ruční vstupy zachovávají zvolený směr; bez něj znamenají nákup
  function setAmount(goldAmount: number) {
    setUnits(isSelling ? -goldAmount : goldAmount);
  }

  function executeTrade() {
    if (direction === "buy") {
      updateResources({ stribro: -silver, zlato: gold });
    } else if (direction === "sell") {
      updateResources({ zlato: -gold, stribro: silver });
    }
    reset();
  }

  return (
    <div className="border-roman-stone-dark/30 space-y-3 border p-3">
      <TradeRowHeader
        label="Zlato"
        stock={resources.zlato}
        silver={resources.stribro}
        rates={{ sell: `1:${goldToSilver}`, buy: `${silverToGold}:1` }}
      />
      <TradeSlider
        value={units}
        direction={direction}
        maxSell={maxSell}
        maxBuy={maxBuy}
        sellLabel="Prodat"
        buyLabel="Koupit"
        onChange={setUnits}
        onReset={reset}
      />
      <TradeButton
        direction={direction}
        amount={String(gold)}
        unit="zlata"
        silver={silver}
        disabled={direction === null}
        onClick={executeTrade}
      />

      {/* Ruční vstupy */}
      <div className="flex items-end gap-2">
        <NumberInput
          label={isSelling ? "Prodat zlata" : "Koupit zlata"}
          value={gold}
          max={isSelling ? maxSell : maxBuy}
          onChange={setAmount}
        />
        <div className="text-roman-stone/30 mb-2.5 text-xs">↔</div>
        <NumberInput
          label="Stříbra"
          value={silver}
          max={isSelling ? maxSell * goldToSilver : maxBuy * silverToGold}
          onChange={(value) =>
            setAmount(Math.floor(value / (isSelling ? goldToSilver : silverToGold)))
          }
        />
      </div>
    </div>
  );
}
