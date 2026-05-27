"use client";

interface RadioGroupProps<T extends string | number> {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}

export function RadioGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: RadioGroupProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-roman-parchment">{label}</span>
      <div className="flex gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`px-4 py-2 border-2 text-sm font-semibold transition-colors duration-200 cursor-pointer ${
              value === option.value
                ? "border-roman-gold bg-roman-gold/20 text-roman-gold"
                : "border-roman-stone-dark bg-transparent text-roman-stone hover:bg-roman-stone-dark/20"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
