"use client";

import { useRouter } from "next/navigation";
import type { GameState } from "@/core/types/game";
import { canCompleteQuest, getQuestsByStatus } from "@/features/quests/utils/questUtils";
import { CountBadge, NavButton, NavIcon, NavIconPath } from "@/shared/ui/NavButton";

export type SidebarPanel = "messages" | "quests";

const BUILDINGS_ICON_PATH =
  "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z";
const MESSAGES_ICON_PATH =
  "M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75";
const QUESTS_ICON_PATH =
  "M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5";

interface SidebarNavProps {
  gameState: GameState;
  activePanel: SidebarPanel | null;
  onTogglePanel: (panel: SidebarPanel) => void;
}

// Horní navigace postranního panelu s počty nepřečtených zpráv a úkolů
export function SidebarNav({ gameState, activePanel, onTogglePanel }: SidebarNavProps) {
  const router = useRouter();

  const unreadCount = (gameState.messages ?? []).filter((m) => !m.read).length;
  const activeQuests = getQuestsByStatus(gameState, "active");
  const readyCount = activeQuests.filter((q) => canCompleteQuest(q.id, gameState)).length;

  return (
    <div className="border-roman-stone-dark/40 flex gap-1.5 border-b p-2">
      <NavButton
        icon={
          <NavIcon>
            <NavIconPath d={BUILDINGS_ICON_PATH} />
          </NavIcon>
        }
        label="Budovy"
        title="Strom budov"
        onClick={() => router.push("/tech-tree")}
      />

      <NavButton
        icon={
          <NavIcon>
            <NavIconPath d={MESSAGES_ICON_PATH} />
          </NavIcon>
        }
        label="Správa"
        title="Správa – zprávy"
        isActive={activePanel === "messages"}
        onClick={() => onTogglePanel("messages")}
      >
        {unreadCount > 0 && (
          <CountBadge className="-right-1 bg-green-600">{unreadCount}</CountBadge>
        )}
      </NavButton>

      <NavButton
        icon={
          <NavIcon>
            <NavIconPath d={QUESTS_ICON_PATH} />
          </NavIcon>
        }
        label="Úkoly"
        title="Úkoly"
        isActive={activePanel === "quests"}
        onClick={() => onTogglePanel("quests")}
      >
        {readyCount > 0 && <CountBadge className="right-2 bg-green-600">{readyCount}</CountBadge>}
        {activeQuests.length > 0 && (
          <CountBadge className="-right-1 bg-amber-600">{activeQuests.length}</CountBadge>
        )}
      </NavButton>
    </div>
  );
}
