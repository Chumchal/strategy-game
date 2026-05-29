"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { MessageDialog } from "./MessageDialog";

export function EventLogPanel() {
  const { gameState, deleteMessage } = useGame();
  const messages = useMemo(() => gameState?.messages ?? [], [gameState?.messages]);
  const unreadCount = messages.filter((m) => !m.read).length;

  const [isExpanded, setIsExpanded] = useState(false);
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const knownMessageIdsRef = useRef(new Set<string>());

  // Auto-otevření dialogu při přidání nové nepřečtené zprávy s autoOpen === true
  useEffect(() => {
    const knownIds = knownMessageIdsRef.current;
    const newAutoOpen = messages.findLast((m) => !knownIds.has(m.id) && m.autoOpen && !m.read);
    knownMessageIdsRef.current = new Set(messages.map((m) => m.id));
    if (newAutoOpen) {
      setOpenMessageId(newAutoOpen.id);
    }
  }, [messages]);

  const handleClose = useCallback(() => setOpenMessageId(null), []);

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (
      btnRef.current?.contains(e.target as Node) ||
      panelRef.current?.contains(e.target as Node)
    ) {
      return;
    }
    setIsExpanded(false);
  }, [setIsExpanded]);

  useEffect(() => {
    if (isExpanded) {
      document.addEventListener("mousedown", handleOutsideClick);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isExpanded, handleOutsideClick]);

  function openDetail(id: string) {
    setOpenMessageId(id);
    setIsExpanded(false);
  }

  const dialogVisible = openMessageId !== null && messages.length > 0;

  return (
    <>
      {dialogVisible && (
        <MessageDialog
          initialMessageId={openMessageId!}
          onClose={handleClose}
        />
      )}
      {isExpanded && (
        <div
          ref={panelRef}
          className="fixed bottom-14 right-4 z-50 w-80 bg-roman-dark-lighter border border-roman-stone-dark/40 p-4 flex flex-col gap-3"
        >
          <h3 className="text-roman-stone text-xs uppercase tracking-wider">Zprávy</h3>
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
      )}
      <button
        ref={btnRef}
        onClick={() => setIsExpanded((v) => !v)}
        className={`fixed bottom-4 right-4 z-50 w-9 h-9 rounded-lg border flex items-center justify-center ${
          unreadCount > 0
            ? "bg-green-900/80 border-green-600/40 text-green-400"
            : "bg-roman-dark-lighter border-roman-stone-dark/40 text-roman-stone/40"
        }`}
        aria-label="Zprávy"
      >
        ✉
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-green-600 text-white text-[10px] flex items-center justify-center leading-none">
            {unreadCount}
          </span>
        )}
      </button>
    </>
  );
}
