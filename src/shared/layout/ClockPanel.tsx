"use client";

import { useState, useEffect } from "react";
import type { GameSpeed } from "@/core/types/settings";

interface ClockPanelProps {
  createdAt: string;
  gameSpeed: GameSpeed;
}

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function ClockPanel({ createdAt, gameSpeed }: ClockPanelProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(createdAt).getTime();
    const update = () => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  return (
    <div className="bg-roman-dark-lighter border border-roman-stone-dark/40 p-4 flex flex-col gap-2">
      <h3 className="text-roman-stone text-xs uppercase tracking-wider">Čas hry</h3>
      <span className="text-roman-gold text-2xl font-mono">{formatElapsed(elapsed)}</span>
      <span className="text-roman-stone/60 text-xs">Rychlost: {gameSpeed}x</span>
    </div>
  );
}
