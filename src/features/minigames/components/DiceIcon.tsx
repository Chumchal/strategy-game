// Ikona miniher: kostka se třemi oky
export function DiceIcon({ className = "h-5 w-5 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" className={className}>
      <rect x="2" y="2" width="12" height="12" rx="2.5" strokeWidth="1.25" />
      <circle cx="5.25" cy="5.25" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.75" cy="10.75" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
