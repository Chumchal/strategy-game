"use client";

import { useMemo } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import { SidebarFlyout, SidebarFlyoutHeader } from "@/shared/layout/SidebarFlyout";

const FLYOUT_WIDTH = 320;

export function EventLogPanel({
  onClose,
  onOpenMessage,
}: {
  onClose: () => void;
  onOpenMessage: (id: string) => void;
}) {
  const { gameState, deleteMessage, deleteReadMessages } = useGame();
  const messages = useMemo(() => gameState?.messages ?? [], [gameState?.messages]);
  // Uložené, protože otevření detailu panel zavře
  const [unreadOnly, setUnreadOnly] = useLocalStorage<boolean>("messages-unread-only", false);
  const visibleMessages = unreadOnly ? messages.filter((m) => !m.read) : messages;
  const hasRead = messages.some((m) => m.read);

  function openDetail(id: string) {
    onOpenMessage(id);
    onClose();
  }

  return (
    <SidebarFlyout width={FLYOUT_WIDTH} onClose={onClose}>
      <SidebarFlyoutHeader title="Zprávy" onClose={onClose} />
      {messages.length > 0 && (
        <div className="border-roman-stone-dark/30 flex items-center justify-between gap-2 border-b px-4 py-2 text-xs">
          <label className="text-roman-stone/80 flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
              className="accent-roman-gold"
            />
            Jen nepřečtené
          </label>
          <button
            onClick={deleteReadMessages}
            disabled={!hasRead}
            className="text-roman-stone/60 enabled:hover:text-roman-stone border-roman-stone-dark/40 enabled:hover:border-roman-stone/40 border px-1.5 py-0.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Smazat přečtené
          </button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {visibleMessages.length === 0 ? (
          <p className="text-roman-stone/40 text-sm">
            {messages.length === 0 ? "Žádné zprávy" : "Žádné nepřečtené zprávy"}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {visibleMessages.map((msg) => (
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
