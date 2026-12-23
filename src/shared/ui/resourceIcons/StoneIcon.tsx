import type { ResourceIconProps } from "./types";

// ─── STONE (Kámen) ── stacked isometric blocks ───────────────────────────────
export function StoneIcon({ size = 48, className }: ResourceIconProps) {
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
        <linearGradient id="stone-top-a" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#D2D2D2" />
          <stop offset="100%" stopColor="#989898" />
        </linearGradient>
        <linearGradient id="stone-left-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A8A8A8" />
          <stop offset="100%" stopColor="#707070" />
        </linearGradient>
        <linearGradient id="stone-right-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#888888" />
          <stop offset="100%" stopColor="#505050" />
        </linearGradient>
        <linearGradient id="stone-top-b" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#C4C4C4" />
          <stop offset="100%" stopColor="#888888" />
        </linearGradient>
      </defs>

      {/* --- Bottom block --- */}
      <polygon points="4,31 24,21 44,31 24,41" fill="url(#stone-top-a)" />
      <polygon points="4,31 24,41 24,48 4,38" fill="url(#stone-left-a)" />
      <polygon points="44,31 24,41 24,48 44,38" fill="url(#stone-right-a)" />
      {/* cracks */}
      <line x1="14" y1="28" x2="16" y2="38" stroke="#606060" strokeWidth="0.7" opacity="0.45" />
      <line x1="34" y1="24" x2="36" y2="35" stroke="#606060" strokeWidth="0.7" opacity="0.45" />

      {/* --- Middle block --- */}
      <polygon points="8,22 24,13 40,22 24,31" fill="url(#stone-top-b)" />
      <polygon points="8,22 24,31 24,40 8,31" fill="url(#stone-left-a)" />
      <polygon points="40,22 24,31 24,40 40,31" fill="url(#stone-right-a)" />
      <line x1="17" y1="19" x2="19" y2="29" stroke="#606060" strokeWidth="0.6" opacity="0.4" />
      <line x1="31" y1="17" x2="33" y2="27" stroke="#606060" strokeWidth="0.6" opacity="0.4" />

      {/* --- Top block --- */}
      <polygon points="12,14 24,7 36,14 24,21" fill="url(#stone-top-a)" />
      <polygon points="12,14 24,21 24,30 12,23" fill="url(#stone-left-a)" />
      <polygon points="36,14 24,21 24,30 36,23" fill="url(#stone-right-a)" />
      <line x1="19" y1="12" x2="21" y2="20" stroke="#606060" strokeWidth="0.6" opacity="0.4" />

      {/* Edge highlights */}
      <line x1="4" y1="31" x2="24" y2="21" stroke="white" strokeWidth="0.6" opacity="0.12" />
      <line x1="44" y1="31" x2="24" y2="21" stroke="white" strokeWidth="0.6" opacity="0.08" />
      <line x1="12" y1="14" x2="24" y2="7" stroke="white" strokeWidth="0.7" opacity="0.18" />
    </svg>
  );
}
