import type { ResourceIconProps } from "./types";

// ─── INFLUENCE (Vliv) ── laurel wreath ───────────────────────────────────────
export function InfluenceIcon({ size = 48, className }: ResourceIconProps) {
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
        <linearGradient id="inf-leaf-l" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#72C840" />
          <stop offset="100%" stopColor="#2D6B10" />
        </linearGradient>
        <linearGradient id="inf-leaf-r" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72C840" />
          <stop offset="100%" stopColor="#2D6B10" />
        </linearGradient>
        <linearGradient id="inf-ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D44040" />
          <stop offset="100%" stopColor="#801010" />
        </linearGradient>
        <radialGradient id="inf-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE8A0" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#C89000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm glow behind wreath */}
      <circle cx="24" cy="21" r="20" fill="url(#inf-glow)" />

      {/* ── Left arm of wreath ── (leaves rotate outward from ~9-o'clock up to ~12) */}
      {/* Each leaf is an elongated ellipse, rotated to face outward */}
      <ellipse
        cx="7"
        cy="21"
        rx="3.2"
        ry="5.8"
        fill="url(#inf-leaf-l)"
        transform="rotate(90  7  21)"
      />
      <ellipse
        cx="8"
        cy="14.5"
        rx="3"
        ry="5.5"
        fill="url(#inf-leaf-l)"
        transform="rotate(70  8  14.5)"
      />
      <ellipse
        cx="11.5"
        cy="9"
        rx="3"
        ry="5.5"
        fill="url(#inf-leaf-l)"
        transform="rotate(50 11.5  9)"
      />
      <ellipse
        cx="16.5"
        cy="5.5"
        rx="2.8"
        ry="5.2"
        fill="url(#inf-leaf-l)"
        transform="rotate(28 16.5  5.5)"
      />
      <ellipse
        cx="8"
        cy="28"
        rx="3.2"
        ry="5.5"
        fill="url(#inf-leaf-l)"
        transform="rotate(108  8 28)"
      />
      <ellipse
        cx="11"
        cy="34"
        rx="3"
        ry="5"
        fill="url(#inf-leaf-l)"
        transform="rotate(125 11 34)"
      />
      <ellipse
        cx="15.5"
        cy="39"
        rx="2.8"
        ry="4.8"
        fill="url(#inf-leaf-l)"
        transform="rotate(145 15.5 39)"
      />

      {/* ── Right arm of wreath ── (mirrored) */}
      <ellipse
        cx="41"
        cy="21"
        rx="3.2"
        ry="5.8"
        fill="url(#inf-leaf-r)"
        transform="rotate(-90  41  21)"
      />
      <ellipse
        cx="40"
        cy="14.5"
        rx="3"
        ry="5.5"
        fill="url(#inf-leaf-r)"
        transform="rotate(-70  40 14.5)"
      />
      <ellipse
        cx="36.5"
        cy="9"
        rx="3"
        ry="5.5"
        fill="url(#inf-leaf-r)"
        transform="rotate(-50 36.5  9)"
      />
      <ellipse
        cx="31.5"
        cy="5.5"
        rx="2.8"
        ry="5.2"
        fill="url(#inf-leaf-r)"
        transform="rotate(-28 31.5  5.5)"
      />
      <ellipse
        cx="40"
        cy="28"
        rx="3.2"
        ry="5.5"
        fill="url(#inf-leaf-r)"
        transform="rotate(-108  40 28)"
      />
      <ellipse
        cx="37"
        cy="34"
        rx="3"
        ry="5"
        fill="url(#inf-leaf-r)"
        transform="rotate(-125  37 34)"
      />
      <ellipse
        cx="32.5"
        cy="39"
        rx="2.8"
        ry="4.8"
        fill="url(#inf-leaf-r)"
        transform="rotate(-145 32.5 39)"
      />

      {/* Stem lines */}
      <path
        d="M8  14 Q6.5 18 7  22 Q8  26 11 30 Q13 34 15.5 38"
        stroke="#3A7A15"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M40 14 Q41.5 18 41 22 Q40 26 37 30 Q35 34 32.5 38"
        stroke="#3A7A15"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Leaf midrib veins (subtle) */}
      <line x1="7" y1="19" x2="7" y2="23" stroke="#1A5008" strokeWidth="0.5" opacity="0.4" />
      <line x1="41" y1="19" x2="41" y2="23" stroke="#1A5008" strokeWidth="0.5" opacity="0.4" />

      {/* Bottom ribbon bow */}
      <path
        d="M16 41 Q20 45 24 43 Q28 45 32 41"
        stroke="url(#inf-ribbon)"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="44"
        x2="18"
        y2="48"
        stroke="#A01010"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="28"
        y1="44"
        x2="30"
        y2="48"
        stroke="#A01010"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* ── Central emblem: 5-pointed star ── */}
      <circle cx="24" cy="20" r="9" fill="#C89000" opacity="0.18" />
      <polygon
        points="24,11 26.35,17.76 31.61,18.53 27.80,22.24 28.70,27.47 24,25 19.30,27.47 20.20,22.24 16.39,18.53 21.65,17.76"
        fill="#E8C040"
        opacity="0.88"
      />
      <circle cx="24" cy="20" r="2.5" fill="#FFF0A0" opacity="0.9" />
    </svg>
  );
}
