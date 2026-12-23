"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { MinigameBoardProps } from "../../types";
import { GameStatus } from "../GameStatus";
import {
  applyMove,
  chooseAiMove,
  countStones,
  createInitialState,
  getMovesFrom,
  getResult,
  MAX_PLIES,
  SIZE,
} from "./engine";
import type { LatMove, LatState } from "./engine";

const AI_DELAY_MS = 500;
const OUTCOME = { human: "win", ai: "loss", draw: "draw" } as const;

export function LatrunculiBoard({ onFinish }: MinigameBoardProps) {
  const [state, setState] = useState<LatState>(createInitialState);
  const [selected, setSelected] = useState<number | null>(null);
  const [lastMove, setLastMove] = useState<LatMove | null>(null);
  const result = getResult(state);

  // Provede tah a při konci partie ohlásí výsledek
  function play(current: LatState, move: LatMove) {
    const next = applyMove(current, move);
    setState(next);
    setLastMove(move);
    const nextResult = getResult(next);
    if (nextResult) onFinish(OUTCOME[nextResult]);
  }

  const playAi = useEffectEvent((current: LatState) => play(current, chooseAiMove(current)));

  // Tah AI s prodlevou, aby hráč viděl svůj tah
  useEffect(() => {
    if (state.turn !== "ai" || result) return;
    const timeout = setTimeout(() => playAi(state), AI_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [state, result]);

  const humanTurn = state.turn === "human" && !result;
  const targets = humanTurn && selected !== null ? getMovesFrom(state.cells, selected) : [];

  function handleClick(i: number) {
    if (!humanTurn) return;
    const move = targets.find((m) => m.to === i);
    if (move) {
      setSelected(null);
      play(state, move);
    } else if (state.cells[i] === "human") {
      setSelected(i === selected ? null : i);
    }
  }

  const status = result
    ? null
    : !humanTurn
      ? "Soupeř přemýšlí…"
      : selected === null
        ? "Vyber svůj kámen"
        : "Táhni jako věž; sevři soupeřův kámen mezi dva své";

  return (
    <div className="flex flex-col items-center gap-3">
      <GameStatus
        text={status}
        detail={`Kameny: ty ${countStones(state.cells, "human")} · soupeř ${countStones(state.cells, "ai")} · tah ${state.ply}/${MAX_PLIES}`}
      />
      <div
        className="border-roman-stone-dark/60 grid gap-px border-2 bg-black/40"
        style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
      >
        {state.cells.map((cell, i) => {
          const dark = (Math.floor(i / SIZE) + (i % SIZE)) % 2 === 1;
          const isTarget = targets.some((m) => m.to === i);
          const isLast = lastMove !== null && (lastMove.from === i || lastMove.to === i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleClick(i)}
              className={`flex h-10 w-10 items-center justify-center ${
                dark ? "bg-roman-stone-dark/35" : "bg-roman-stone-dark/15"
              } ${isLast ? "ring-roman-gold/40 ring-1 ring-inset" : ""} ${
                isTarget || (humanTurn && cell === "human") ? "cursor-pointer" : "cursor-default"
              }`}
            >
              {cell === "human" && (
                <span
                  className={`bg-roman-gold h-7 w-7 rounded-full border-2 ${
                    selected === i ? "border-white" : "border-roman-gold/40"
                  }`}
                />
              )}
              {cell === "ai" && (
                <span className="h-7 w-7 rounded-full border-2 border-red-950 bg-red-800" />
              )}
              {isTarget && <span className="bg-roman-gold/40 h-3 w-3 rounded-full" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
