import type { HexCoord } from "@/core/types/game";
import { addHex, HEX_DIRECTIONS, hexKey, isSameHex } from "./hexUtils";

interface QueueItem {
  coord: HexCoord;
  cost: number;
}

// Vloží položku do haldy s nejlevnější položkou na začátku
function pushItem(heap: QueueItem[], item: QueueItem) {
  let index = heap.push(item) - 1;
  while (index > 0) {
    const parent = (index - 1) >> 1;
    if (heap[parent].cost <= heap[index].cost) break;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}

// Vyjme z haldy nejlevnější položku
function popItem(heap: QueueItem[]): QueueItem | undefined {
  const top = heap[0];
  const last = heap.pop();
  if (!last || heap.length === 0) return top;
  heap[0] = last;
  let index = 0;
  for (;;) {
    const left = index * 2 + 1;
    let smallest = index;
    if (left < heap.length && heap[left].cost < heap[smallest].cost) smallest = left;
    if (left + 1 < heap.length && heap[left + 1].cost < heap[smallest].cost) smallest = left + 1;
    if (smallest === index) return top;
    [heap[smallest], heap[index]] = [heap[index], heap[smallest]];
    index = smallest;
  }
}

export interface HexPath {
  path: HexCoord[];
  cost: number;
}

/**
 * Najde nejlevnější trasu mezi dvěma poli (Dijkstrův algoritmus).
 * @param {HexCoord} from - Výchozí pole.
 * @param {HexCoord} to - Cílové pole.
 * @param {Function} getStepCost - Cena kroku mezi sousedními poli; null = tudy projít nelze.
 * @returns {HexPath | null} - Trasa včetně obou konců a její cena, nebo null, když nevede.
 */
export function findPath(
  from: HexCoord,
  to: HexCoord,
  getStepCost: (from: HexCoord, to: HexCoord) => number | null
): HexPath | null {
  const best = new Map([[hexKey(from), 0]]);
  const previous = new Map<string, HexCoord>();
  const heap: QueueItem[] = [{ coord: from, cost: 0 }];

  for (let item = popItem(heap); item; item = popItem(heap)) {
    const { coord, cost } = item;
    if (cost > (best.get(hexKey(coord)) ?? Infinity)) continue;
    if (isSameHex(coord, to)) {
      const path = [coord];
      for (let p = previous.get(hexKey(coord)); p; p = previous.get(hexKey(p))) path.unshift(p);
      return { path, cost };
    }
    for (const direction of HEX_DIRECTIONS) {
      const next = addHex(coord, direction);
      const step = getStepCost(coord, next);
      if (step === null) continue;
      const total = cost + step;
      if (total >= (best.get(hexKey(next)) ?? Infinity)) continue;
      best.set(hexKey(next), total);
      previous.set(hexKey(next), coord);
      pushItem(heap, { coord: next, cost: total });
    }
  }
  return null;
}
