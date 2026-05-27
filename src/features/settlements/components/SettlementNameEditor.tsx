"use client";

import { useState, useEffect, useRef } from "react";
import { useGame } from "@/core/contexts/GameContext";

interface Props {
  settlementId: string;
  name: string;
  age: string;
}

export function SettlementNameEditor({ settlementId, name, age }: Props) {
  const { renameSettlement } = useGame();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  function commit() {
    renameSettlement(settlementId, draftName);
    setEditing(false);
  }

  return (
    <div className="flex items-center gap-3">
      {editing ? (
        <input
          ref={inputRef}
          type="text"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            else if (e.key === "Escape") setEditing(false);
          }}
          className="text-roman-gold text-xl font-semibold bg-transparent border-b border-roman-gold/60 focus:border-roman-gold focus:outline-none w-48"
        />
      ) : (
        <button
          onClick={() => { setDraftName(name); setEditing(true); }}
          className="flex items-baseline gap-2 group"
          title="Přejmenovat sídlo"
        >
          <h2 className="text-roman-gold text-xl font-semibold">{name}</h2>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="w-3.5 h-3.5 text-roman-stone/40 group-hover:text-roman-gold/70 transition-colors self-center"
          >
            <path d="M13.488 2.513a1.75 1.75 0 0 0-2.475 0L2.317 11.21a1.75 1.75 0 0 0-.483.912l-.576 3.189a.25.25 0 0 0 .293.293l3.189-.576a1.75 1.75 0 0 0 .912-.483l8.696-8.696a1.75 1.75 0 0 0 0-2.475ZM11.78 3.575a.25.25 0 0 1 .354 0l.292.292a.25.25 0 0 1 0 .354L11.5 5.148l-.646-.646ZM4.159 12.526l-.644.116.116-.644 7.365-7.365.528.528Z"/>
          </svg>
        </button>
      )}
      <span className="text-roman-stone/60">({age})</span>
    </div>
  );
}
