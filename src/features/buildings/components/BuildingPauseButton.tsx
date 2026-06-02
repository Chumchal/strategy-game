"use client";

interface BuildingPauseButtonProps {
  paused: boolean;
  onToggle: () => void;
}

export function BuildingPauseButton({ paused, onToggle }: BuildingPauseButtonProps) {
  return (
    <button
      onClick={onToggle}
      className={`w-full text-xs px-2 py-1.5 border transition-colors rounded ${
        paused
          ? "border-amber-700/60 text-amber-400/80 bg-amber-950/30 hover:bg-amber-950/50"
          : "border-roman-stone-dark/40 text-roman-stone/50 hover:text-roman-stone/80"
      }`}
    >
      {paused ? "Obnovit" : "Pozastavit"}
    </button>
  );
}
