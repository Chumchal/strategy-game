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
    Math.max(
      0,
      messages.findIndex((m) => m.id === initialMessageId)
    )
  );
  const [imgError, setImgError] = useState(false);

  // Bezpečný index — vždy v rozsahu, žádný fallback na náhodnou zprávu
  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, messages.length - 1));
  const currentMessage = messages.length > 0 ? messages[safeIndex] : null;

  useEffect(() => {
    if (currentMessage?.id && !currentMessage.read) {
      markMessageRead(currentMessage.id);
    }
  }, [currentMessage?.id, markMessageRead, currentMessage?.read]);

  useEffect(() => {
    setImgError(false);
  }, [currentMessage?.id]);

  if (!currentMessage) return null;

  const media = getMediaSrc(currentMessage);
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < messages.length - 1;

  const isDefaultOverlay =
    media.type === "image" &&
    (!currentMessage.image || currentMessage.image === "message.png" || imgError);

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
      className="animate-dialog-in fixed inset-0 z-60 flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className="bg-roman-dark-lighter border-roman-stone-dark/40 relative mx-4 flex w-full max-w-lg flex-col overflow-hidden border"
        onClick={(e) => e.stopPropagation()}
      >
        {media.type === "video" ? (
          <video
            key={media.src}
            className="aspect-video w-full bg-black object-cover"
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
          <div className="relative aspect-video w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={media.src}
              src={media.src}
              alt={currentMessage.title}
              className="bg-roman-dark h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = media.fallback;
                setImgError(true);
              }}
            />
            {isDefaultOverlay && (
              <div className="py-auto absolute top-20 left-5 flex flex-col justify-end gap-2 px-6 pr-20">
                {/* <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/85 via-black/50 to-transparent px-6 pt-10 pb-36"> */}
                <h2
                  className="text-roman-dark line-clamp-1 text-3xl leading-tight underline underline-offset-3 drop-shadow-lg"
                  style={{ fontFamily: "var(--font-dancing-script)" }}
                >
                  {currentMessage.title}
                </h2>
                <p
                  className="text-roman-dark line-clamp-4 text-lg leading-snug drop-shadow-md"
                  style={{ fontFamily: "var(--font-dancing-script)" }}
                >
                  {currentMessage.text}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 p-6">
          <h2 className="text-roman-stone text-xl font-semibold">{currentMessage.title}</h2>
          <p className="text-roman-stone/70 text-sm leading-relaxed">{currentMessage.text}</p>
        </div>

        <div className="flex items-center gap-2 px-6 pb-5">
          <button
            onClick={() => setCurrentIndex(safeIndex - 1)}
            disabled={!hasPrev}
            className="border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-30"
          >
            ←
          </button>
          <span className="text-roman-stone/40 flex-1 text-center text-xs">
            {safeIndex + 1} / {messages.length}
          </span>
          <button
            onClick={() => setCurrentIndex(safeIndex + 1)}
            disabled={!hasNext}
            className="border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-30"
          >
            →
          </button>
          <button
            onClick={handleDelete}
            className="ml-4 border border-red-800/40 px-3 py-1 text-sm text-red-400/70 hover:text-red-400"
          >
            Smazat
          </button>
        </div>

        <button
          onClick={onClose}
          className="text-roman-stone-dark hover:text-roman-stone absolute top-3 right-3 flex h-7 w-7 items-center justify-center text-xl leading-none"
          aria-label="Zavřít"
        >
          ×
        </button>
      </div>
    </div>
  );
}
