"use client";

import { useGame } from "@/core/contexts/GameContext";
import type { Resources } from "@/core/types/game";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { BasicTradeKey } from "../../config/tradingConfig";
import { useTradeAmount } from "../../hooks/useTradeAmount";
import { getTradeExchange } from "../../utils/tradeAgreementUtils";
import { TradeSlider } from "../TradeSlider";
import { TradeButton } from "./TradeButton";
import { TradeRowHeader } from "./TradeRowHeader";

interface ResourceTradeRowProps {
  resourceKey: BasicTradeKey;
  resources: Resources;
  // Zlepšení kurzu díky hlídkám na cestách
  bonus: number;
}

// Směna základní suroviny za stříbro; posuvník pracuje v jednotkách stříbra
export function ResourceTradeRow({ resourceKey, resources, bonus }: ResourceTradeRowProps) {
  const { updateResources } = useGame();
  const rate = getTradeExchange(resourceKey, bonus);
  const label = RESOURCE_LABELS[resourceKey];

  const maxSell = Math.floor(resources[resourceKey] / rate.sell);
  const maxBuy = Math.floor(resources.stribro);
  const { units, amount: silver, direction, setUnits, reset } = useTradeAmount(maxSell, maxBuy);
  const resourceAmount = silver * (direction === "buy" ? rate.buy : rate.sell);

  function executeTrade() {
    if (direction === "buy") {
      updateResources({ stribro: -silver, [resourceKey]: resourceAmount });
    } else if (direction === "sell") {
      updateResources({ [resourceKey]: -resourceAmount, stribro: silver });
    }
    reset();
  }

  return (
    <div className="border-roman-stone-dark/30 space-y-3 border p-3">
      <TradeRowHeader
        label={label}
        stock={resources[resourceKey]}
        silver={resources.stribro}
        rates={{ sell: `${rate.sell}:1`, buy: `1:${rate.buy}` }}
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
        amount={resourceAmount.toLocaleString("cs-CZ")}
        unit={label}
        silver={silver}
        disabled={direction === null}
        onClick={executeTrade}
      />
    </div>
  );
}
