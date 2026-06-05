"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui/Button";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import type { PlayerAge } from "@/core/types/game";
import { InlineResourceBar } from "@/features/resources/components/InlineResourceBar";
import { TradingIcons } from "@/features/trading";

interface GameHeaderProps {
  playerName: string;
  age: PlayerAge;
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

const GAME_SPEEDS = [1, 2, 3] as const;

function InlineClock() {
  const { gameState } = useGame();
  const { settings, updateSettings } = useSettings();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!gameState) return;
    const start = new Date(gameState.createdAt).getTime();
    const update = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [gameState]);

  if (!gameState) return null;

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-roman-gold font-mono">{formatElapsed(elapsed)}</span>
      <div className="flex items-center gap-0.5">
        {GAME_SPEEDS.map((speed) => (
          <button
            key={speed}
            onClick={() => updateSettings({ gameSpeed: speed })}
            className={`border px-1.5 py-0.5 text-xs font-semibold transition-colors ${
              settings.gameSpeed === speed
                ? "border-roman-gold bg-roman-gold/20 text-roman-gold"
                : "border-roman-stone-dark/50 text-roman-stone/50 hover:border-roman-stone-dark hover:text-roman-stone/80"
            }`}
          >
            {speed}×
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameHeader({ playerName, age }: GameHeaderProps) {
  const router = useRouter();
  const { gameState } = useGame();
  const { settings } = useSettings();

  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark flex h-16 shrink-0 items-center justify-between gap-4 border-b-2 px-6 py-2">
      {/* Levá sekce */}
      <div className="flex shrink-0 items-center gap-4">
        <h1 className="text-roman-gold text-2xl font-bold tracking-widest uppercase">
          Roma Aeterna
        </h1>
        <span className="text-roman-stone-dark">|</span>
        <span className="text-roman-stone text-sm">{playerName || "Hráč"}</span>
      </div>

      {/* Střed: suroviny + obchodní ikony */}
      <div className="flex flex-1 items-center justify-center gap-3 overflow-x-auto">
        {gameState && (
          <InlineResourceBar
            resources={gameState.resources}
            settlements={gameState.settlements}
            gameSpeed={settings.gameSpeed}
          />
        )}
        {gameState && <TradingIcons />}
      </div>

      {/* Pravá sekce */}
      <div className="flex shrink-0 items-center gap-4">
        <InlineClock />
        <span className="text-roman-gold/70 text-sm tracking-wider uppercase">{age}</span>
        <button
          onClick={() => router.push("/tech-tree")}
          title="Strom budov"
          className="border-roman-stone-dark/50 text-roman-stone/60 hover:border-roman-gold/60 hover:text-roman-gold flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium transition-colors"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"
            />
          </svg>
          Budovy
        </button>
        <Button variant="secondary" onClick={() => router.push("/")}>
          {"Menu"}
        </Button>
      </div>
    </div>
  );
}
