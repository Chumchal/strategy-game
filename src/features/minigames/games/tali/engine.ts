// Pravidla a AI hry Tali: hod čtyřmi astragaly (kůstkami) se stranami 1, 3, 4 a 6.
// Nejlepší hod je Venus (všechny strany různé), nejhorší Canis (samé jedničky), jinak rozhoduje
// součet. V každém kole smí hráč jednou přehodit vybrané kůstky. Vyhrává, kdo první získá
// ROUNDS_TO_WIN kol; po MAX_ROUNDS kolech bez vítěze je remíza.

export type TaliThrow = number[];

export const TALI_COUNT = 4;
export const ROUNDS_TO_WIN = 3;
export const MAX_ROUNDS = 9;

// Strany astragalu a jejich váhy (úzké strany 1 a 6 padají zřídka)
const FACES = [
  { value: 1, weight: 1 },
  { value: 3, weight: 4 },
  { value: 4, weight: 4 },
  { value: 6, weight: 1 },
];
const TOTAL_WEIGHT = FACES.reduce((sum, f) => sum + f.weight, 0);

const VENUS_SCORE = 100;
const CANIS_SCORE = 0;

function rollOne(): number {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const face of FACES) {
    r -= face.weight;
    if (r < 0) return face.value;
  }
  return FACES[FACES.length - 1].value;
}

export function throwTali(): TaliThrow {
  return Array.from({ length: TALI_COUNT }, rollOne);
}

// Přehodí kůstky na vybraných pozicích, ostatní ponechá
export function rethrow(current: TaliThrow, indexes: number[]): TaliThrow {
  return current.map((v, i) => (indexes.includes(i) ? rollOne() : v));
}

export function isVenus(t: TaliThrow): boolean {
  return new Set(t).size === TALI_COUNT;
}

export function isCanis(t: TaliThrow): boolean {
  return t.every((v) => v === 1);
}

/**
 * Ohodnotí hod: Venus je vždy nejlepší, Canis vždy nejhorší, ostatní hody podle součtu.
 * @param {TaliThrow} t - Hodnoty čtyř kůstek.
 * @returns {number} - Skóre hodu, vyšší je lepší.
 */
export function scoreThrow(t: TaliThrow): number {
  if (isVenus(t)) return VENUS_SCORE;
  if (isCanis(t)) return CANIS_SCORE;
  return t.reduce((sum, v) => sum + v, 0);
}

export function getThrowName(t: TaliThrow): string {
  if (isVenus(t)) return "Venus";
  if (isCanis(t)) return "Canis";
  return `součet ${scoreThrow(t)}`;
}

// Součet, se kterým se AI spokojí a nepřehazuje
const AI_KEEP_SUM = 16;

/**
 * Rozhodne, které kůstky AI přehodí: nic, má-li Venus nebo vysoký součet; jinak přehodí
 * opakující se strany, aby se přiblížila k Venus.
 * @param {TaliThrow} t - Aktuální hod AI.
 * @returns {number[]} - Pozice kůstek k přehození.
 */
export function chooseAiRethrow(t: TaliThrow): number[] {
  if (isVenus(t) || scoreThrow(t) >= AI_KEEP_SUM) return [];
  const seen = new Set<number>();
  return t.flatMap((v, i) => {
    if (seen.has(v)) return [i];
    seen.add(v);
    return [];
  });
}
