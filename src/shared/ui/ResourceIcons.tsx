"use client";

import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

// ─── FOOD (Jídlo) ── wheat sheaf ─────────────────────────────────────────────
export function FoodIcon({ size = 48, className }: IconProps) {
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

// ─── WOOD (Dřevo) ── pyramid log pile, slight side view ─────────────────────
export function WoodIcon({ size = 48, className }: IconProps) {
  // 6 logs in 3+2+1 pyramid. Each log: end-face circle on left, body goes right.
  // Draw order: top layer first (drawn behind), bottom layer last (drawn in front).
  // Within layer: right log first, left log last.
  const r = 5; // log radius (6)
  const D = 16; // body depth to the right (9)
  const H = 6; // body's right edge drops H px (perspective tilt) (2)

  const logs = [
    { cx: 22, cy: 15 }, // top
    { cx: 29, cy: 27 }, // mid-right
    { cx: 15, cy: 27 }, // mid-left
    { cx: 36, cy: 39 }, // bot-right
    { cx: 22, cy: 39 }, // bot-center
    { cx: 8, cy: 39 }, // bot-left
  ];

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
        <radialGradient id="wd-end" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#EDD090" />
          <stop offset="22%" stopColor="#D4A855" />
          <stop offset="52%" stopColor="#A87030" />
          <stop offset="78%" stopColor="#6B3F10" />
          <stop offset="100%" stopColor="#2E1500" />
        </radialGradient>
        <linearGradient id="wd-body" x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0%" stopColor="#4A2800" />
          <stop offset="100%" stopColor="#271200" />
        </linearGradient>
        <linearGradient id="wd-top-strip" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6A3C14" />
          <stop offset="100%" stopColor="#3C1E08" />
        </linearGradient>
      </defs>

      {/* Pass 1: all log bodies (behind end faces) */}
      {logs.map(({ cx, cy }, i) => (
        <g key={`body-${i}`}>
          <path
            d={`M${cx} ${cy - r} L${cx + D} ${cy - r + H} L${cx + D} ${cy + r + H} L${cx} ${cy + r} Z`}
            fill="url(#wd-body)"
          />
          {/* Top-surface highlight strip */}
          <path
            d={`M${cx} ${cy - r} L${cx + D} ${cy - r + H} L${cx + D} ${cy - r + H + 1.8} L${cx} ${cy - r + 1.8} Z`}
            fill="url(#wd-top-strip)"
            opacity="0.9"
          />
          {/* Bottom shadow edge */}
          <line
            x1={cx}
            y1={cy + r}
            x2={cx + D}
            y2={cy + r + H}
            stroke="#180900"
            strokeWidth="0.8"
            opacity="0.6"
          />
        </g>
      ))}

      {/* Pass 2: all end faces (in front of bodies) */}
      {logs.map(({ cx, cy }, i) => (
        <g key={`face-${i}`}>
          <circle cx={cx} cy={cy} r={r} fill="#2E1500" />
          <circle cx={cx} cy={cy} r={r - 1.2} fill="url(#wd-end)" />
          <circle
            cx={cx}
            cy={cy}
            r={r * 0.7}
            fill="none"
            stroke="#7A4A18"
            strokeWidth="0.8"
            opacity="0.65"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r * 0.46}
            fill="none"
            stroke="#8A5520"
            strokeWidth="0.7"
            opacity="0.6"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r * 0.23}
            fill="none"
            stroke="#9A6028"
            strokeWidth="0.5"
            opacity="0.5"
          />
          <circle cx={cx} cy={cy} r={1} fill="#CC8040" />
          <ellipse
            cx={cx - r * 0.3}
            cy={cy - r * 0.3}
            rx={r * 0.35}
            ry={r * 0.22}
            fill="white"
            opacity="0.08"
            transform={`rotate(-35 ${cx - r * 0.3} ${cy - r * 0.3})`}
          />
        </g>
      ))}
    </svg>
  );
}

// ─── STONE (Kámen) ── stacked isometric blocks ───────────────────────────────
export function StoneIcon({ size = 48, className }: IconProps) {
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

// ─── IRON (Železo) ── forged ingot ───────────────────────────────────────────
export function IronIcon({ size = 48, className }: IconProps) {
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

// ─── SILVER (Stříbro) ── Roman coin ──────────────────────────────────────────
export function SilverIcon({ size = 48, className }: IconProps) {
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

// ─── GOLD (Zlato) ── stacked coins ───────────────────────────────────────────
export function GoldIcon({ size = 48, className }: IconProps) {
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

// ─── INFLUENCE (Vliv) ── laurel wreath ───────────────────────────────────────
export function InfluenceIcon({ size = 48, className }: IconProps) {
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
