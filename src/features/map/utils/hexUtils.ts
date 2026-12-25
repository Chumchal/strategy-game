import type { HexCoord } from "@/core/types/game";

// Velikost pole (střed–roh) v jednotkách SVG
export const HEX_SIZE = 40;

// Sousední směry po směru hodinových ručiček od východu; index odpovídá hraně pole
export const HEX_DIRECTIONS: HexCoord[] = [
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
  { q: 1, r: -1 },
];

export const MAP_CENTER: HexCoord = { q: 0, r: 0 };

export interface Point {
  x: number;
  y: number;
}

export function hexKey({ q, r }: HexCoord): string {
  return `${q},${r}`;
}

export function isSameHex(a: HexCoord, b: HexCoord): boolean {
  return a.q === b.q && a.r === b.r;
}

export function addHex(a: HexCoord, b: HexCoord): HexCoord {
  return { q: a.q + b.q, r: a.r + b.r };
}

export function getHexDistance(a: HexCoord, b: HexCoord): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

// Vzdálenost pole od středu mapy
export function getHexRadius(coord: HexCoord): number {
  return getHexDistance(coord, MAP_CENTER);
}

// Všechna pole do dané vzdálenosti od středu mapy
export function getHexesWithin(radius: number): HexCoord[] {
  const result: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++) {
      result.push({ q, r });
    }
  }
  return result;
}

export function getHexRing(radius: number): HexCoord[] {
  return getHexesWithin(radius).filter((coord) => getHexRadius(coord) === radius);
}

export function hexToPoint({ q, r }: HexCoord): Point {
  return { x: HEX_SIZE * Math.sqrt(3) * (q + r / 2), y: HEX_SIZE * 1.5 * r };
}

// Pole, ve kterém leží bod mapy
export function pointToHex({ x, y }: Point): HexCoord {
  const r = y / (HEX_SIZE * 1.5);
  const q = x / (HEX_SIZE * Math.sqrt(3)) - r / 2;
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  // Přičtení nuly převede -0 na 0
  return { q: rq + 0, r: rr + 0 };
}

// Roh pole; hrana s indexem i vede z rohu i do rohu i + 1
export function getHexCorner(coord: HexCoord, index: number): Point {
  const { x, y } = hexToPoint(coord);
  const angle = (Math.PI / 180) * (60 * index - 30);
  return { x: x + HEX_SIZE * Math.cos(angle), y: y + HEX_SIZE * Math.sin(angle) };
}

// Body obrysu pole pro atribut `points`
export function getHexPoints(coord: HexCoord): string {
  return HEX_DIRECTIONS.map((_, i) => {
    const { x, y } = getHexCorner(coord, i);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}
