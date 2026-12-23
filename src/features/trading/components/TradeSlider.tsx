import type { TradeDirection } from "../types";

const INACTIVE_COLOR = "#2a2520";

const THUMB_COLORS: Record<TradeDirection, string> = { sell: "#ef4444", buy: "#d97706" };
const INACTIVE_THUMB_COLOR = "#6b7280";

// Styl drážky a jezdce; proměnné čte třída .trade-slider v globals.css
function getSliderStyle(trackBg: string, thumbColor: string) {
  return { "--track-bg": trackBg, "--thumb-color": thumbColor } as React.CSSProperties;
}

// Prodejní část je červenohnědá, nákupní jantarová, zbytek tmavě šedý
function getTradeTrack(direction: TradeDirection | null, thumb: number, zero: number): string {
  const t = `${thumb.toFixed(2)}%`;
  const z = `${zero.toFixed(2)}%`;
  if (direction === "sell") {
    return `linear-gradient(to right, #1c0a0a 0% ${t}, #7f1d1d ${t} ${z}, ${INACTIVE_COLOR} ${z} 100%)`;
  }
  if (direction === "buy") {
    return `linear-gradient(to right, ${INACTIVE_COLOR} 0% ${z}, #78350f ${z} ${t}, #1a1206 ${t} 100%)`;
  }
  return INACTIVE_COLOR;
}

interface TradeSliderProps {
  value: number;
  direction: TradeDirection | null;
  // Krajní hodnoty posuvníku; prodej je vlevo od nuly
  maxSell: number;
  maxBuy: number;
  sellLabel: string;
  buyLabel: string;
  onChange: (value: number) => void;
  onReset: () => void;
}

// Obousměrný posuvník: vlevo od nuly prodej, vpravo nákup
export function TradeSlider({
  value,
  direction,
  maxSell,
  maxBuy,
  sellLabel,
  buyLabel,
  onChange,
  onReset,
}: TradeSliderProps) {
  const range = maxSell + maxBuy;
  const toPercent = (v: number) => (range > 0 ? ((v + maxSell) / range) * 100 : 50);
  const zeroPercent = toPercent(0);
  const thumbColor = direction ? THUMB_COLORS[direction] : INACTIVE_THUMB_COLOR;

  return (
    <div className="space-y-0.5">
      <div className="text-roman-stone/40 flex items-center justify-between px-0.5 text-xs tracking-wider uppercase">
        <span>← {sellLabel}</span>
        <button
          onClick={onReset}
          disabled={direction === null}
          className="text-roman-stone/30 hover:text-roman-stone/60 normal-case transition-colors disabled:opacity-0"
        >
          ↺ reset
        </button>
        <span>{buyLabel} →</span>
      </div>
      <div className="relative py-0">
        <input
          type="range"
          min={-maxSell}
          max={maxBuy}
          value={value}
          step={1}
          disabled={range === 0}
          onChange={(e) => onChange(Number(e.target.value))}
          className="trade-slider w-full"
          style={getSliderStyle(
            getTradeTrack(direction, toPercent(value), zeroPercent),
            thumbColor
          )}
        />
        {/* Značka nuly */}
        {range > 0 && (
          <div
            className="bg-roman-stone/25 pointer-events-none absolute top-1/2 h-3 w-px -translate-y-1/2"
            style={{ left: `${zeroPercent}%` }}
          />
        )}
      </div>
    </div>
  );
}

interface AmountSliderProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

// Jednosměrný posuvník množství od nuly do maxima
export function AmountSlider({ value, max, onChange }: AmountSliderProps) {
  const fill = `${(max > 0 ? (value / max) * 100 : 0).toFixed(2)}%`;
  const trackBg = `linear-gradient(to right, #78350f 0% ${fill}, ${INACTIVE_COLOR} ${fill} 100%)`;

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="text-roman-stone/40 text-xs">0</span>
        <button
          onClick={() => onChange(0)}
          disabled={value === 0}
          className="text-roman-stone/30 hover:text-roman-stone/60 text-xs transition-colors disabled:opacity-0"
        >
          ↺ reset
        </button>
        <span className="text-roman-stone/40 text-xs">max {max}</span>
      </div>
      <input
        type="range"
        min={0}
        max={max || 1}
        value={value}
        step={1}
        disabled={max === 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="trade-slider w-full"
        style={getSliderStyle(trackBg, value > 0 ? THUMB_COLORS.buy : INACTIVE_THUMB_COLOR)}
      />
    </div>
  );
}
