// Pravidla a AI hry Terni lapilli: „tři v řadě" na desce 3×3 se třemi kameny na hráče.
// Kameny se nejdřív kladou, pak posouvají po čarách desky na sousední volné pole.

export type TLPlayer = "human" | "ai";
export type TLCell = TLPlayer | null;

// Tah: from = null při kladení kamene, jinak pole, ze kterého se kámen posouvá
export interface TLMove {
  from: number | null;
  to: number;
}

// Stav partie (TL)
export interface TLState {
  cells: TLCell[];
  turn: TLPlayer;
  moveCount: number;
}

export const STONES_PER_PLAYER = 3;
// Po tolika tazích bez vítěze končí partie remízou
export const MAX_MOVES = 30;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Sousedství po čarách desky: střed sousedí se všemi, rohy jen se středem a sousedními hranami
const ADJACENT: number[][] = [
  [1, 3, 4],
  [0, 2, 4],
  [1, 4, 5],
  [0, 4, 6],
  [0, 1, 2, 3, 5, 6, 7, 8],
  [2, 4, 8],
  [3, 4, 7],
  [4, 6, 8],
  [4, 5, 7],
];

export function createInitialState(): TLState {
  return { cells: Array<TLCell>(9).fill(null), turn: "human", moveCount: 0 };
}

export function opponent(player: TLPlayer): TLPlayer {
  return player === "human" ? "ai" : "human";
}

export function getWinner(cells: TLCell[]): TLPlayer | null {
  for (const [a, b, c] of LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  }
  return null;
}

function countStones(cells: TLCell[], player: TLPlayer): number {
  return cells.filter((c) => c === player).length;
}

/**
 * Vrátí všechny platné tahy hráče na tahu: ve fázi kladení volná pole, pak posuny na sousední
 * volné pole.
 * @param {TLState} state - Aktuální stav partie.
 * @returns {TLMove[]} - Platné tahy hráče, který je na tahu.
 */
export function getLegalMoves(state: TLState): TLMove[] {
  const { cells, turn } = state;
  const empty = cells.flatMap((c, i) => (c === null ? [i] : []));

  if (countStones(cells, turn) < STONES_PER_PLAYER) {
    return empty.map((to) => ({ from: null, to }));
  }
  return cells.flatMap((c, from) =>
    c === turn ? ADJACENT[from].filter((to) => cells[to] === null).map((to) => ({ from, to })) : []
  );
}

export function applyMove(state: TLState, move: TLMove): TLState {
  const cells = [...state.cells];
  if (move.from !== null) cells[move.from] = null;
  cells[move.to] = state.turn;
  return { cells, turn: opponent(state.turn), moveCount: state.moveCount + 1 };
}

/**
 * Vyhodnotí konec partie: trojice v řadě, hráč bez tahu prohrává, po MAX_MOVES remíza.
 * @param {TLState} state - Stav po posledním tahu.
 * @returns {TLPlayer | "draw" | null} - Vítěz, remíza, nebo null, když se hraje dál.
 */
export function getResult(state: TLState): TLPlayer | "draw" | null {
  const winner = getWinner(state.cells);
  if (winner) return winner;
  if (getLegalMoves(state).length === 0) return opponent(state.turn);
  if (state.moveCount >= MAX_MOVES) return "draw";
  return null;
}

// ---- AI ----

const AI_DEPTH = 6;
// Pravděpodobnost, že AI zahraje náhodný tah místo nejlepšího
const AI_MISTAKE_CHANCE = 0.15;

function minimax(state: TLState, depth: number, alpha: number, beta: number): number {
  const result = getResult(state);
  if (result === "ai") return 100 + depth;
  if (result === "human") return -100 - depth;
  if (result === "draw" || depth === 0) return 0;

  const maximizing = state.turn === "ai";
  let best = maximizing ? -Infinity : Infinity;
  for (const move of getLegalMoves(state)) {
    const score = minimax(applyMove(state, move), depth - 1, alpha, beta);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, score);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break;
  }
  return best;
}

/**
 * Vybere tah AI minimaxem s omezenou hloubkou; občas schválně zahraje náhodně.
 * @param {TLState} state - Stav, ve kterém je na tahu AI.
 * @returns {TLMove} - Zvolený tah.
 */
export function chooseAiMove(state: TLState): TLMove {
  const moves = getLegalMoves(state);
  if (Math.random() < AI_MISTAKE_CHANCE) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  let bestScore = -Infinity;
  let bestMoves: TLMove[] = [];
  for (const move of moves) {
    const score = minimax(applyMove(state, move), AI_DEPTH - 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
