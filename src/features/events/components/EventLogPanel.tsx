"use client";

import { useState, useRef, useCallback, useEffect } from "react";

const STARTING_MESSAGES = [
  "Vítej v Římě, občane. Tvé impérium čeká na vybudování.",
  "Základní suroviny jsou zajištěny. Začni budovat svou osadu.",
  "Populace je připravena pracovat. Zadej jim práci.",
];

export function EventLogPanel() {
  const [messages, setMessages] = useState(
    STARTING_MESSAGES.map((text, i) => ({ id: i, text }))
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (
      btnRef.current?.contains(e.target as Node) ||
      panelRef.current?.contains(e.target as Node)
    ) {
      return;
    }
    setIsExpanded(false);
  }, []);

  useEffect(() => {
    if (isExpanded) {
      document.addEventListener("mousedown", handleOutsideClick);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isExpanded, handleOutsideClick]);

  function removeMessage(id: number) {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  const hasMessages = messages.length > 0;

  return (
    <>
      {isExpanded && (
        <div
          ref={panelRef}
          className="fixed bottom-14 right-4 z-50 w-1/3 bg-roman-dark-lighter border border-roman-stone-dark/40 p-4 flex flex-col gap-3"
        >
          <h3 className="text-roman-stone text-xs uppercase tracking-wider">Události</h3>
          <div className="flex flex-col gap-2">
            {messages.map((msg) => (
              <div key={msg.id} className="flex gap-2 items-start">
                <span className="text-roman-stone-dark text-xs mt-0.5">›</span>
                <p className="text-roman-stone/70 text-sm flex-1">{msg.text}</p>
                <button
                  onClick={() => removeMessage(msg.id)}
                  className="text-roman-stone-dark hover:text-roman-stone text-base leading-none mt-0.5 px-1"
                  aria-label="Smazat zprávu"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <button
        ref={btnRef}
        onClick={() => setIsExpanded((v) => !v)}
        className={`fixed bottom-4 right-4 z-50 w-9 h-9 rounded-lg border flex items-center justify-center ${
          hasMessages
            ? "bg-green-900/80 border-green-600/40 text-green-400"
            : "bg-roman-dark-lighter border-roman-stone-dark/40 text-roman-stone/40"
        }`}
        aria-label="Události"
      >
        i
        {hasMessages && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-green-600 text-white text-[10px] flex items-center justify-center leading-none">
            {messages.length}
          </span>
        )}
      </button>
    </>
  );
}
