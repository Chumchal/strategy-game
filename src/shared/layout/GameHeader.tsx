"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui/Button";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import type { PlayerAge } from "@/core/types/game";
import { InlineResourceBar } from "@/features/resources/components/InlineResourceBar";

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
    <div className="flex flex-col items-end gap-1">
      <span className="text-roman-gold font-mono text-sm">{formatElapsed(elapsed)}</span>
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
        <div className="flex flex-col">
          <span className="text-roman-stone text-sm">{playerName || "Hráč"}</span>
          <span className="text-roman-gold/60 text-xs tracking-wider uppercase">{age}</span>
        </div>
      </div>

      {/* Střed: suroviny */}
      <div className="flex flex-1 items-center justify-center gap-3 overflow-x-auto">
        {gameState && (
          <InlineResourceBar
            resources={gameState.resources}
            settlements={gameState.settlements}
            gameSpeed={settings.gameSpeed}
            debt={gameState.debt ?? 0}
            tradeAgreements={gameState.tradeAgreements}
          />
        )}
      </div>

      {/* Pravá sekce */}
      <div className="flex shrink-0 items-center gap-4">
        <InlineClock />
        <Button variant="secondary" onClick={() => router.push("/")}>
          {"Menu"}
        </Button>
      </div>
    </div>
  );
}
