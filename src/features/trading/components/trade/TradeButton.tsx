import type { TradeDirection } from "../../types";

const DIRECTION_CLASSES: Record<TradeDirection, string> = {
  sell: "border border-red-900/30 bg-red-950/40 hover:border-red-700/50 hover:bg-red-900/50 disabled:cursor-not-allowed disabled:hover:border-red-900/30 disabled:hover:bg-red-950/40",
  buy: "border border-amber-800/30 bg-amber-950/30 hover:border-amber-600/50 hover:bg-amber-900/40 disabled:cursor-not-allowed disabled:hover:border-amber-800/30 disabled:hover:bg-amber-950/30",
};

interface TradeButtonProps {
  direction: TradeDirection | null;
  // Obchodované množství a název suroviny tak, jak se mají zobrazit
  amount: string;
  unit: string;
  silver: number;
  disabled: boolean;
  onClick: () => void;
}

// Náhled obchodu — kliknutím obchod provede
export function TradeButton({
  direction,
  amount,
  unit,
  silver,
  disabled,
  onClick,
}: TradeButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-10 w-full items-center justify-center rounded-sm px-3 py-2 text-center text-sm transition-colors ${
        direction
          ? DIRECTION_CLASSES[direction]
          : "bg-roman-dark/30 border-roman-stone-dark/20 cursor-default border"
      }`}
    >
      {direction === "sell" && (
        <span className="text-roman-stone/80">
          Prodáte <span className="font-semibold text-red-400">{amount}</span> {unit} &rarr; získáte{" "}
          <span className="text-roman-gold font-semibold">{silver}</span> stříbra
        </span>
      )}
      {direction === "buy" && (
        <span className="text-roman-stone/80">
          Koupíte <span className="text-roman-gold font-semibold">{amount}</span> {unit} &rarr;
          zaplatíte <span className="font-semibold text-amber-400">{silver}</span> stříbra
        </span>
      )}
      {direction === null && (
        <span className="text-roman-stone/30 text-xs">Posuňte posuvník pro nákup nebo prodej</span>
      )}
    </button>
  );
}
