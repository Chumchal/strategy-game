interface MissingRequirementsProps {
  reasons: string[];
  className?: string;
}

// Červený výpis nesplněných podmínek pro stavbu nebo vylepšení budovy
export function MissingRequirements({
  reasons,
  className = "text-[10px]",
}: MissingRequirementsProps) {
  if (reasons.length === 0) return null;

  return (
    <div className="flex flex-col gap-0.5">
      {reasons.map((reason) => (
        <span key={reason} className={`${className} leading-tight text-red-400/70`}>
          {reason}
        </span>
      ))}
    </div>
  );
}
