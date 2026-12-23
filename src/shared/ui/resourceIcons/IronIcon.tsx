import type { ResourceIconProps } from "./types";

// ─── IRON (Železo) ── forged ingot ───────────────────────────────────────────
export function IronIcon({ size = 48, className }: ResourceIconProps) {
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
        <linearGradient id="iron-body" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#9090A8" />
          <stop offset="30%" stopColor="#606078" />
          <stop offset="70%" stopColor="#404058" />
          <stop offset="100%" stopColor="#252535" />
        </linearGradient>
        <linearGradient id="iron-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8B8D0" />
          <stop offset="100%" stopColor="#707088" />
        </linearGradient>
        <linearGradient id="iron-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.28" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="24" cy="44" rx="16" ry="2.5" fill="#12121E" opacity="0.45" />

      {/* Ingot body — wider at bottom (trapezoidal) */}
      <path d="M7 13 L41 13 L45 41 L3 41Z" fill="url(#iron-body)" />

      {/* Top face */}
      <rect x="7" y="10" width="34" height="5" rx="1.5" fill="url(#iron-top)" />

      {/* Hammer-strike dimples */}
      <circle cx="15.5" cy="24" r="2.8" fill="#303048" opacity="0.55" />
      <circle cx="24" cy="27" r="3.2" fill="#303048" opacity="0.45" />
      <circle cx="32.5" cy="23" r="2.2" fill="#303048" opacity="0.55" />
      <circle cx="19" cy="35" r="2" fill="#303048" opacity="0.35" />
      <circle cx="30" cy="36" r="1.6" fill="#303048" opacity="0.35" />

      {/* Metallic sheen stripes */}
      <path d="M11 21 Q24 18 37 21" stroke="white" strokeWidth="0.8" opacity="0.13" fill="none" />
      <path d="M9  31 Q24 28 39 31" stroke="white" strokeWidth="0.5" opacity="0.09" fill="none" />

      {/* Highlight on top face */}
      <path d="M9 11 L39 11 L38 14 L10 14Z" fill="url(#iron-shine)" />

      {/* Side-edge darkening */}
      <path d="M3  41 L7  13 L9  13 L5  41Z" fill="#12121E" opacity="0.28" />
      <path d="M45 41 L41 13 L39 13 L43 41Z" fill="#12121E" opacity="0.28" />
    </svg>
  );
}
