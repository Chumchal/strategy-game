interface ShieldBadgeProps {
  x: number;
  y: number;
  text: string;
  // Vysvětlení po najetí myší
  title: string;
  color: string;
}

// Štítek s číslem u sídla; delšímu číslu se přizpůsobí šířkou
export function ShieldBadge({ x, y, text, title, color }: ShieldBadgeProps) {
  const half = Math.max(11, text.length * 3.6 + 4);
  return (
    <g transform={`translate(${x} ${y})`}>
      <title>{title}</title>
      <path
        d={`M0 -12 L${half} -8 V2 Q${half - 1} 11 0 15 Q${1 - half} 11 ${-half} 2 V-8 Z`}
        fill={color}
        stroke="#3a2a17"
      />
      <text textAnchor="middle" y="5" fontSize="12" fontWeight="700" fill="#fff">
        {text}
      </text>
    </g>
  );
}
