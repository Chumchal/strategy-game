import type { GameState } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { RESOURCE_LABELS } from "@/shared/constants/labels";
import type { QuestConfig } from "../types";
import { canCompleteQuest } from "../utils/questUtils";
import { ObjectiveRow } from "./ObjectiveRow";

interface ActiveQuestCardProps {
  quest: QuestConfig;
  gameState: GameState;
  onComplete: (questId: string) => void;
}

export function ActiveQuestCard({ quest, gameState, onComplete }: ActiveQuestCardProps) {
  const ready = canCompleteQuest(quest.id, gameState);
  const rewards = getResourceEntries(quest.reward).filter(([, amount]) => amount > 0);

  return (
    <div className="border-roman-stone-dark/30 flex flex-col gap-2 border p-2.5">
      <div>
        <p className="text-roman-stone text-sm font-medium">{quest.title}</p>
        <p className="text-roman-stone/50 mt-0.5 text-xs">{quest.description}</p>
      </div>
      <div className="flex flex-col gap-1">
        {quest.objectives.map((obj, i) => (
          <ObjectiveRow key={i} obj={obj} gameState={gameState} />
        ))}
      </div>
      {rewards.length > 0 && (
        <div className="text-roman-stone-dark text-xs">
          Odměna: {rewards.map(([key, amount]) => `${amount} ${RESOURCE_LABELS[key]}`).join(", ")}
        </div>
      )}
      <button
        onClick={() => onComplete(quest.id)}
        disabled={!ready}
        className={`mt-0.5 border px-3 py-1 text-xs font-medium transition-colors ${
          ready
            ? "bg-roman-gold/20 border-roman-gold/60 text-roman-gold hover:bg-roman-gold/30 cursor-pointer"
            : "bg-roman-dark border-roman-stone-dark/20 text-roman-stone-dark cursor-not-allowed"
        }`}
      >
        Dokončit a získat odměnu
      </button>
    </div>
  );
}
