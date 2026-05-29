"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getMediaSrc } from "@/features/events/utils/messageUtils";

interface MessageDialogProps {
  initialMessageId: string;
  onClose: () => void;
}

export function MessageDialog({ initialMessageId, onClose }: MessageDialogProps) {
  const { gameState, markMessageRead, deleteMessage } = useGame();
  const messages = useMemo(() => gameState?.messages ?? [], [gameState?.messages]);

  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.max(0, messages.findIndex((m) => m.id === initialMessageId))
  );

  // Bezpečný index — vždy v rozsahu, žádný fallback na náhodnou zprávu
  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, messages.length - 1));
  const currentMessage = messages.length > 0 ? messages[safeIndex] : null;

  useEffect(() => {
    if (currentMessage?.id && !currentMessage.read) {
      markMessageRead(currentMessage.id);
    }
  }, [currentMessage?.id, markMessageRead, currentMessage?.read]);

  if (!currentMessage) return null;

  const media = getMediaSrc(currentMessage);
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < messages.length - 1;

  const handleDelete = useCallback(() => {
    const newLength = messages.length - 1;
    deleteMessage(messages[safeIndex].id);
    if (newLength === 0) {
      onClose();
    } else {
      setCurrentIndex((i) => Math.min(i, newLength - 1));
    }
  }, [messages, safeIndex, deleteMessage, onClose]);

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 animate-dialog-in"
      onClick={onClose}
    >
      <div
        className="relative bg-roman-dark-lighter border border-roman-stone-dark/40 w-full max-w-lg mx-4 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {media.type === "video" ? (
          <video
            key={media.src}
            className="w-full aspect-video object-cover bg-black"
            autoPlay
            muted
            // loop
            onError={(e) => {
              (e.target as HTMLVideoElement).src = media.fallback;
            }}
          >
            <source src={media.src} />
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={media.src}
            src={media.src}
            alt={currentMessage.title}
            className="w-full aspect-video object-contain bg-roman-dark"
            onError={(e) => {
              (e.target as HTMLImageElement).src = media.fallback;
            }}
          />
        )}

        <div className="p-6 flex flex-col gap-3">
          <h2 className="text-roman-stone text-xl font-semibold">{currentMessage.title}</h2>
          <p className="text-roman-stone/70 text-sm leading-relaxed">{currentMessage.text}</p>
        </div>

        <div className="px-6 pb-5 flex items-center gap-2">
          <button
            onClick={() => setCurrentIndex(safeIndex - 1)}
            disabled={!hasPrev}
            className="px-3 py-1 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            ←
          </button>
          <span className="text-roman-stone/40 text-xs flex-1 text-center">
            {safeIndex + 1} / {messages.length}
          </span>
          <button
            onClick={() => setCurrentIndex(safeIndex + 1)}
            disabled={!hasNext}
            className="px-3 py-1 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            →
          </button>
          <button
            onClick={handleDelete}
            className="ml-4 px-3 py-1 border border-red-800/40 text-red-400/70 hover:text-red-400 text-sm"
          >
            Smazat
          </button>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-roman-stone-dark hover:text-roman-stone text-xl leading-none w-7 h-7 flex items-center justify-center"
          aria-label="Zavřít"
        >
          ×
        </button>
      </div>
    </div>
  );
}
