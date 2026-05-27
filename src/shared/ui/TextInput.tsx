"use client";

interface TextInputProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export function TextInput({
  label,
  value,
  placeholder,
  onChange,
}: TextInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm text-roman-parchment">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-2 bg-roman-dark-lighter border-2 border-roman-stone-dark text-roman-parchment placeholder:text-roman-stone-dark focus:border-roman-gold focus:outline-none transition-colors duration-200"
      />
    </div>
  );
}
