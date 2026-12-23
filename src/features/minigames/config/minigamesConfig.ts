import type { MinigameId, MinigameRules } from "../types";

/**
 * Společná konfigurace všech miniher: od jakého věku sídla jsou dostupné, jak dlouho se po
 * začátku partie nedají hrát znovu, jaké suroviny přináší výhra či remíza a jaká se dá vsadit
 * surovina. Suroviny jsou libovolné klíče ResourceKey, takže je lze kdykoli zaměnit.
 *
 * Výhra: reward.win + sázka × stake.winMultiplier. Remíza: reward.draw + vrácená sázka.
 * Prohra: sázka propadá.
 */
export const MINIGAMES_CONFIG: Record<MinigameId, MinigameRules> = {
  terniLapilli: {
    minAge: "Osada",
    cooldownSeconds: 120,
    reward: { win: { stribro: 5 }, draw: { stribro: 1 } },
    stake: { resource: "stribro", min: 0, max: 20, winMultiplier: 2 },
  },
  tali: {
    minAge: "Vesnice",
    cooldownSeconds: 180,
    reward: { win: { stribro: 10 }, draw: {} },
    stake: { resource: "stribro", min: 0, max: 50, winMultiplier: 2 },
  },
  duodecimScripta: {
    minAge: "Město",
    cooldownSeconds: 300,
    reward: { win: { zlato: 5 }, draw: { zlato: 1 } },
    stake: { resource: "zlato", min: 0, max: 20, winMultiplier: 2 },
  },
  latrunculi: {
    minAge: "Provincie",
    cooldownSeconds: 600,
    reward: { win: { vliv: 150 }, draw: { vliv: 30 } },
    stake: { resource: "vliv", min: 0, max: 300, winMultiplier: 2 },
  },
};
