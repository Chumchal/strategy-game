"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { MinigameBoardProps } from "../../types";
import { GameStatus } from "../GameStatus";
import {
  applyMove,
  chooseAiMove,
  createInitialState,
  getLegalMoves,
  getResult,
  MAX_MOVES,
  STONES_PER_PLAYER,
} from "./engine";
import type { TLMove, TLState } from "./engine";

const AI_DELAY_MS = 600;
const OUTCOME = { human: "win", ai: "loss", draw: "draw" } as const;

// Souřadnice průsečíku čar pro pole 0–8
const point = (i: number) => ({ x: 20 + (i % 3) * 100, y: 20 + Math.floor(i / 3) * 100 });

// Čáry desky: obvod, středové kříže a úhlopříčky
const BOARD_LINES = [
  [0, 2],
  [3, 5],
  [6, 8],
  [0, 6],
  [1, 7],
  [2, 8],
  [0, 8],
  [2, 6],
];

export function TerniLapilliBoard({ onFinish }: MinigameBoardProps) {
  const [state, setState] = useState<TLState>(createInitialState);
  const [selected, setSelected] = useState<number | null>(null);
  const result = getResult(state);

  // Provede tah a při konci partie ohlásí výsledek
  function play(current: TLState, move: TLMove) {
    const next = applyMove(current, move);
    setState(next);
    const nextResult = getResult(next);
    if (nextResult) onFinish(OUTCOME[nextResult]);
  }

  const playAi = useEffectEvent((current: TLState) => play(current, chooseAiMove(current)));

  // Tah AI s krátkou prodlevou, aby byl vidět
  useEffect(() => {
    if (state.turn !== "ai" || result) return;
    const timeout = setTimeout(() => playAi(state), AI_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [state, result]);

  const humanMoves = state.turn === "human" && !result ? getLegalMoves(state) : [];
  const placing = humanMoves.some((m) => m.from === null);
  const targets = humanMoves.filter((m) => (placing ? true : m.from === selected));

  function handleClick(i: number) {
    if (humanMoves.length === 0) return;
    const move = targets.find((m) => m.to === i);
    if (move) {
      setSelected(null);
      play(state, move);
    } else if (!placing && state.cells[i] === "human") {
      setSelected(i === selected ? null : i);
    }
  }

  const status = result
    ? null
    : state.turn === "ai"
      ? "Soupeř přemýšlí…"
      : placing
        ? `Polož kámen (${STONES_PER_PLAYER - state.cells.filter((c) => c === "human").length} zbývá)`
        : selected === null
          ? "Vyber svůj kámen a posuň ho po čáře na sousední volné pole"
          : "Vyber cílové pole";

  return (
    <div className="flex flex-col items-center gap-3">
      <GameStatus text={status} detail={`Tah ${state.moveCount} / ${MAX_MOVES}`} />
      <svg viewBox="0 0 240 240" className="h-72 w-72">
        <rect x="4" y="4" width="232" height="232" rx="6" className="fill-roman-stone-dark/20" />
        {BOARD_LINES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={point(a).x}
            y1={point(a).y}
            x2={point(b).x}
            y2={point(b).y}
            className="stroke-roman-stone/40"
            strokeWidth="2"
          />
        ))}
        {state.cells.map((cell, i) => {
          const { x, y } = point(i);
          const isTarget = targets.some((m) => m.to === i);
          const selectable = !placing && cell === "human" && humanMoves.some((m) => m.from === i);
          return (
            <g
              key={i}
              onClick={() => handleClick(i)}
              className={isTarget || selectable ? "cursor-pointer" : ""}
            >
              <circle cx={x} cy={y} r="18" className="fill-transparent" />
              {cell === null && (
                <circle
                  cx={x}
                  cy={y}
                  r={isTarget ? 8 : 4}
                  className={isTarget ? "fill-roman-gold/40" : "fill-roman-stone/40"}
                />
              )}
              {cell !== null && (
                <circle
                  cx={x}
                  cy={y}
                  r="16"
                  strokeWidth="3"
                  className={
                    cell === "human"
                      ? `fill-roman-gold ${selected === i ? "stroke-white" : "stroke-roman-gold/40"}`
                      : "fill-red-800 stroke-red-950"
                  }
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
