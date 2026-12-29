interface HelpNoteProps {
  title: string;
  children: React.ReactNode;
}

// Rozbalovací vysvětlení pravidel, aby nezabíralo místo stálým údajům
export function HelpNote({ title, children }: HelpNoteProps) {
  return (
    <details className="text-roman-stone/60 text-xs">
      <summary className="hover:text-roman-gold cursor-pointer">{title}</summary>
      <p className="mt-1.5">{children}</p>
    </details>
  );
}
