// Pravidla a AI zjednodušené hry Duodecim scripta (předchůdce vrhcábů): oba hráči vedou své
// kameny stejným směrem po dráze 3×12 polí. Každý tah se hodí třemi kostkami a každá kostka
// posune jeden kámen. Osamělý soupeřův kámen se dá vyhodit zpět na start, dva a více kamenů
// na poli blokují. Kámen smí opustit dráhu, až když jsou všechny kameny hráče v poslední řadě.

export type DSPlayer = "human" | "ai";

export const TRACK_LENGTH = 36;
export const STONE_COUNT = 5;
export const DICE_COUNT = 3;
// Pozice kamene, který ještě nevstoupil na dráhu
export const WAITING = -1;
// Pozice vyvedeného kamene
export const HOME = TRACK_LENGTH;
// První pole poslední řady, odkud lze vyvádět
const LAST_ROW_START = TRACK_LENGTH - 12;

// Tah: kámen z pozice from posunutý o hodnotu kostky die
export interface DSMove {
  from: number;
  die: number;
}

// Stav partie (DS): pozice kamenů obou hráčů a zbývající kostky hráče na tahu
export interface DSState {
  stones: Record<DSPlayer, number[]>;
  turn: DSPlayer;
  dice: number[];
}

export function createInitialState(): DSState {
  return {
    stones: {
      human: Array<number>(STONE_COUNT).fill(WAITING),
      ai: Array<number>(STONE_COUNT).fill(WAITING),
    },
    turn: "human",
    dice: [],
  };
}

export function opponent(player: DSPlayer): DSPlayer {
  return player === "human" ? "ai" : "human";
}

export function rollDice(): number[] {
  return Array.from({ length: DICE_COUNT }, () => 1 + Math.floor(Math.random() * 6));
}

export function countAt(stones: number[], position: number): number {
  return stones.filter((p) => p === position).length;
}

function canBearOff(stones: number[]): boolean {
  return stones.every((p) => p >= LAST_ROW_START);
}

/**
 * Spočítá cílovou pozici kamene, nebo null, když tah není platný (kámen je doma, cíl blokují
 * dva soupeřovy kameny, nebo vyvádění není dovolené).
 * @param {DSState} state - Aktuální stav partie.
 * @param {DSMove} move - Posun kamene z pozice from o hodnotu kostky.
 * @returns {number | null} - Cílová pozice (HOME při vyvedení), nebo null.
 */
export function getTarget(state: DSState, move: DSMove): number | null {
  const own = state.stones[state.turn];
  if (move.from === HOME || !own.includes(move.from)) return null;

  const target = move.from + move.die;
  if (target >= TRACK_LENGTH) return canBearOff(own) ? HOME : null;
  return countAt(state.stones[opponent(state.turn)], target) >= 2 ? null : target;
}

// Všechny platné tahy hráče na tahu; kameny na stejné pozici se nerozlišují
export function getLegalMoves(state: DSState): DSMove[] {
  const positions = [...new Set(state.stones[state.turn])];
  const dice = [...new Set(state.dice)];
  return dice.flatMap((die) =>
    positions.flatMap((from) => (getTarget(state, { from, die }) !== null ? [{ from, die }] : []))
  );
}

/**
 * Provede tah: posune kámen, případně vyhodí osamělý soupeřův kámen a spotřebuje kostku.
 * @param {DSState} state - Aktuální stav partie.
 * @param {DSMove} move - Platný tah z getLegalMoves.
 * @returns {DSState} - Nový stav; na tahu zůstává tentýž hráč.
 */
export function applyMove(state: DSState, move: DSMove): DSState {
  const target = getTarget(state, move);
  if (target === null) return state;

  const enemy = opponent(state.turn);
  const own = [...state.stones[state.turn]];
  own[own.indexOf(move.from)] = target;

  let enemyStones = state.stones[enemy];
  if (target !== HOME && countAt(enemyStones, target) === 1) {
    enemyStones = enemyStones.map((p) => (p === target ? WAITING : p));
  }

  const dice = [...state.dice];
  dice.splice(dice.indexOf(move.die), 1);
  return {
    ...state,
    stones: { [state.turn]: own, [enemy]: enemyStones } as Record<DSPlayer, number[]>,
    dice,
  };
}

export function passTurn(state: DSState): DSState {
  return { ...state, turn: opponent(state.turn), dice: [] };
}

export function getWinner(state: DSState): DSPlayer | null {
  if (state.stones.human.every((p) => p === HOME)) return "human";
  if (state.stones.ai.every((p) => p === HOME)) return "ai";
  return null;
}

// ---- AI ----

/**
 * Ohodnotí tah AI hladově: vyhození > vyvedení > vytvoření bloku > posun; trestá osamělé kameny
 * na dosah soupeře.
 * @param {DSState} state - Stav před tahem.
 * @param {DSMove} move - Zvažovaný tah.
 * @returns {number} - Skóre tahu, vyšší je lepší.
 */
function scoreMove(state: DSState, move: DSMove): number {
  const target = getTarget(state, move)!;
  const next = applyMove(state, move);
  const enemy = opponent(state.turn);
  let score = move.die;

  if (target === HOME) score += 40;
  if (target !== HOME && countAt(state.stones[enemy], target) === 1) score += 50;
  if (target !== HOME && countAt(next.stones[state.turn], target) >= 2) score += 20;

  // Osamělý kámen do 6 polí před soupeřovým kamenem je v ohrožení
  const exposed = (pos: number) =>
    pos !== WAITING &&
    pos !== HOME &&
    countAt(next.stones[state.turn], pos) === 1 &&
    next.stones[enemy].some((e) => pos - e >= 1 && pos - e <= 6);
  if (exposed(target)) score -= 15;
  if (
    move.from !== WAITING &&
    countAt(state.stones[state.turn], move.from) === 2 &&
    exposed(move.from)
  ) {
    score -= 10;
  }
  return score;
}

// Vybere nejlepší tah AI pro aktuální kostky, nebo null, když žádný není
export function chooseAiMove(state: DSState): DSMove | null {
  const moves = getLegalMoves(state);
  if (moves.length === 0) return null;
  return moves.reduce((best, m) => (scoreMove(state, m) > scoreMove(state, best) ? m : best));
}
