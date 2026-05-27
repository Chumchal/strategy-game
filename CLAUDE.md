# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Přehled projektu

Starořímská real-time budovatelská strategie (city-builder), 2D izometrický pohled. Postavená na Next.js 16 (App Router), React 19, TypeScript a Tailwind CSS v4.

- **Mapa**: 60×60 izometrická mřížka; v UI dvě gridy: `main` (produkční oblast) a `city` (centrum města)
- **Čas**: Plynulý s pauzou a změnou rychlosti (1x, 2x, 3x)
- **Suroviny (7)**: `jidlo`, `drevo`, `kamen`, `zelezo`, `stribro`, `zlato`, `vliv`
- **Věky (5)**: Osada → Vesnice → Město → Provincie → Říše
- **Sociální třídy**: `otroci`, `plebejci`, `patricijove`

Detailní game design: `docs/game-design.md`

## Příkazy

Spouštějí se z kořenového adresáře repozitáře:

- `npm run dev` – vývojový server (http://localhost:3000)
- `npm run build` – produkční sestavení
- `npm run lint` – ESLint (flat config, next/core-web-vitals + next/typescript)

## Architektura

- **Framework**: Next.js 16 App Router (`src/app/`)
- **Stylování**: Tailwind CSS v4 přes `@tailwindcss/postcss`
- **Alias cest**: `@/*` → `./src/*`
- **TypeScript**: strict mód

### Stránky

| Route | Soubor |
|-------|--------|
| `/` | `src/app/page.tsx` – hlavní menu |
| `/game` | `src/app/game/page.tsx` – herní obrazovka |
| `/tech-tree` | `src/app/tech-tree/page.tsx` – strom technologií |

### Struktura `src/`

```
core/
  types/        – game.ts (GameState, Settlement, Construction, GridId, ResourceKey, Age…)
                  settings.ts
  hooks/        – useLocalStorage.ts
  contexts/     – GameContext.tsx (veškerá herní logika), SettingsContext.tsx, Providers.tsx

features/
  buildings/    – utils/buildingUtils.ts, components/, contexts/BuildPlacementContext.tsx
  construction/ – utils/constructionUtils.ts, hooks/useConstructionQueue.ts, components/
  grids/        – types.ts (IGridConfig), utils/gridCellUtils.ts, components/GridPanel.tsx, GridCellDialog.tsx
  cityCenter/   – components/CityGridPanel.tsx
  settlements/  – components/ (SettlementDetail, SettlementPanel, FoundSettlementModal…)
  resources/    – hooks/useResourceProduction.ts, components/
  population/   – components/PopulationPanel.tsx
  age/          – utils/ageUtils.ts, components/
  production/   – components/ProductionPanel.tsx
  events/       – components/EventLogPanel.tsx
  tech-tree/    – types.ts, constants.ts, utils/techTreeUtils.ts, components/

shared/
  ui/           – Button, RadioGroup, Slider, TextInput, ToggleSwitch, CollapsiblePanel
  layout/       – GameHeader.tsx, ClockPanel.tsx, PlayerSidebar.tsx
  menu/         – MainMenu.tsx, SettingsPanel.tsx, ConfirmModal.tsx

config/
  buildings/    – food.ts, production.ts, housing.ts, public.ts, grid.ts, cityGrid.ts
                  index.ts (merger – přidává pole `category` ke každé budově)
                  types.ts
  resourceProduction.json, gameDefaults.json, playerAgeRequirements.json, settlementAgeRequirements.json
```

## Klíčové koncepty

### Stav hry

Uložen v `localStorage` pod klíčem `"roma-game-state"`. Přistupuje se přes `useGame()` z `GameContext`. Veškerá mutace stavu jde výhradně přes `GameContext` (buildBuilding, upgradeBuilding, completeConstruction, foundSettlement atd.).

### Produkce surovin

- Logika v `useResourceProduction` (interval 1 s)
- Produkce = `baseRate × effectiveMultiplier × gameSpeed`
- `effectiveMultiplier` = `productionMultipliers` sídla + součet `multiplierBonus` z budov v `affects`
- **Zlato a stříbro**: výchozí multiplier = 0 → produkují se **jen** pokud sídlo má vilu
- Spotřeba jídla: otrok 0.1/s, plebejec 0.2/s, patricij 0.5/s

### Stavba a fronta výstavby

- `Construction` objekt v `gameState.constructions` drží `startedAt` (ISO string) a `duration` (sekundy)
- `useConstructionQueue` (interval 500 ms) kontroluje dokončení a volá `completeConstruction`
- Počet souběžných staveb závisí na věku (`getMaxConcurrentSlots` v `constructionUtils.ts`)
- Výběr budovy k umístění probíhá přes `BuildPlacementContext` (`pendingBuildKey`)

### Dvě gridy

`GridId = "main" | "city"`. Každá grid má svůj config implementující interface `IGridConfig`:

| Grid | Config | Soubor |
|------|--------|--------|
| `main` | `mainGridConfig` | `src/config/buildings/grid.ts` |
| `city` | `cityGridConfig` | `src/config/buildings/cityGrid.ts` |

`IGridConfig` (viz `src/features/grids/types.ts`) definuje: `getGridSize(age)`, `getGridMaxCols()`, `getGridMerges()`, `getAbsorbedCells()`, `getCellRule(cell)`, `isBuildingAllowedOnCell(key, category, cell)`.

Velikosti gridů podle věku:
- `main`: Osada/Vesnice → 11×5, Město/Provincie → 15×7, Říše → 15×10
- `city`: Město/Provincie → 11×5, ostatní → 15×7

Buňky mohou být sloučeny (`GridMerge`) – primární buňka je top-left, pohlcené buňky se renderují jako součást té primární. `SettlementBuilding` nese `gridPosition` (číslo buňky, 1-based) a `gridId`.

Omezení buněk (`GridCellRule`): `allowedCategories` nebo `allowedBuildings` – buňky bez záznamu přijímají vše. Budovy mají volitelné pole `allowedGrids: ("main" | "city")[]`.

### Konfigurace budov

Definovány jako `.ts` (ne JSON) v `src/config/buildings/`. Typ `BuildingConfigEntry` (v `buildingUtils.ts`):

- `maxPerSettlementByAge` – maximální počet na sídlo podle věku (bere nejvyšší dosažený věk)
- `maxLevelByAge` – maximální level podle věku
- `levels[].multiplierBonus` – číslo (stejný bonus pro všechny `affects`) nebo `Partial<Record<ResourceKey, number>>` (per surovina)
- `levels[].requires` – `(string | string[])[]` – AND podmínky, položka pole jako array = OR
- `levels[].settlementRequires` – `{ buildingKey, minCount?, minLevel? }[]`
- `buildTimeMultiplier` – násobič doby stavby
- `allowedGrids` – omezení na konkrétní gridy

### Sídla

- Nové sídlo má věk o jedna nižší než rodič; nelze zakládat z věku Osada; max 5 podsídel
- Produkce se sčítá přes všechna sídla
- Věk sídla a věk hráče jsou oddělené (`settlement.age` vs `gameState.age`)

## Komunikace

Veškerá komunikace s uživatelem probíhá v češtině.
