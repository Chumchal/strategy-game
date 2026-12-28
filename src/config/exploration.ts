import type { TerrainKey } from "@/config/map";
import type { ResourceAmounts } from "@/core/types/game";

export const EXPLORATION = {
  // Budova, kterou musí mít postavenou aspoň jedno sídlo
  requiredBuilding: "vesnickydum",
  // Zásoby pro zvědy na cestu
  cost: { jidlo: 60 } as ResourceAmounts,
  // Sekundy reálného času: základ + za každé pole vzdálenosti od nejbližšího sídla
  baseSeconds: 10,
  secondsPerHex: 8,
};

// Násobič nálezu podle vzdálenosti pole od středu mapy; platí první vyhovující řádek
export const FIND_MULTIPLIERS: { maxRadius: number; multiplier: number }[] = [
  { maxRadius: 2, multiplier: 1 },
  { maxRadius: 4, multiplier: 2 },
  { maxRadius: Infinity, multiplier: 3 },
];

export interface FindConfig {
  label: string;
  // Text zprávy o návratu zvědů
  text: string;
  reward: ResourceAmounts;
  // Váha nálezu podle terénu; chybějící terén = nález tam nevznikne
  weights: Partial<Record<TerrainKey, number>>;
}

// Co mohou zvědové na poli najít
export const FINDS: FindConfig[] = [
  {
    label: "Nic zajímavého",
    text: "Zvědové prošli celý kraj, ale vrátili se s prázdnou.",
    reward: {},
    weights: { plain: 3, forest: 3, hills: 3, mountains: 3, water: 3 },
  },
  {
    label: "Padlé kmeny",
    text: "Vichřice tu porazila staré duby. Dřevo stačilo jen odvézt.",
    reward: { drevo: 150 },
    weights: { forest: 4 },
  },
  {
    label: "Opuštěný lom",
    text: "Ve svahu zůstal zarostlý lom s hromadou nalámaného kamene.",
    reward: { kamen: 100 },
    weights: { hills: 4 },
  },
  {
    label: "Stará štola",
    text: "V horách zvědové objevili opuštěnou štolu se zásobou železné rudy.",
    reward: { zelezo: 40 },
    weights: { mountains: 6 },
  },
  {
    label: "Lovná zvěř",
    text: "Kraj je plný zvěře. Zvědové se vrátili s bohatým úlovkem.",
    reward: { jidlo: 200 },
    weights: { plain: 3, forest: 2 },
  },
  {
    label: "Hejna ryb",
    text: "Voda se tu hemží rybami. Sítě byly plné během chvíle.",
    reward: { jidlo: 200 },
    weights: { water: 6 },
  },
  {
    label: "Opuštěná svatyně",
    text: "Zvědové obnovili zapomenutou svatyni. Zpráva o tvé zbožnosti se rychle roznesla.",
    reward: { vliv: 15 },
    weights: { plain: 3, hills: 2 },
  },
  {
    label: "Ztracený měšec",
    text: "U cesty ležel měšec se stříbrem. Majitel se nenašel.",
    reward: { stribro: 10 },
    weights: { plain: 1, forest: 1, hills: 1, mountains: 1, water: 1 },
  },
];
