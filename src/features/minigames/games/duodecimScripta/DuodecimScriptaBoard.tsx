"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { MinigameBoardProps } from "../../types";
import { ActionButton } from "../ActionButton";
import { GameStatus } from "../GameStatus";
import {
  applyMove,
  chooseAiMove,
  countAt,
  createInitialState,
  getLegalMoves,
  getTarget,
  getWinner,
  HOME,
  passTurn,
  rollDice,
  STONE_COUNT,
  TRACK_LENGTH,
  WAITING,
} from "./engine";
import type { DSMove, DSPlayer, DSState } from "./engine";

const AI_DELAY_MS = 650;
const ROW_LENGTH = 12;
const ROWS = Array.from({ length: TRACK_LENGTH / ROW_LENGTH }, (_, r) =>
  Array.from({ length: ROW_LENGTH }, (_, c) => r * ROW_LENGTH + c)
);

const STONE_CLASS: Record<DSPlayer, string> = {
  human: "bg-roman-gold border-roman-gold/40",
  ai: "bg-red-800 border-red-950",
};

// Kameny obou hráčů na jednom poli
function Stones({ human, ai }: { human: number; ai: number }) {
  return (
    <div className="flex flex-wrap justify-center gap-0.5">
      {Array.from({ length: human }, (_, i) => (
        <span key={`h${i}`} className={`h-2.5 w-2.5 rounded-full border ${STONE_CLASS.human}`} />
      ))}
      {Array.from({ length: ai }, (_, i) => (
        <span key={`a${i}`} className={`h-2.5 w-2.5 rounded-full border ${STONE_CLASS.ai}`} />
      ))}
    </div>
  );
}

// Odkladiště kamenů mimo dráhu (start nebo cíl); start hráče lze vybrat jako zdroj tahu
function Pile({
  label,
  player,
  count,
  active,
  onClick,
}: {
  label: string;
  player: DSPlayer;
  count: number;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      className={`flex min-w-24 flex-col items-center gap-1 rounded border px-2 py-1 text-[10px] ${
        active ? "border-roman-gold bg-roman-gold/10 cursor-pointer" : "border-roman-stone-dark/40"
      }`}
    >
      <span className="text-roman-stone/60">{label}</span>
      <Stones human={player === "human" ? count : 0} ai={player === "ai" ? count : 0} />
    </button>
  );
}

export function DuodecimScriptaBoard({ onFinish }: MinigameBoardProps) {
  const [state, setState] = useState<DSState>(createInitialState);
  const [selectedDie, setSelectedDie] = useState<number | null>(null);
  const winner = getWinner(state);
  const legalMoves = getLegalMoves(state);
  const { human, ai } = state.stones;

  // Po tahu: vyhodnotí konec partie, nebo předá tah, když už nelze táhnout
  function commit(next: DSState) {
    const nextWinner = getWinner(next);
    if (nextWinner) {
      setState(next);
      onFinish(nextWinner === "human" ? "win" : "loss");
      return;
    }
    setState(getLegalMoves(next).length === 0 ? passTurn(next) : next);
  }

  // ---- Tah AI: hod, pak jeden tah za druhým s prodlevou ----
  const advanceAi = useEffectEvent(() => {
    if (state.dice.length === 0) {
      setState({ ...state, dice: rollDice() });
      return;
    }
    const move = chooseAiMove(state);
    if (move) commit(applyMove(state, move));
    else setState(passTurn(state));
  });

  useEffect(() => {
    if (state.turn !== "ai" || winner) return;
    const timeout = setTimeout(advanceAi, AI_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [state, winner]);

  const humanTurn = state.turn === "human" && !winner;
  const rolled = humanTurn && state.dice.length > 0;
  const activeDie =
    selectedDie !== null && state.dice.includes(selectedDie)
      ? selectedDie
      : (legalMoves[0]?.die ?? null);
  const sources = rolled ? legalMoves.filter((m) => m.die === activeDie).map((m) => m.from) : [];

  function moveFrom(from: number) {
    if (activeDie === null || !sources.includes(from)) return;
    const move: DSMove = { from, die: activeDie };
    setSelectedDie(null);
    commit(applyMove(state, move));
  }

  const status = winner
    ? null
    : !humanTurn
      ? "Soupeř táhne…"
      : !rolled
        ? "Hoď třemi kostkami"
        : legalMoves.length === 0
          ? "S touto kombinací nelze táhnout"
          : "Vyber kostku a pak pole s kamenem, který posuneš";

  const targetPreview =
    sources.length > 0 && activeDie !== null
      ? new Set(sources.map((from) => getTarget(state, { from, die: activeDie })))
      : new Set<number | null>();

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <GameStatus
        text={status}
        detail={`Vyvedeno: ty ${countAt(human, HOME)}/${STONE_COUNT} · soupeř ${countAt(ai, HOME)}/${STONE_COUNT}`}
      />

      {/* Start obou hráčů */}
      <div className="flex justify-between gap-2">
        <Pile
          label="Tvůj start"
          player="human"
          count={countAt(human, WAITING)}
          active={sources.includes(WAITING)}
          onClick={sources.includes(WAITING) ? () => moveFrom(WAITING) : undefined}
        />
        <Pile label="Start soupeře" player="ai" count={countAt(ai, WAITING)} />
      </div>

      {/* Dráha 3×12 polí; v poslední řadě se smí vyvádět */}
      <div className="flex flex-col gap-1.5">
        {ROWS.map((row, r) => (
          <div key={r} className="grid grid-cols-12 gap-1">
            {row.map((pos) => {
              const isSource = sources.includes(pos);
              const isTarget = targetPreview.has(pos);
              return (
                <button
                  key={pos}
                  type="button"
                  disabled={!isSource}
                  onClick={() => moveFrom(pos)}
                  title={`Pole ${pos + 1}`}
                  className={`flex h-12 flex-col items-center justify-between rounded border px-0.5 py-1 ${
                    isSource
                      ? "border-roman-gold bg-roman-gold/10 cursor-pointer"
                      : isTarget
                        ? "border-roman-gold/40 border-dashed"
                        : r === ROWS.length - 1
                          ? "border-roman-stone-dark/50 bg-roman-stone-dark/20"
                          : "border-roman-stone-dark/30 bg-roman-stone-dark/10"
                  }`}
                >
                  <span className="text-roman-stone/30 text-[9px] leading-none">{pos + 1}</span>
                  <Stones human={countAt(human, pos)} ai={countAt(ai, pos)} />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Cíl obou hráčů */}
      <div className="flex justify-between gap-2">
        <Pile label="Tvůj cíl" player="human" count={countAt(human, HOME)} />
        <Pile label="Cíl soupeře" player="ai" count={countAt(ai, HOME)} />
      </div>

      {/* Kostky a ovládání */}
      <div className="flex items-center justify-center gap-3">
        {state.dice.map((die, i) => (
          <button
            key={i}
            type="button"
            disabled={!rolled}
            onClick={() => setSelectedDie(die)}
            className={`flex h-9 w-9 items-center justify-center rounded border-2 text-base font-bold ${
              state.turn === "ai"
                ? "border-red-950 bg-red-900/60 text-red-100"
                : die === activeDie
                  ? "bg-roman-parchment text-roman-dark border-white"
                  : "border-roman-gold/50 bg-roman-parchment/70 text-roman-dark"
            }`}
          >
            {die}
          </button>
        ))}
        {humanTurn && !rolled && (
          <ActionButton onClick={() => setState({ ...state, dice: rollDice() })}>
            Hodit kostkami
          </ActionButton>
        )}
        {rolled && legalMoves.length === 0 && (
          <ActionButton onClick={() => setState(passTurn(state))}>Předat tah</ActionButton>
        )}
      </div>
    </div>
  );
}
