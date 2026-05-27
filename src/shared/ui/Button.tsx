"use client";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Button({
  children,
  variant = "primary",
  disabled = false,
  onClick,
  className = "",
}: ButtonProps) {
  const base =
    "px-8 py-3 text-lg font-semibold tracking-wide border-2 transition-colors duration-200 cursor-pointer";

  const variants = {
    primary:
      "bg-roman-gold/20 border-roman-gold text-roman-gold hover:bg-roman-gold/30",
    secondary:
      "bg-roman-stone-dark/20 border-roman-stone-dark text-roman-stone hover:bg-roman-stone-dark/30",
  };

  const disabledStyle =
    "opacity-40 cursor-not-allowed hover:bg-transparent";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${disabled ? disabledStyle : ""} ${className}`}
    >
      {children}
    </button>
  );
}
