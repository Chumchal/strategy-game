import type { ConditionDetail } from "../types";

// Řádek podmínky s aktuálním plněním
export function ConditionRow({ detail }: { detail: ConditionDetail }) {
  const { label, current, required, met } = detail;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={met ? "text-green-400" : "text-roman-stone/50"}>{met ? "✓" : "✗"}</span>
      <span className="text-roman-stone/70 flex-1 truncate">{label}</span>
      <span className={met ? "text-green-400" : "text-roman-stone/60"}>
        {Math.floor(current)}/{required}
      </span>
    </div>
  );
}

export function ConditionList({ details }: { details: ConditionDetail[] }) {
  return details.map((detail, i) => <ConditionRow key={i} detail={detail} />);
}
