// Tlačítko ovládání partie pod deskou minihry
export function ActionButton({
  children,
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="border-roman-gold/60 text-roman-gold hover:bg-roman-gold/15 border px-4 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
