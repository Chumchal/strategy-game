import type { ResourceIconProps } from "./types";

// ─── WOOD (Dřevo) ── pyramid log pile, slight side view ─────────────────────
export function WoodIcon({ size = 48, className }: ResourceIconProps) {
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
