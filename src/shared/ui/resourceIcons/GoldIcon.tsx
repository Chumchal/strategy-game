import type { ResourceIconProps } from "./types";

// ─── GOLD (Zlato) ── stacked coins ───────────────────────────────────────────
export function GoldIcon({ size = 48, className }: ResourceIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id="gold-coin-f" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFF8C0" />
          <stop offset="22%" stopColor="#FFD700" />
          <stop offset="58%" stopColor="#C8A000" />
          <stop offset="82%" stopColor="#9A7600" />
          <stop offset="100%" stopColor="#6A4C00" />
        </radialGradient>
        <radialGradient id="gold-coin-b" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFEE90" />
          <stop offset="30%" stopColor="#F0B800" />
          <stop offset="65%" stopColor="#B08800" />
          <stop offset="100%" stopColor="#7A5800" />
        </radialGradient>
        <linearGradient id="gold-rim-l" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE566" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#A07A00" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="25" cy="44" rx="14" ry="2.5" fill="#302000" opacity="0.38" />

      {/* --- Back coin --- */}
      <ellipse cx="26" cy="33" rx="16" ry="16" fill="#5A3E00" />
      <ellipse cx="26" cy="31" rx="16" ry="16" fill="url(#gold-coin-b)" />
      <circle cx="26" cy="31" r="16" stroke="#9A7000" strokeWidth="0.7" fill="none" />

      {/* --- Middle coin --- */}
      <ellipse cx="24.5" cy="26" rx="17" ry="17" fill="#5A3E00" />
      <ellipse cx="24.5" cy="24" rx="17" ry="17" fill="url(#gold-coin-b)" />
      <circle cx="24.5" cy="24" r="17" stroke="#A87800" strokeWidth="0.7" fill="none" />

      {/* --- Front coin --- */}
      <ellipse cx="23" cy="20" rx="18" ry="18" fill="#5A3E00" />
      <ellipse cx="23" cy="18" rx="18" ry="18" fill="url(#gold-rim-l)" />
      <ellipse cx="23" cy="18" rx="17" ry="17" fill="url(#gold-coin-f)" />
      <circle cx="23" cy="18" r="17" stroke="#C09000" strokeWidth="0.8" fill="none" />
      <circle cx="23" cy="18" r="14" stroke="#D0A800" strokeWidth="0.4" fill="none" opacity="0.5" />

      {/* Laurel leaves on front coin */}
      <path d="M10 14 Q12 11 14 13 Q12 15 10 14Z" fill="#A07800" />
      <path d="M9  18 Q11 15 13 17 Q11 19  9 18Z" fill="#A07800" />
      <path d="M10 22 Q12 19 14 21 Q12 23 10 22Z" fill="#A07800" />
      <path d="M36 14 Q34 11 32 13 Q34 15 36 14Z" fill="#A07800" />
      <path d="M37 18 Q35 15 33 17 Q35 19 37 18Z" fill="#A07800" />
      <path d="M36 22 Q34 19 32 21 Q34 23 36 22Z" fill="#A07800" />
      <line x1="10" y1="14" x2="10" y2="22" stroke="#B88800" strokeWidth="0.6" />
      <line x1="36" y1="14" x2="36" y2="22" stroke="#B88800" strokeWidth="0.6" />

      {/* Radiant star on coin face */}
      <circle cx="23" cy="18" r="5.5" fill="#C89400" opacity="0.35" />
      {/* 8-point rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 23 + 2.5 * Math.sin(rad);
        const y1 = 18 - 2.5 * Math.cos(rad);
        const x2 = 23 + 5.5 * Math.sin(rad);
        const y2 = 18 - 5.5 * Math.cos(rad);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#D4AA00"
            strokeWidth="0.9"
            opacity="0.7"
          />
        );
      })}
      <circle cx="23" cy="18" r="2.5" fill="#E8C800" opacity="0.8" />
      <circle cx="23" cy="18" r="1.2" fill="#FFF0A0" />

      {/* Gloss highlight */}
      <ellipse
        cx="16"
        cy="11"
        rx="7"
        ry="5"
        fill="white"
        opacity="0.18"
        transform="rotate(-28 16 11)"
      />
    </svg>
  );
}
