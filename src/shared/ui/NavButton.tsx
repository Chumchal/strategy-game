"use client";

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  title: string;
  isActive?: boolean;
  // Vzhled neaktivního tlačítka, pokud se má lišit od výchozího
  idleClassName?: string;
  onClick: () => void;
  // Číselné odznaky
  children?: React.ReactNode;
}

const ACTIVE_CLASS = "border-roman-gold/60 text-roman-gold bg-roman-gold/10";
const IDLE_CLASS =
  "border-roman-stone-dark/40 text-roman-stone/60 hover:border-roman-gold/40 hover:text-roman-gold/80 hover:bg-roman-stone/5";

// Tlačítko postranního panelu s ikonou, popiskem a volitelnými odznaky
export function NavButton({
  icon,
  label,
  title,
  isActive = false,
  idleClassName = IDLE_CLASS,
  onClick,
  children,
}: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`relative flex flex-1 flex-col items-center gap-1 border py-2 text-xs transition-colors ${
        isActive ? ACTIVE_CLASS : idleClassName
      }`}
    >
      {icon}
      <span>{label}</span>
      {children}
    </button>
  );
}

// Číselný odznak v rohu tlačítka
export function CountBadge({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`absolute -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] leading-none text-white ${className}`}
    >
      {children}
    </span>
  );
}

// Obrysová ikona navigačního tlačítka
export function NavIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {children}
    </svg>
  );
}

// Cesta obrysové ikony se zaoblenými konci
export function NavIconPath({ d }: { d: string }) {
  return <path strokeLinecap="round" strokeLinejoin="round" d={d} />;
}
