import type { BanditCamp, GameState, MapState, Resources } from "@/core/types/game";
import type { Rng } from "@/features/military/utils/threatUtils";

// Hodnoty, které se během jedné vojenské smyčky mění napříč sídly
export interface TickContext {
  resources: Resources;
  messages: GameState["messages"];
  stats: NonNullable<GameState["militaryStats"]>;
  // Tábory banditů; kroky smyčky je nahrazují novým polem
  camps: BanditCamp[];
  map: MapState | undefined;
  gameSpeed: number;
  rng: Rng;
  // false = nové útoky nevznikají a jejich odpočty stojí; ohlášené útoky doběhnou
  newThreats: boolean;
  // Násobiče tempa a síly útoků podle úrovně útoků v nastavení
  frequency: number;
  strength: number;
  // Zda má legáta kdo platit a jmenovat a zda smí řídit mobilizaci
  legateReady: boolean;
  legateMobilizes: boolean;
}

// Nahradí tábor v kontextu jeho novou podobou, nebo ho odebere (null)
export function replaceCamp(ctx: TickContext, id: string, camp: BanditCamp | null): void {
  ctx.camps = camp
    ? ctx.camps.map((c) => (c.id === id ? camp : c))
    : ctx.camps.filter((c) => c.id !== id);
}
