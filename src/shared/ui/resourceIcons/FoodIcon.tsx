import type { ResourceIconProps } from "./types";

// ─── FOOD (Jídlo) ── wheat sheaf ─────────────────────────────────────────────
export function FoodIcon({ size = 48, className }: ResourceIconProps) {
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
        <linearGradient id="food-grain-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF3B0" />
          <stop offset="40%" stopColor="#F0C030" />
          <stop offset="100%" stopColor="#9A7010" />
        </linearGradient>
        <linearGradient id="food-leaf-d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8DC840" />
          <stop offset="100%" stopColor="#3A6B15" />
        </linearGradient>
      </defs>

      {/* 5 stalks fanning out from base */}
      <line
        x1="24"
        y1="41"
        x2="9"
        y2="17"
        stroke="#C09020"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="41"
        x2="16.5"
        y2="13"
        stroke="#C09020"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="41"
        x2="24"
        y2="10"
        stroke="#C09020"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="41"
        x2="31.5"
        y2="13"
        stroke="#C09020"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="41"
        x2="39"
        y2="17"
        stroke="#C09020"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Far-left grain head */}
      <ellipse
        cx="9"
        cy="14"
        rx="2"
        ry="4.5"
        fill="url(#food-grain-v)"
        transform="rotate(-25 9 14)"
      />
      <line x1="7.5" y1="11.5" x2="10.5" y2="13.5" stroke="#7A5010" strokeWidth="0.6" />
      <line x1="7" y1="15" x2="10.5" y2="16.2" stroke="#7A5010" strokeWidth="0.6" />

      {/* Left grain head */}
      <ellipse
        cx="16.5"
        cy="10"
        rx="2.2"
        ry="5"
        fill="url(#food-grain-v)"
        transform="rotate(-8 16.5 10)"
      />
      <line x1="14.5" y1="7.5" x2="18" y2="9" stroke="#7A5010" strokeWidth="0.6" />
      <line x1="14.5" y1="10.5" x2="18" y2="12" stroke="#7A5010" strokeWidth="0.6" />

      {/* Center grain head */}
      <ellipse cx="24" cy="7.5" rx="2.5" ry="5.5" fill="url(#food-grain-v)" />
      <line x1="22" y1="5" x2="26.5" y2="6.5" stroke="#7A5010" strokeWidth="0.7" />
      <line x1="22" y1="8" x2="26.5" y2="9.5" stroke="#7A5010" strokeWidth="0.7" />
      <line x1="22" y1="11" x2="26.5" y2="12" stroke="#7A5010" strokeWidth="0.7" />

      {/* Right grain head */}
      <ellipse
        cx="31.5"
        cy="10"
        rx="2.2"
        ry="5"
        fill="url(#food-grain-v)"
        transform="rotate(8 31.5 10)"
      />
      <line x1="30" y1="7.5" x2="33.5" y2="9" stroke="#7A5010" strokeWidth="0.6" />
      <line x1="30" y1="10.5" x2="33.5" y2="12" stroke="#7A5010" strokeWidth="0.6" />

      {/* Far-right grain head */}
      <ellipse
        cx="39"
        cy="14"
        rx="2"
        ry="4.5"
        fill="url(#food-grain-v)"
        transform="rotate(25 39 14)"
      />
      <line x1="37.5" y1="11.5" x2="40.5" y2="13.5" stroke="#7A5010" strokeWidth="0.6" />
      <line x1="37" y1="15" x2="40.5" y2="16.2" stroke="#7A5010" strokeWidth="0.6" />

      {/* Side leaves */}
      <path d="M21 25 Q14.5 21 11.5 23 Q15 25.5 21 28Z" fill="url(#food-leaf-d)" opacity="0.9" />
      <path d="M27 25 Q33.5 21 36.5 23 Q33 25.5 27 28Z" fill="url(#food-leaf-d)" opacity="0.9" />
      {/* Leaf veins */}
      <line x1="12.5" y1="23" x2="20" y2="26.5" stroke="#2A5010" strokeWidth="0.5" opacity="0.7" />
      <line x1="35.5" y1="23" x2="28" y2="26.5" stroke="#2A5010" strokeWidth="0.5" opacity="0.7" />

      {/* Binding band */}
      <path d="M17.5 34 Q24 31 30.5 34 Q24 37.5 17.5 34Z" fill="#7A5010" />
      <path
        d="M17.5 33   Q24 30.5 30.5 33"
        stroke="#C09020"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M17.5 35.5 Q24 38   30.5 35.5"
        stroke="#C09020"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
