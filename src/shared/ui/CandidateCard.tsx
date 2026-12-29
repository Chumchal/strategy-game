import type { ResourceAmounts } from "@/core/types/game";
import { formatResourceAmounts } from "@/shared/utils/format";
import { PRIMARY_BUTTON } from "./buttonClasses";

interface CandidateCardProps {
  name: string;
  label: string;
  description: string;
  // Přesné hodnoty kandidáta, když je popis neuvádí
  details?: string;
  salary: ResourceAmounts;
  // Důvod, proč teď nelze najímat
  blocker: string | null;
  onHire: () => void;
}

// Kandidát na správce, architekta nebo legáta
export function CandidateCard({
  name,
  label,
  description,
  details,
  salary,
  blocker,
  onHire,
}: CandidateCardProps) {
  return (
    <div className="border-roman-stone-dark/50 flex flex-col gap-1 border p-2">
      <span className="text-roman-stone text-sm">{name}</span>
      <span className="text-roman-gold text-xs font-semibold">{label}</span>
      <span className="text-roman-stone/60 text-xs">{description}</span>
      {details && <span className="text-roman-stone/80 text-xs">{details}</span>}
      <span className="text-roman-stone/80 text-xs">
        Plat za minutu {formatResourceAmounts(salary)}
      </span>
      <button
        onClick={onHire}
        disabled={blocker !== null}
        title={blocker ?? undefined}
        aria-label={`Najmout: ${name}`}
        className={`${PRIMARY_BUTTON} mt-auto`}
      >
        Najmout
      </button>
    </div>
  );
}
