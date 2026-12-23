"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { MinigameBoardProps } from "../../types";
import { ActionButton } from "../ActionButton";
import { GameStatus } from "../GameStatus";
import {
  chooseAiRethrow,
  getThrowName,
  MAX_ROUNDS,
  rethrow,
  ROUNDS_TO_WIN,
  scoreThrow,
  throwTali,
} from "./engine";
import type { TaliThrow } from "./engine";

const AI_DELAY_MS = 700;

// Fáze kola: hod hráče, volba přehození, tah AI ve dvou krocích, vyhodnocení
type Phase = "humanThrow" | "humanRethrow" | "aiThrow" | "aiRethrow" | "roundEnd";

// Stav partie Tali
interface TaliState {
  phase: Phase;
  round: number;
  score: { human: number; ai: number };
  human: TaliThrow | null;
  ai: TaliThrow | null;
  selected: number[];
  roundWinner: "human" | "ai" | "tie" | null;
}

const INITIAL_STATE: TaliState = {
  phase: "humanThrow",
  round: 1,
  score: { human: 0, ai: 0 },
  human: null,
  ai: null,
  selected: [],
  roundWinner: null,
};

// Jedna kůstka; vybraná k přehození je zvýrazněná
function Talus({
  value,
  highlighted,
  onClick,
  tone,
}: {
  value: number;
  highlighted?: boolean;
  onClick?: () => void;
  tone: "human" | "ai";
}) {
  const base =
    tone === "human"
      ? "bg-roman-parchment/90 text-roman-dark border-roman-gold/60"
      : "bg-red-900/60 text-red-100 border-red-950";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`flex h-12 w-9 items-center justify-center rounded-[40%] border-2 text-lg font-bold transition-transform ${base} ${
        highlighted ? "-translate-y-1 ring-2 ring-white" : ""
      } ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      {value}
    </button>
  );
}

// Řada kůstek jednoho hráče s popiskem hodu
function ThrowRow({
  label,
  values,
  tone,
  selected = [],
  onToggle,
}: {
  label: string;
  values: TaliThrow | null;
  tone: "human" | "ai";
  selected?: number[];
  onToggle?: (index: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-roman-stone/70 w-16 text-xs">{label}</span>
      <div className="flex gap-2">
        {values
          ? values.map((v, i) => (
              <Talus
                key={i}
                value={v}
                tone={tone}
                highlighted={selected.includes(i)}
                onClick={onToggle && (() => onToggle(i))}
              />
            ))
          : Array.from({ length: 4 }, (_, i) => (
              <span
                key={i}
                className="border-roman-stone-dark/40 h-12 w-9 rounded-[40%] border-2 border-dashed"
              />
            ))}
      </div>
      <span className="text-roman-gold w-20 text-right text-xs">
        {values ? getThrowName(values) : ""}
      </span>
    </div>
  );
}

export function TaliBoard({ onFinish }: MinigameBoardProps) {
  const [state, setState] = useState<TaliState>(INITIAL_STATE);
  const { phase, score, round } = state;
  const finished = score.human >= ROUNDS_TO_WIN || score.ai >= ROUNDS_TO_WIN;

  // ---- Tah AI: hod, pak případné přehození a vyhodnocení kola ----
  const advanceAi = useEffectEvent(() => {
    if (state.phase === "aiThrow") {
      setState({ ...state, ai: throwTali(), phase: "aiRethrow" });
      return;
    }
    if (state.phase !== "aiRethrow" || !state.ai || !state.human) return;

    const ai = rethrow(state.ai, chooseAiRethrow(state.ai));
    const diff = scoreThrow(state.human) - scoreThrow(ai);
    const roundWinner = diff > 0 ? "human" : diff < 0 ? "ai" : "tie";
    const nextScore = {
      human: state.score.human + (roundWinner === "human" ? 1 : 0),
      ai: state.score.ai + (roundWinner === "ai" ? 1 : 0),
    };
    setState({ ...state, ai, score: nextScore, roundWinner, phase: "roundEnd" });

    // Konec partie: někdo získal potřebný počet kol, nebo došla kola
    if (nextScore.human >= ROUNDS_TO_WIN) onFinish("win");
    else if (nextScore.ai >= ROUNDS_TO_WIN) onFinish("loss");
    else if (state.round >= MAX_ROUNDS)
      onFinish(
        nextScore.human > nextScore.ai ? "win" : nextScore.human < nextScore.ai ? "loss" : "draw"
      );
  });

  useEffect(() => {
    if (phase !== "aiThrow" && phase !== "aiRethrow") return;
    const timeout = setTimeout(advanceAi, AI_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [phase]);

  const gameOver = finished || (phase === "roundEnd" && round >= MAX_ROUNDS);

  function toggleSelected(index: number) {
    setState((s) => ({
      ...s,
      selected: s.selected.includes(index)
        ? s.selected.filter((i) => i !== index)
        : [...s.selected, index],
    }));
  }

  const status =
    phase === "humanThrow"
      ? "Hoď kůstkami"
      : phase === "humanRethrow"
        ? "Vyber kůstky k přehození, nebo hod ponech"
        : phase === "roundEnd"
          ? state.roundWinner === "human"
            ? "Kolo vyhráváš"
            : state.roundWinner === "ai"
              ? "Kolo vyhrává soupeř"
              : "Kolo je nerozhodné"
          : "Soupeř hází…";

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <GameStatus
        text={gameOver ? null : status}
        detail={`Kolo ${round} · Ty ${score.human} : ${score.ai} soupeř`}
      />

      {/* Hody obou hráčů */}
      <div className="bg-roman-stone-dark/15 flex flex-col gap-3 rounded-lg p-4">
        <ThrowRow label="Soupeř" values={state.ai} tone="ai" />
        <ThrowRow
          label="Ty"
          values={state.human}
          tone="human"
          selected={state.selected}
          onToggle={phase === "humanRethrow" ? toggleSelected : undefined}
        />
      </div>

      {/* Ovládání */}
      <div className="flex justify-center gap-2">
        {phase === "humanThrow" && (
          <ActionButton
            onClick={() =>
              setState({ ...state, human: throwTali(), ai: null, phase: "humanRethrow" })
            }
          >
            Hodit
          </ActionButton>
        )}
        {phase === "humanRethrow" && state.human && (
          <>
            <ActionButton
              disabled={state.selected.length === 0}
              onClick={() =>
                setState({
                  ...state,
                  human: rethrow(state.human!, state.selected),
                  selected: [],
                  phase: "aiThrow",
                })
              }
            >
              Přehodit vybrané ({state.selected.length})
            </ActionButton>
            <ActionButton onClick={() => setState({ ...state, selected: [], phase: "aiThrow" })}>
              Ponechat
            </ActionButton>
          </>
        )}
        {phase === "roundEnd" && !gameOver && (
          <ActionButton
            onClick={() =>
              setState({
                ...state,
                round: round + 1,
                human: null,
                ai: null,
                roundWinner: null,
                phase: "humanThrow",
              })
            }
          >
            Další kolo
          </ActionButton>
        )}
      </div>
    </div>
  );
}
