// Pravidla a AI zjednodušené hry Latrunculi („hra žoldnéřů"): deska 8×8, každý hráč má řadu
// osmi kamenů. Kameny táhnou jako věž o libovolný počet volných polí. Soupeřův kámen je zajat,
// když ho tah sevře mezi dva vlastní kameny v řadě nebo sloupci; vstoupit mezi dva soupeřovy
// kameny je bezpečné. Prohrává, komu zbude nejvýš jeden kámen nebo kdo nemůže táhnout. Po
// MAX_PLIES tazích rozhoduje počet kamenů.

export type LatPlayer = "human" | "ai";
export type LatCell = LatPlayer | null;

export const SIZE = 8;
export const MAX_PLIES = 120;

// Tah kamene z pole from na pole to (indexy 0–63, řádek × 8 + sloupec)
export interface LatMove {
  from: number;
  to: number;
}

// Stav partie (LAT)
export interface LatState {
  cells: LatCell[];
  turn: LatPlayer;
  ply: number;
}

const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function createInitialState(): LatState {
  const cells = Array<LatCell>(SIZE * SIZE).fill(null);
  for (let c = 0; c < SIZE; c++) {
    cells[c] = "ai";
    cells[(SIZE - 1) * SIZE + c] = "human";
  }
  return { cells, turn: "human", ply: 0 };
}

export function opponent(player: LatPlayer): LatPlayer {
  return player === "human" ? "ai" : "human";
}

export function countStones(cells: LatCell[], player: LatPlayer): number {
  return cells.filter((c) => c === player).length;
}

function index(r: number, c: number): number | null {
  return r >= 0 && r < SIZE && c >= 0 && c < SIZE ? r * SIZE + c : null;
}

// Tahy jednoho kamene: všechny volné pole v řadě a sloupci až k první překážce
export function getMovesFrom(cells: LatCell[], from: number): LatMove[] {
  const moves: LatMove[] = [];
  const r0 = Math.floor(from / SIZE);
  const c0 = from % SIZE;
  for (const [dr, dc] of DIRECTIONS) {
    let to = index(r0 + dr, c0 + dc);
    let step = 1;
    while (to !== null && cells[to] === null) {
      moves.push({ from, to });
      step++;
      to = index(r0 + dr * step, c0 + dc * step);
    }
  }
  return moves;
}

export function getLegalMoves(state: LatState): LatMove[] {
  return state.cells.flatMap((c, i) => (c === state.turn ? getMovesFrom(state.cells, i) : []));
}

/**
 * Provede tah a zajme soupeřovy kameny sevřené mezi cílovým polem a dalším vlastním kamenem.
 * @param {LatState} state - Stav před tahem.
 * @param {LatMove} move - Platný tah hráče na tahu.
 * @returns {LatState} - Stav po tahu, na tahu je soupeř.
 */
export function applyMove(state: LatState, move: LatMove): LatState {
  const cells = [...state.cells];
  const own = state.turn;
  const enemy = opponent(own);
  cells[move.from] = null;
  cells[move.to] = own;

  const r0 = Math.floor(move.to / SIZE);
  const c0 = move.to % SIZE;
  for (const [dr, dc] of DIRECTIONS) {
    const near = index(r0 + dr, c0 + dc);
    const far = index(r0 + 2 * dr, c0 + 2 * dc);
    if (near !== null && far !== null && cells[near] === enemy && cells[far] === own) {
      cells[near] = null;
    }
  }
  return { cells, turn: enemy, ply: state.ply + 1 };
}

/**
 * Vyhodnotí konec partie po posledním tahu.
 * @param {LatState} state - Aktuální stav, na tahu je hráč state.turn.
 * @returns {LatPlayer | "draw" | null} - Vítěz, remíza, nebo null, když se hraje dál.
 */
export function getResult(state: LatState): LatPlayer | "draw" | null {
  const human = countStones(state.cells, "human");
  const ai = countStones(state.cells, "ai");
  if (human <= 1) return "ai";
  if (ai <= 1) return "human";
  if (getLegalMoves(state).length === 0) return opponent(state.turn);
  if (state.ply >= MAX_PLIES) return human > ai ? "human" : ai > human ? "ai" : "draw";
  return null;
}

// ---- AI ----

const AI_DEPTH = 2;
const WIN_SCORE = 10_000;

// Hodnocení pozice z pohledu AI: počet kamenů a o něco méně pohyblivost
function evaluate(state: LatState): number {
  const material = countStones(state.cells, "ai") - countStones(state.cells, "human");
  const mobility = (player: LatPlayer) =>
    state.cells.reduce(
      (sum, c, i) => sum + (c === player ? getMovesFrom(state.cells, i).length : 0),
      0
    );
  return material * 100 + (mobility("ai") - mobility("human"));
}

function search(state: LatState, depth: number, alpha: number, beta: number): number {
  const result = getResult(state);
  if (result === "ai") return WIN_SCORE + depth;
  if (result === "human") return -WIN_SCORE - depth;
  if (result === "draw") return 0;
  if (depth === 0) return evaluate(state);

  const maximizing = state.turn === "ai";
  let best = maximizing ? -Infinity : Infinity;
  for (const move of getLegalMoves(state)) {
    const score = search(applyMove(state, move), depth - 1, alpha, beta);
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
 * Vybere tah AI prohledáváním alfa-beta do hloubky AI_DEPTH; mezi stejně dobrými tahy náhodně.
 * @param {LatState} state - Stav, ve kterém je na tahu AI.
 * @returns {LatMove} - Zvolený tah.
 */
export function chooseAiMove(state: LatState): LatMove {
  let bestScore = -Infinity;
  let bestMoves: LatMove[] = [];
  for (const move of getLegalMoves(state)) {
    const score = search(applyMove(state, move), AI_DEPTH - 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
