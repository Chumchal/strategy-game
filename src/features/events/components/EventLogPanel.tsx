"use client";

import { useMemo } from "react";
import { useGame } from "@/core/contexts/GameContext";

const SIDEBAR_WIDTH = 280;
const HEADER_HEIGHT = 64;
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
    <>

      {/* Backdrop */}
      <div
        className="fixed top-0 right-0 bottom-0 z-40"
        style={{ left: SIDEBAR_WIDTH }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 fixed bottom-0 z-50 flex flex-col border-r shadow-2xl"
        style={{ left: SIDEBAR_WIDTH, width: FLYOUT_WIDTH, top: HEADER_HEIGHT }}
      >
        <div className="border-roman-stone-dark/30 flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-roman-stone text-xs uppercase tracking-wider">Zprávy</h3>
          <button
            onClick={onClose}
            className="text-roman-stone-dark hover:text-roman-stone text-base leading-none"
            aria-label="Zavřít"
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="text-roman-stone/40 text-sm">Žádné zprávy</p>
          ) : (
            <div className="flex flex-col gap-2">
              {messages.map((msg) => (
                <div key={msg.id} className="flex gap-2 items-center">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${msg.read ? "bg-transparent" : "bg-green-400"}`} />
                  <p className={`text-sm flex-1 truncate ${msg.read ? "text-roman-stone/50" : "text-roman-stone font-medium"}`}>
                    {msg.title}
                  </p>
                  <button
                    onClick={() => openDetail(msg.id)}
                    className="text-roman-stone/60 hover:text-roman-stone text-xs px-1.5 py-0.5 border border-roman-stone-dark/40 hover:border-roman-stone/40 shrink-0"
                  >
                    Detail
                  </button>
                  <button
                    onClick={() => deleteMessage(msg.id)}
                    className="text-roman-stone-dark hover:text-roman-stone text-base leading-none px-1 shrink-0"
                    aria-label="Smazat zprávu"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
