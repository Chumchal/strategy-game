"use client";

import { useMemo } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { SidebarFlyout, SidebarFlyoutHeader } from "@/shared/layout/SidebarFlyout";

const FLYOUT_WIDTH = 320;

export function EventLogPanel({
  onClose,
  onOpenMessage,
}: {
  onClose: () => void;
  onOpenMessage: (id: string) => void;
}) {
  const { gameState, deleteMessage } = useGame();
  const messages = useMemo(() => gameState?.messages ?? [], [gameState?.messages]);

  function openDetail(id: string) {
    onOpenMessage(id);
    onClose();
  }

  return (
    <SidebarFlyout width={FLYOUT_WIDTH} onClose={onClose}>
      <SidebarFlyoutHeader title="Zprávy" onClose={onClose} />
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-roman-stone/40 text-sm">Žádné zprávy</p>
        ) : (
          <div className="flex flex-col gap-2">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${msg.read ? "bg-transparent" : "bg-green-400"}`}
                />
                <p
                  className={`flex-1 truncate text-sm ${msg.read ? "text-roman-stone/50" : "text-roman-stone font-medium"}`}
                >
                  {msg.title}
                </p>
                <button
                  onClick={() => openDetail(msg.id)}
                  className="text-roman-stone/60 hover:text-roman-stone border-roman-stone-dark/40 hover:border-roman-stone/40 shrink-0 border px-1.5 py-0.5 text-xs"
                >
                  Detail
                </button>
                <button
                  onClick={() => deleteMessage(msg.id)}
                  className="text-roman-stone-dark hover:text-roman-stone shrink-0 px-1 text-base leading-none"
                  aria-label="Smazat zprávu"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </SidebarFlyout>
  );
}
