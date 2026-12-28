import type { Age, CityFocusId, ResourceKey } from "@/core/types/game";

export interface CityFocusConfig {
  label: string;
  description: string;
  // Podíl, o který se změní produkce surovin sídla (0.25 = +25 %)
  production: Partial<Record<ResourceKey, number>>;
}

export const CITY_FOCUSES: Record<CityFocusId, CityFocusConfig> = {
  trade: {
    label: "Obchodní město",
    description: "Kupci a směnárníci mají přednost před řemeslníky.",
    production: { stribro: 0.25, zlato: 0.15, drevo: -0.15, kamen: -0.15 },
  },
  craft: {
    label: "Řemeslné město",
    description: "Dílny pracují naplno, na politiku nezbývá čas.",
    production: { drevo: 0.25, kamen: 0.25, zelezo: 0.25, vliv: -0.15 },
  },
  administration: {
    label: "Správní město",
    description: "Úředníci a senátoři budují tvou moc, obchod ustupuje.",
    production: { vliv: 0.3, stribro: -0.1 },
  },
};

export const CITY_FOCUS = {
  // Funkční budova, bez které zaměření nejde zvolit ani neplatí
  buildingKey: "radnice",
  minAge: "Město" as Age,
  // Cena změny; první volba je zdarma
  changeCost: { vliv: 500 },
  // Herní sekundy, než lze zaměření znovu změnit
  cooldown: 900,
};
