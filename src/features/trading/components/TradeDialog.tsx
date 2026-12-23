"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { Modal } from "@/shared/ui/Modal";
import { BASIC_TRADE_KEYS } from "../config/tradingConfig";
import type { TradingLevel } from "../types";
import { canAccessAutoTrade, getPristavLevel } from "../utils/tradingUtils";
import { AutoTradeRow } from "./trade/AutoTradeRow";
import { GoldTradeRow } from "./trade/GoldTradeRow";
import { ResourceTradeRow } from "./trade/ResourceTradeRow";

interface TradeDialogProps {
  marketLevel: TradingLevel;
  onClose: () => void;
}

type Tab = "basic" | "gold" | "agreements";

export function TradeDialog({ marketLevel, onClose }: TradeDialogProps) {
  const { gameState, selectedSettlement } = useGame();
  const [activeTab, setActiveTab] = useState<Tab>("basic");

  if (!gameState) return null;
  const { resources } = gameState;

  const tabs: { key: Tab; label: string }[] = [{ key: "basic", label: "Základní suroviny" }];
  if (marketLevel >= 2) tabs.push({ key: "gold", label: "Zlato ↔ Stříbro" });
  if (selectedSettlement && canAccessAutoTrade(selectedSettlement)) {
    tabs.push({
      key: "agreements",
      label: `Dohody · lv.${getPristavLevel(selectedSettlement)}`,
    });
  }

  return (
    <Modal title="Tržiště" maxWidthClass="max-w-lg" onClose={onClose}>
      {/* Záložky */}
      <div className="border-roman-stone-dark/60 flex border-b">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors ${
              activeTab === key
                ? "text-roman-gold border-roman-gold border-b-2"
                : "text-roman-stone/50 hover:text-roman-stone"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Obsah */}
      <div className="max-h-[70dvh] space-y-3 overflow-y-auto p-4 sm:max-h-none sm:overflow-y-visible">
        {activeTab === "basic" && (
          <div className="space-y-3">
            {BASIC_TRADE_KEYS.map((key) => (
              <ResourceTradeRow key={key} resourceKey={key} resources={resources} />
            ))}
          </div>
        )}

        {activeTab === "gold" && <GoldTradeRow resources={resources} />}

        {activeTab === "agreements" && (
          <div className="space-y-3">
            <p className="text-roman-stone/50 text-xs">
              Nastavte automatické obchodování surovin za stříbro každou sekundu. Obchod se
              pozastaví, pokud dojdou suroviny nebo stříbro.
            </p>
            {BASIC_TRADE_KEYS.map((key) => (
              <AutoTradeRow key={key} resourceKey={key} gameState={gameState} />
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
