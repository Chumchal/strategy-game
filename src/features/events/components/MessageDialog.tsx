"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getMediaSrc } from "@/features/events/utils/messageUtils";

interface MessageDialogProps {
  messageId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

// Detail zprávy s přechodem na sousední zprávy; zobrazenou zprávu určuje rodič přes messageId
export function MessageDialog({ messageId, onSelect, onClose }: MessageDialogProps) {
  const { gameState, markMessageRead, deleteMessage } = useGame();
  // Adresa obrázku, který se nepodařilo načíst
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const messages = gameState?.messages ?? [];
  const currentIndex = messages.findIndex((m) => m.id === messageId);
  const currentMessage = messages[currentIndex];
  const prevMessage = messages[currentIndex - 1];
  const nextMessage = messages[currentIndex + 1];

  useEffect(() => {
    if (currentMessage?.id && !currentMessage.read) {
      markMessageRead(currentMessage.id);
    }
  }, [currentMessage?.id, markMessageRead, currentMessage?.read]);

  if (!currentMessage) return null;

  const media = getMediaSrc(currentMessage);
  const imgError = failedSrc === media.src;

  const isDefaultOverlay =
    media.type === "image" &&
    (!currentMessage.image || currentMessage.image === "message.png" || imgError);

  // Po smazání se zobrazí následující zpráva, u poslední předchozí
  const handleDelete = () => {
    const neighbor = nextMessage ?? prevMessage;
    deleteMessage(currentMessage.id);
    if (neighbor) onSelect(neighbor.id);
    else onClose();
  };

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
                setFailedSrc(media.src);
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
            onClick={() => onSelect(prevMessage.id)}
            disabled={!prevMessage}
            className="border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-30"
          >
            ←
          </button>
          <span className="text-roman-stone/40 flex-1 text-center text-xs">
            {currentIndex + 1} / {messages.length}
          </span>
          <button
            onClick={() => onSelect(nextMessage.id)}
            disabled={!nextMessage}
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
