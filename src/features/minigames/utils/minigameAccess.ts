import { AGE_ORDER } from "@/core/types/game";
import type { Age, ResourceAmounts } from "@/core/types/game";
import { MINIGAMES_CONFIG } from "../config/minigamesConfig";
import type { MinigameId, MinigameOutcome } from "../types";

// Údaje z hlavní hry potřebné k rozhodnutí, zda lze partii začít
interface StartContext {
  settlementAge: Age;
  lastPlayedAt: string | undefined;
  availableStake: number;
}

export function isMinigameId(id: string): id is MinigameId {
  return id in MINIGAMES_CONFIG;
}

export function isMinigameUnlocked(id: MinigameId, age: Age): boolean {
  return AGE_ORDER.indexOf(age) >= AGE_ORDER.indexOf(MINIGAMES_CONFIG[id].minAge);
}

/**
 * Spočítá, kolik sekund zbývá, než lze minihru hrát znovu.
 * @param {MinigameId} id - Minihra, jejíž cooldown se počítá.
 * @param {string | undefined} lastPlayedAt - Čas začátku poslední partie (ISO), nebo undefined.
 * @param {number} now - Aktuální čas v milisekundách.
 * @returns {number} - Celé sekundy do konce cooldownu, 0 pokud lze hrát.
 */
export function getCooldownRemaining(
  id: MinigameId,
  lastPlayedAt: string | undefined,
  now: number = Date.now()
): number {
  if (!lastPlayedAt) return 0;
  const readyAt = new Date(lastPlayedAt).getTime() + MINIGAMES_CONFIG[id].cooldownSeconds * 1000;
  return Math.max(0, Math.ceil((readyAt - now) / 1000));
}

// Rozsah sázky omezený i zásobou suroviny hráče
export function getStakeLimits(id: MinigameId, available: number): { min: number; max: number } {
  const { min, max } = MINIGAMES_CONFIG[id].stake;
  return { min, max: Math.max(min, Math.min(max, Math.floor(available))) };
}

/**
 * Ověří, zda lze začít partii: hra je odemčená věkem sídla, neběží cooldown a sázka je v
 * povoleném rozsahu a hráč na ni má.
 * @param {MinigameId} id - Minihra, kterou chce hráč hrát.
 * @param {StartContext} context - Věk sídla, čas poslední partie a zásoba suroviny na sázku.
 * @param {number} stake - Vsazené množství.
 * @param {number} now - Aktuální čas v milisekundách.
 * @returns {boolean} - true, pokud lze partii začít.
 */
export function canStartMinigame(
  id: MinigameId,
  context: StartContext,
  stake: number,
  now: number = Date.now()
): boolean {
  const { min, max } = MINIGAMES_CONFIG[id].stake;
  return (
    isMinigameUnlocked(id, context.settlementAge) &&
    getCooldownRemaining(id, context.lastPlayedAt, now) === 0 &&
    Number.isInteger(stake) &&
    stake >= min &&
    stake <= max &&
    stake <= context.availableStake
  );
}

function mergeAmounts(a: ResourceAmounts, b: ResourceAmounts): ResourceAmounts {
  const result: ResourceAmounts = { ...a };
  for (const [key, value] of Object.entries(b) as [keyof ResourceAmounts, number][]) {
    result[key] = (result[key] ?? 0) + value;
  }
  return result;
}

/**
 * Spočítá suroviny, které hráč dostane po skončení partie (sázka už byla odečtena při startu).
 * @param {MinigameId} id - Odehraná minihra.
 * @param {MinigameOutcome} outcome - Výsledek partie z pohledu hráče.
 * @param {number} stake - Vsazené množství.
 * @returns {ResourceAmounts} - Suroviny k připsání; při prohře prázdný objekt.
 */
export function getMinigameReward(
  id: MinigameId,
  outcome: MinigameOutcome,
  stake: number
): ResourceAmounts {
  const { reward, stake: stakeRules } = MINIGAMES_CONFIG[id];
  if (outcome === "loss") return {};
  const stakeReturn = outcome === "win" ? stake * stakeRules.winMultiplier : stake;
  const base = outcome === "win" ? reward.win : reward.draw;
  return stakeReturn > 0 ? mergeAmounts(base, { [stakeRules.resource]: stakeReturn }) : base;
}
