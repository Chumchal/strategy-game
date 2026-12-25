import type { ResourceAmounts, ResourceKey, Resources } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { BASIC_TRADE_KEYS, TRADING_CONFIG } from "../config/tradingConfig";
import type { BasicTradeKey } from "../config/tradingConfig";

function isBasicTradeKey(key: ResourceKey): key is BasicTradeKey {
  return (BASIC_TRADE_KEYS as readonly ResourceKey[]).includes(key);
}

/**
 * Kurz suroviny vůči stříbru upravený o bonus bezpečných cest.
 * @param {BasicTradeKey} key - Obchodovaná surovina.
 * @param {number} bonus - Zlepšení kurzu, např. 0.15 = +15 %.
 * @returns {{ sell: number; buy: number }} - Kolik suroviny se prodá za 1 stříbro a kolik se za něj koupí.
 */
export function getTradeExchange(key: BasicTradeKey, bonus = 0): { sell: number; buy: number } {
  const { sell, buy } = TRADING_CONFIG.basicTrades[key];
  return { sell: Math.round(sell / (1 + bonus)), buy: Math.round(buy * (1 + bonus)) };
}

// Aktivní dohody spolu s kurzem dané suroviny
function getActiveAgreements(agreements: ResourceAmounts, bonus: number) {
  return getResourceEntries(agreements).flatMap(([key, rate]) =>
    rate && isBasicTradeKey(key) ? [{ key, rate, exchange: getTradeExchange(key, bonus) }] : []
  );
}

// Plánovaná změna suroviny (včetně stříbra) za sekundu bez ohledu na dostupné zásoby
export function getAgreementRate(agreements: ResourceAmounts, key: ResourceKey, bonus = 0): number {
  const active = getActiveAgreements(agreements, bonus);
  if (key !== "stribro") return active.find((a) => a.key === key)?.rate ?? 0;
  return active.reduce(
    (sum, { rate, exchange }) =>
      rate < 0 ? sum + Math.abs(rate) / exchange.sell : sum - rate / exchange.buy,
    0
  );
}

/**
 * Provede obchodní dohody za jednu herní smyčku, omezené dostupnými zásobami.
 * @param {ResourceAmounts} delta - Změna surovin z produkce, ke které se obchod přičte.
 * @param {Resources} resources - Zásoby před započtením delty.
 * @param {ResourceAmounts} agreements - Dohody za sekundu; kladná hodnota = nákup, záporná = prodej.
 * @param {number} gameSpeed - Rychlost hry.
 * @param {number} bonus - Zlepšení kurzu díky bezpečným cestám.
 * @returns {ResourceAmounts} - Nová delta včetně provedených obchodů.
 */
export function applyTradeAgreements(
  delta: ResourceAmounts,
  resources: Resources,
  agreements: ResourceAmounts,
  gameSpeed: number,
  bonus = 0
): ResourceAmounts {
  const result = { ...delta };
  const getAvailable = (key: ResourceKey) =>
    Math.max(0, (resources[key] ?? 0) + (result[key] ?? 0));
  const add = (key: ResourceKey, amount: number) => {
    result[key] = (result[key] ?? 0) + amount;
  };

  for (const { key, rate, exchange } of getActiveAgreements(agreements, bonus)) {
    const scaledRate = rate * gameSpeed;
    if (scaledRate < 0) {
      // Prodej: odebrat surovinu, přidat stříbro
      const sold = Math.min(Math.abs(scaledRate), getAvailable(key));
      if (sold > 0) {
        add(key, -sold);
        add("stribro", sold / exchange.sell);
      }
    } else {
      // Nákup: odebrat stříbro, přidat surovinu
      const silver = Math.min(scaledRate / exchange.buy, getAvailable("stribro"));
      if (silver > 0) {
        add(key, silver * exchange.buy);
        add("stribro", -silver);
      }
    }
  }
  return result;
}
