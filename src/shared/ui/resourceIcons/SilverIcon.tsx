import type { ResourceIconProps } from "./types";

// ─── SILVER (Stříbro) ── Roman coin ──────────────────────────────────────────
export function SilverIcon({ size = 48, className }: ResourceIconProps) {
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
        <radialGradient id="silver-face" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="18%" stopColor="#E8E8F4" />
          <stop offset="50%" stopColor="#B8B8CC" />
          <stop offset="80%" stopColor="#888898" />
          <stop offset="100%" stopColor="#505060" />
        </radialGradient>
        <linearGradient id="silver-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D0D0E8" />
          <stop offset="50%" stopColor="#F2F2FF" />
          <stop offset="100%" stopColor="#9090A8" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="24" cy="44" rx="15" ry="2.5" fill="#28283A" opacity="0.3" />

      {/* Coin thickness (bottom edge) */}
      <ellipse cx="24" cy="25.5" rx="19" ry="19" fill="#505060" />
      {/* Coin face base */}
      <ellipse cx="24" cy="23" rx="19" ry="19" fill="url(#silver-rim)" />
      {/* Coin face */}
      <ellipse cx="24" cy="23" rx="18" ry="18" fill="url(#silver-face)" />

      {/* Outer rim groove */}
      <circle cx="24" cy="23" r="18" stroke="#9090A8" strokeWidth="0.9" fill="none" />
      <circle
        cx="24"
        cy="23"
        r="15.5"
        stroke="#C0C0D4"
        strokeWidth="0.4"
        fill="none"
        opacity="0.5"
      />

      {/* Left laurel branch */}
      <path d="M11 18 Q13 15 15 17 Q13 19 11 18Z" fill="#909098" />
      <path d="M10 22 Q12 19 14 21 Q12 23 10 22Z" fill="#909098" />
      <path d="M11 26 Q13 23 15 25 Q13 27 11 26Z" fill="#909098" />
      <line x1="11" y1="18" x2="11" y2="26" stroke="#A8A8B8" strokeWidth="0.7" />
      {/* leaf veins */}
      <line x1="11" y1="18" x2="14.5" y2="17.5" stroke="#707080" strokeWidth="0.4" />
      <line x1="10" y1="22" x2="13.5" y2="21.5" stroke="#707080" strokeWidth="0.4" />
      <line x1="11" y1="26" x2="14.5" y2="25.5" stroke="#707080" strokeWidth="0.4" />

      {/* Right laurel branch */}
      <path d="M37 18 Q35 15 33 17 Q35 19 37 18Z" fill="#909098" />
      <path d="M38 22 Q36 19 34 21 Q36 23 38 22Z" fill="#909098" />
      <path d="M37 26 Q35 23 33 25 Q35 27 37 26Z" fill="#909098" />
      <line x1="37" y1="18" x2="37" y2="26" stroke="#A8A8B8" strokeWidth="0.7" />
      <line x1="37" y1="18" x2="33.5" y2="17.5" stroke="#707080" strokeWidth="0.4" />
      <line x1="38" y1="22" x2="34.5" y2="21.5" stroke="#707080" strokeWidth="0.4" />
      <line x1="37" y1="26" x2="33.5" y2="25.5" stroke="#707080" strokeWidth="0.4" />

      {/* Stylised profile bust */}
      <circle
        cx="24"
        cy="19"
        r="5"
        stroke="#808090"
        strokeWidth="0.7"
        fill="#9898A8"
        opacity="0.35"
      />
      <ellipse cx="24" cy="22.5" rx="4" ry="2.5" fill="#9898A8" opacity="0.25" />
      {/* Neck */}
      <line x1="23" y1="24" x2="23" y2="27" stroke="#808090" strokeWidth="1" opacity="0.4" />
      <line x1="25" y1="24" x2="25" y2="27" stroke="#808090" strokeWidth="1" opacity="0.4" />

      {/* Legend arc text (decorative dots) */}
      <circle cx="24" cy="30.5" r="0.9" fill="#808090" opacity="0.5" />
      <circle cx="20.5" cy="30" r="0.7" fill="#808090" opacity="0.4" />
      <circle cx="27.5" cy="30" r="0.7" fill="#808090" opacity="0.4" />

      {/* Gloss highlight */}
      <ellipse
        cx="17"
        cy="16"
        rx="7"
        ry="5"
        fill="white"
        opacity="0.14"
        transform="rotate(-25 17 16)"
      />
    </svg>
  );
}
