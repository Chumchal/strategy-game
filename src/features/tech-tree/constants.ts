import type { ResourceKey } from "@/core/types/game";
import type { BuildingCategory } from "@/features/buildings/utils/buildingUtils";

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  jidlo: "Jídlo",
  drevo: "Dřevo",
  kamen: "Kámen",
  zelezo: "Železo",
  stribro: "Stříbro",
  zlato: "Zlato",
  vliv: "Vliv",
};

export const RESOURCE_BADGE: Record<ResourceKey, string> = {
  jidlo: "bg-green-900/50 text-green-300 border-green-700/50",
  drevo: "bg-amber-900/50 text-amber-300 border-amber-700/50",
  kamen: "bg-stone-800/50 text-stone-300 border-stone-600/50",
  zelezo: "bg-slate-800/50 text-slate-300 border-slate-600/50",
  stribro: "bg-slate-700/40 text-slate-200 border-slate-500/50",
  zlato: "bg-yellow-900/50 text-yellow-300 border-yellow-700/50",
  vliv: "bg-purple-900/50 text-purple-300 border-purple-700/50",
};

export const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  food: "Jídlo",
  production: "Výroba",
  housing: "Bydlení",
  public: "Veřejné",
};

// Levý barevný pruh na kartě
export const CATEGORY_ACCENT: Record<BuildingCategory, string> = {
  food: "bg-green-500",
  production: "bg-stone-400",
  housing: "bg-blue-500",
  public: "bg-yellow-500",
};

// Rámeček karty
export const CATEGORY_BORDER: Record<BuildingCategory, string> = {
  food: "border-green-700/50",
  production: "border-stone-600/50",
  housing: "border-blue-700/50",
  public: "border-yellow-700/50",
};

// Text kategorie v badgi
export const CATEGORY_TEXT: Record<BuildingCategory, string> = {
  food: "text-green-400",
  production: "text-stone-300",
  housing: "text-blue-400",
  public: "text-yellow-400",
};

// Aktivní stav filtrovacího tlačítka
export const CATEGORY_FILTER_ACTIVE: Record<BuildingCategory, string> = {
  food: "border-green-500 bg-green-500/20 text-green-300",
  production: "border-stone-400 bg-stone-400/20 text-stone-200",
  housing: "border-blue-500 bg-blue-500/20 text-blue-300",
  public: "border-yellow-500 bg-yellow-500/20 text-yellow-300",
};

export const AGE_SUBTITLES: Record<string, string> = {
  Osada: "Počátek",
  Vesnice: "Rozvoj",
  Město: "Rozkvět",
  Provincie: "Moc",
  Říše: "Sláva",
};

// Barvy záhlaví věků
export const AGE_HEADER_COLOR: Record<string, string> = {
  Osada: "text-stone-400",
  Vesnice: "text-green-400",
  Město: "text-blue-400",
  Provincie: "text-purple-400",
  Říše: "text-yellow-400",
};
