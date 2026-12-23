"use client";

import { useEffect, useRef, useState } from "react";
import type { GameMessage } from "@/core/types/game";

/**
 * Drží id otevřené zprávy a sám otevře nově přidanou nepřečtenou zprávu s autoOpen.
 * @param {GameMessage[]} messages - Všechny zprávy hráče.
 * @returns {Array} - Dvojice [id otevřené zprávy nebo null, funkce pro otevření či zavření].
 */
export function useOpenMessage(messages: GameMessage[] | undefined) {
  const [openMessageId, setOpenMessageId] = useState<string | null>(null);
  const knownIdsRef = useRef(new Set<string>());

  useEffect(() => {
    const current = messages ?? [];
    const knownIds = knownIdsRef.current;
    const newMessage = current.findLast((m) => !knownIds.has(m.id) && m.autoOpen && !m.read);
    knownIdsRef.current = new Set(current.map((m) => m.id));
    if (newMessage) setOpenMessageId(newMessage.id);
  }, [messages]);

  return [openMessageId, setOpenMessageId] as const;
}
