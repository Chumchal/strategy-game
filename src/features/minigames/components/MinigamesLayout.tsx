"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import { useRerenderInterval } from "@/core/hooks/useRerenderInterval";
import { InlineResourceBar } from "@/features/resources/components/InlineResourceBar";
import { useMinigamesOverview } from "../hooks/useMinigames";
import type { MinigameId } from "../types";
import { DiceIcon } from "./DiceIcon";
import { MinigameCard } from "./MinigameCard";
import { MinigameSession } from "./MinigameSession";

/**
 * Stránka miniher: hlavička se surovinami, přehled her vybraného sídla a otevřená partie.
 * @returns {JSX.Element | null} - Obsah stránky, bez rozehrané hry nic.
 */
export function MinigamesLayout() {
  const router = useRouter();
  const { gameState, selectedSettlement } = useGame();
  const { settings } = useSettings();
  const overview = useMinigamesOverview();
  const [openId, setOpenId] = useState<MinigameId | null>(null);

  // Odpočet cooldownů se má překreslovat i bez změny stavu hry
  useRerenderInterval(1000);

  if (!gameState) return null;
  const openStatus = overview.find((s) => s.definition.id === openId && s.unlocked);

  return (
    <div className="bg-roman-dark flex h-screen flex-col overflow-hidden">
      {/* Hlavička */}
      <div className="bg-roman-dark-lighter border-roman-stone-dark flex h-16 shrink-0 items-center justify-between gap-4 border-b-2 px-6 py-2">
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-roman-gold">
            <DiceIcon className="h-5 w-5" />
          </span>
          <h1 className="text-roman-gold text-xl font-bold tracking-widest uppercase">Ludi</h1>
          {selectedSettlement && (
            <>
              <span className="text-roman-stone-dark">|</span>
              <div className="flex flex-col">
                <span className="text-roman-stone text-sm">{selectedSettlement.name}</span>
                <span className="text-roman-gold/60 text-xs tracking-wider uppercase">
                  {selectedSettlement.age}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-1 items-center justify-center overflow-x-auto">
          <InlineResourceBar gameState={gameState} gameSpeed={settings.gameSpeed} />
        </div>

        <button
          type="button"
          onClick={() => router.push("/game")}
          className="border-roman-stone-dark/50 text-roman-stone/70 hover:border-roman-gold/60 hover:text-roman-gold flex shrink-0 items-center gap-2 border px-3 py-1.5 text-sm font-medium transition-colors"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
            />
          </svg>
          Zpět do hry
        </button>
      </div>

      {/* Otevřená partie, nebo přehled her */}
      {openStatus ? (
        <MinigameSession
          key={openStatus.definition.id}
          status={openStatus}
          onBack={() => setOpenId(null)}
        />
      ) : (
        <div className="flex-1 overflow-y-auto p-5">
          <p className="text-roman-stone/60 mb-4 max-w-3xl text-sm">
            Hry, které Římané hráli v tavernách, lázních i na schodech fóra. Vyhraj a přines do
            pokladny stříbro, zlato nebo vliv. Které hry jsou dostupné, určuje věk vybraného sídla.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {overview.map((status) => (
              <MinigameCard
                key={status.definition.id}
                status={status}
                onOpen={() => setOpenId(status.definition.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
