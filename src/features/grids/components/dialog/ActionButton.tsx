import type { LucideIcon } from "lucide-react";

interface ActionButtonProps {
  icon: LucideIcon;
  title: string;
  // Barevné třídy tlačítka
  className: string;
  onClick: () => void;
}

// Čtvercové tlačítko s ikonou pro akce s budovou
export function ActionButton({ icon: Icon, title, className, onClick }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded border transition-colors ${className}`}
    >
      <Icon size={24} />
    </button>
  );
}
