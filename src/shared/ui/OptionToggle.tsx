interface OptionToggleProps {
  label: string;
  title?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

// Zaškrtávací volba s popiskem
export function OptionToggle({
  label,
  title,
  checked,
  disabled = false,
  onChange,
}: OptionToggleProps) {
  return (
    <label
      title={title}
      className={`text-roman-stone/80 flex items-center gap-1.5 text-xs ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-roman-gold"
      />
      {label}
    </label>
  );
}
