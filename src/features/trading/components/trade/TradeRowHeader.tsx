import { formatWholeNumber } from "@/shared/utils/format";

interface TradeRowHeaderProps {
  label: string;
  stock: number;
  silver: number;
  // Kurzy prodeje a nákupu; bez uvedení se nezobrazí
  rates?: { sell: string; buy: string };
}

// Hlavička řádku obchodu: surovina | kurz | stříbro
export function TradeRowHeader({ label, stock, silver, rates }: TradeRowHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <span className="text-roman-gold text-sm font-semibold">{label}</span>
        <span className="text-roman-stone/50 ml-2 text-xs">{formatWholeNumber(stock)}</span>
      </div>
      {rates && (
        <div className="text-roman-stone/30 shrink-0 text-center text-xs">
          <div>prodej {rates.sell}</div>
          <div>nákup {rates.buy}</div>
        </div>
      )}
      <div className="text-roman-stone/40 text-right text-xs">
        <div>Stříbro</div>
        <div>{formatWholeNumber(silver)}</div>
      </div>
    </div>
  );
}
