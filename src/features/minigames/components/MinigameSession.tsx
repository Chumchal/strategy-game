"use client";

import { useState } from "react";
import { useMinigameSession } from "../hooks/useMinigames";
import type { MinigameOutcome, MinigameStatus } from "../types";
import { formatCooldown } from "../utils/formatCooldown";
import { ResourceAmountList } from "./RewardSummary";
import { StakeSelector } from "./StakeSelector";

interface MinigameSessionProps {
  status: MinigameStatus;
  onBack: () => void;
}

const OUTCOME_TEXT: Record<MinigameOutcome, { title: string; className: string }> = {
  win: { title: "Vítězství!", className: "text-green-400" },
  draw: { title: "Remíza", className: "text-roman-stone" },
  loss: { title: "Porážka", className: "text-red-400" },
};

const MENU_BUTTON =
  "border-roman-stone-dark/50 text-roman-stone/70 hover:border-roman-gold/60 hover:text-roman-gold border px-3 py-1.5 text-sm transition-colors";
const PRIMARY_BUTTON =
  "border-roman-gold bg-roman-gold/20 text-roman-gold hover:bg-roman-gold/30 border-2 px-5 py-2 text-sm font-semibold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40";

/**
 * Obrazovka jedné minihry: pravidla, výběr sázky, deska a výsledek. Deska dostává jen
 * onFinish; sázku a odměnu vyřizuje useMinigameSession.
 * @param {MinigameSessionProps} props - Stav minihry pro vybrané sídlo a návrat na přehled.
 * @returns {JSX.Element} - Obrazovka partie.
 */
export function MinigameSession({ status, onBack }: MinigameSessionProps) {
  const { definition, rules, unlocked, cooldownRemaining } = status;
  const session = useMinigameSession(definition.id);
  const [stake, setStake] = useState(rules.stake.min);
  // Klíč desky: nová partie = nově připojená deska s výchozím stavem
  const [boardKey, setBoardKey] = useState(0);

  const { min, max } = session.stakeLimits;
  const clampedStake = Math.min(Math.max(stake, min), max);
  const canStart = unlocked && cooldownRemaining === 0 && !session.playing;
  const Board = definition.Board;

  function startGame() {
    setBoardKey((k) => k + 1);
    session.start(clampedStake);
  }

  return (
    <div className="flex flex-1 gap-6 overflow-hidden p-5">
      {/* Pravidla a odměny */}
      <aside className="bg-roman-dark-lighter border-roman-stone-dark/40 flex w-80 shrink-0 flex-col gap-4 overflow-y-auto rounded-lg border p-4">
        <div>
          <h2 className="text-roman-gold text-lg font-semibold tracking-wide">{definition.name}</h2>
          <p className="text-roman-stone/50 mt-1 text-xs italic">{definition.origin}</p>
        </div>
        <ul className="text-roman-stone/80 flex list-disc flex-col gap-1.5 pl-4 text-sm">
          {definition.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <div className="border-roman-stone-dark/30 flex flex-col gap-1 border-t pt-3 text-xs">
          <div className="flex justify-between">
            <span className="text-roman-stone/50">Odměna za výhru</span>
            <ResourceAmountList amounts={rules.reward.win} />
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/50">Odměna za remízu</span>
            <ResourceAmountList amounts={rules.reward.draw} />
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/50">Pauza mezi partiemi</span>
            <span className="text-roman-stone/80">{formatCooldown(rules.cooldownSeconds)}</span>
          </div>
        </div>
        <button type="button" onClick={onBack} className={`${MENU_BUTTON} mt-auto`}>
          {session.playing ? "Vzdát a zpět na přehled" : "Zpět na přehled"}
        </button>
      </aside>

      {/* Partie */}
      <section className="flex flex-1 flex-col items-center gap-5 overflow-y-auto">
        {/* Výsledek dohrané partie */}
        {session.finished && (
          <div className="bg-roman-dark-lighter border-roman-gold/30 flex w-full max-w-md flex-col items-center gap-2 rounded-lg border p-4">
            <span
              className={`text-xl font-bold ${OUTCOME_TEXT[session.finished.outcome].className}`}
            >
              {OUTCOME_TEXT[session.finished.outcome].title}
            </span>
            <span className="text-roman-stone/70 text-sm">
              Získáváš: <ResourceAmountList amounts={session.finished.reward} />
            </span>
          </div>
        )}

        {/* Výběr sázky a start */}
        {!session.playing && (
          <div className="bg-roman-dark-lighter border-roman-stone-dark/40 flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
            <StakeSelector
              resource={session.resource}
              value={clampedStake}
              min={min}
              max={max}
              available={session.available}
              winMultiplier={rules.stake.winMultiplier}
              onChange={setStake}
            />
            <button
              type="button"
              disabled={!canStart}
              onClick={startGame}
              className={PRIMARY_BUTTON}
            >
              {cooldownRemaining > 0
                ? `Další partie za ${formatCooldown(cooldownRemaining)}`
                : session.finished
                  ? "Hrát znovu"
                  : "Začít partii"}
            </button>
          </div>
        )}

        {session.playing && (
          <p className="text-roman-stone/50 text-xs">
            Odchodem ze stránky partii vzdáváš a sázka propadá.
          </p>
        )}

        {/* Deska; po skončení partie zůstává vidět, ale nereaguje */}
        {(session.playing || session.finished) && boardKey > 0 && (
          <div className={session.playing ? "" : "pointer-events-none opacity-60"}>
            <Board key={boardKey} onFinish={session.finish} />
          </div>
        )}
      </section>
    </div>
  );
}
