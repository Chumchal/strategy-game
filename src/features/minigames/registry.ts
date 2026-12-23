import dynamic from "next/dynamic";
import type { MinigameBoardProps, MinigameDefinition, MinigameId } from "./types";

// Desky se načítají až při otevření partie, stránka miniher tak zůstává lehká
const board = (loader: () => Promise<React.ComponentType<MinigameBoardProps>>) =>
  dynamic(loader, { ssr: false });

/**
 * Seznam všech miniher v pořadí, ve kterém se zobrazují. Nová minihra sem přidá svou položku;
 * pravidla napojení na hlavní hru (odměny, sázka, věk) patří do config/minigamesConfig.ts.
 */
export const MINIGAMES: MinigameDefinition[] = [
  {
    id: "terniLapilli",
    name: "Terni lapilli",
    origin: "„Tři kamínky“ – mřížky vyryté do schodů fóra a bazilik",
    description: "Postav tři kameny do řady dřív než soupeř.",
    rules: [
      "Každý hráč má tři kameny a střídavě je klade na průsečíky čar.",
      "Po položení všech kamenů se kameny posouvají po čáře na sousední volné pole.",
      "Vyhrává, kdo první vytvoří řadu tří kamenů. Po 30 tazích je remíza.",
    ],
    Board: board(() =>
      import("./games/terniLapilli/TerniLapilliBoard").then((m) => m.TerniLapilliBoard)
    ),
  },
  {
    id: "tali",
    name: "Tali",
    origin: "Kůstky z ovčích hlezenních kostí, oblíbené od taveren po císařský dvůr",
    description: "Hoď čtyřmi astragaly a přehoď soupeře.",
    rules: [
      "Kůstka má strany 1, 3, 4 a 6; jednička a šestka padají vzácně.",
      "Nejlepší hod je Venus (všechny strany různé), nejhorší Canis (samé jedničky), jinak rozhoduje součet.",
      "V každém kole smíš jednou přehodit vybrané kůstky.",
      "Vyhrává, kdo první získá tři kola.",
    ],
    Board: board(() => import("./games/tali/TaliBoard").then((m) => m.TaliBoard)),
  },
  {
    id: "duodecimScripta",
    name: "Duodecim scripta",
    origin: "„Dvanáct znaků“ – závodní hra na třech řadách, předchůdce vrhcábů",
    description: "Proveď všech pět kamenů dráhou dřív než soupeř.",
    rules: [
      "Každý tah se hází třemi kostkami, každá posune jeden kámen.",
      "Osamělý soupeřův kámen vyhodíš zpět na start; dva kameny na poli blokují.",
      "Vyvádět smíš, až jsou všechny tvé kameny v poslední řadě.",
    ],
    Board: board(() =>
      import("./games/duodecimScripta/DuodecimScriptaBoard").then((m) => m.DuodecimScriptaBoard)
    ),
  },
  {
    id: "latrunculi",
    name: "Latrunculi",
    origin: "„Hra žoldnéřů“ – válečná desková hra římských legionářů",
    description: "Obkličuj soupeřovy kameny a vyřaď jeho vojsko.",
    rules: [
      "Kameny táhnou jako věž o libovolný počet volných polí.",
      "Soupeřův kámen zajmeš, když ho tahem sevřeš mezi dva své kameny v řadě nebo sloupci.",
      "Prohrává, komu zbude jediný kámen nebo kdo nemůže táhnout; po 120 tazích rozhoduje počet kamenů.",
    ],
    Board: board(() => import("./games/latrunculi/LatrunculiBoard").then((m) => m.LatrunculiBoard)),
  },
];

export function getMinigameDefinition(id: MinigameId): MinigameDefinition | undefined {
  return MINIGAMES.find((g) => g.id === id);
}
