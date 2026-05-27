interface BuildingActionButtonsProps {
  canMoveToCity: boolean;
  canMoveToMain: boolean;
  onMove: () => void;
  onMoveToCity: () => void;
  onMoveToMain: () => void;
  onRemove: () => void;
}

export function BuildingActionButtons({
  canMoveToCity,
  canMoveToMain,
  onMove,
  onMoveToCity,
  onMoveToMain,
  onRemove,
}: BuildingActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2 pt-1 border-t border-roman-stone-dark/30">
      <button
        onClick={onMove}
        className="flex-1 text-xs px-2 py-1.5 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone/90 hover:border-roman-stone-dark/70 transition-colors rounded"
      >
        Přesunout
      </button>
      {canMoveToCity && (
        <button
          onClick={onMoveToCity}
          className="flex-1 text-xs px-2 py-1.5 border border-roman-gold/30 text-roman-gold/70 hover:text-roman-gold hover:border-roman-gold/60 transition-colors rounded"
        >
          → Centrum
        </button>
      )}
      {canMoveToMain && (
        <button
          onClick={onMoveToMain}
          className="flex-1 text-xs px-2 py-1.5 border border-roman-stone-dark/40 text-roman-stone/60 hover:text-roman-stone/90 hover:border-roman-stone-dark/70 transition-colors rounded"
        >
          → Hlavní mřížka
        </button>
      )}
      <button
        onClick={onRemove}
        className="flex-1 text-xs px-2 py-1.5 border border-red-900/40 text-red-400/70 hover:text-red-400 hover:border-red-900/70 transition-colors rounded"
      >
        Odebrat z mřížky
      </button>
    </div>
  );
}
