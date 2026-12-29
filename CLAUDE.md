# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Přehled projektu

**Roma Aeterna** – starořímská real-time budovatelská strategie (city-builder) bez bojového systému, singleplayer. Postavená na Next.js 16 (App Router), React 19, TypeScript a Tailwind CSS v4. Běží celá v prohlížeči, bez backendu.

- **Zobrazení**: sídlo jako karty budov nebo mřížka; mřížky jsou dvě: `main` (předměstí, produkce) a `city` (centrum města)
- **Čas**: plynulý, rychlost 1x, 2x, 3x. Pauza celé hry neexistuje, pozastavit lze jen jednotlivé budovy
- **Suroviny (7)**: `jidlo`, `drevo`, `kamen`, `zelezo`, `stribro`, `zlato`, `vliv` – globální, sdílené všemi sídly
- **Věky sídla (5, typ `Age`)**: Osada → Vesnice → Město → Provincie → Říše
- **Hodnosti hráče (5, typ `PlayerAge`)**: Tribun → Prétor → Konzul → Prokonzul → Imperátor
- **Sociální třídy**: `otroci`, `plebejci`, `patricijove`

`docs/game-design.md` je původní návrh a místy neodpovídá kódu (počet surovin, obchod, izometrická mapa 60×60, pauza). Při rozporu platí kód.

## Příkazy

Spouštějí se z kořenového adresáře repozitáře:

- `npm run dev` – vývojový server (http://localhost:3000)
- `npm run build` – produkční sestavení včetně typové kontroly
- `npm run lint` – ESLint (flat config, next/core-web-vitals + next/typescript)

Testy v projektu nejsou. Lint je čistý (0 chyb, 0 varování); udržuj ho tak.

## Architektura

- **Framework**: Next.js 16 App Router (`src/app/`)
- **Stylování**: Tailwind CSS v4 přes `@tailwindcss/postcss`; barvy `roman-*` a světlý motiv (`html.light`) v `src/app/globals.css`
- **Ikony**: `lucide-react` a vlastní ikony surovin v `src/shared/ui/resourceIcons/`
- **Formátování**: Prettier (`.prettierrc`, šířka 100, řazení Tailwind tříd)
- **Alias cest**: `@/*` → `./src/*`
- **TypeScript**: strict mód

### Stránky

| Route | Soubor |
|-------|--------|
| `/` | `src/app/page.tsx` – hlavní menu |
| `/game` | `src/app/game/page.tsx` – herní obrazovka, spouští všechny herní smyčky |
| `/tech-tree` | `src/app/tech-tree/page.tsx` – strom budov |
| `/map` | `src/app/map/page.tsx` – mapa říše, běží na ní i herní smyčky |
| `/minigames` | `src/app/minigames/page.tsx` – minihry (Ludi), běží na ní i herní smyčky |

### Struktura `src/`

```
core/
  types/        – game.ts (GameState, Settlement, Construction, Age, PlayerAge, GridId…), settings.ts
  state/        – čisté přechody herního stavu `(state, ...args) => GameState` podle oblastí
  utils/        – population.ts, resources.ts (počítání s obyvateli a surovinami)
  hooks/        – useLocalStorage.ts (synchronizuje všechny instance se stejným klíčem), useGameTick.ts
                  (sekundová herní smyčka), useGameLoops.ts (spouští všechny smyčky), useRerenderInterval.ts,
                  useWholeAmounts.ts, useEscapeKey.ts
  contexts/     – GameContext.tsx (obaluje přechody z core/state), SettingsContext.tsx, Providers.tsx

features/
  age/            – postup hráče i sídel: utils/playerAgeUtils.ts, utils/settlementAgeUtils.ts,
                    components/ConditionRow.tsx (řádek podmínky, sdílí ho i zakládání sídel)
  buildings/      – contexts/BuildPlacementContext.tsx, components/ (card/, grid/, sidebar/),
                    utils/: buildingUtils.ts (jen re-export) a tematické soubory configUtils,
                    requirementUtils, workerUtils, productionUtils, availabilityUtils; buildingLabels
  cityEvents/     – městské události: utils/cityEventUtils.ts, hooks/useCityEvents.ts, CityEventBanner, CityEventDialog
  cityCenter/     – CityGridPanel.tsx (GridPanel s konfigurací city)
  construction/   – fronta výstavby
  events/         – zprávy hráči: EventLogPanel, MessageDialog, utils/messageUtils.ts
  exploration/    – průzkum polí mapy zvědy: utils/explorationUtils.ts, hooks/useExploration.ts,
                    components/ExploreSection.tsx (část panelu mapy)
  map/            – mapa říše: utils/ (hexUtils, terrainUtils, territoryUtils, pathUtils, travelUtils,
                    roadNetworkUtils, placementUtils, threatMapUtils), hooks/ (useRoadConstruction, useMapView),
                    components/ (WorldMap, MapLayout, MapSidePanel, MapPositionPicker, layers/)
  military/       – vojsko: utils/armyUtils.ts (kapacita, síla obrany, hlídky, žold), utils/threatUtils.ts
                    (útoky, bitvy, bezpečnost, bezpečnost cest, oprava), utils/expeditionUtils.ts (výpravy),
                    utils/banditCampUtils.ts (tábory banditů, akce oddílů, obtěžování),
                    utils/garrisonUtils.ts, utils/legateUtils.ts a legateBonusUtils.ts (legát),
                    utils/triumphUtils.ts, utils/militaryMessages.ts (zprávy),
                    utils/tradeBonusUtils.ts, hooks/useMilitary.ts, MilitaryPanel (+ PatrolSection, MobilizationSection,
                    BanditCampsSection, ExpeditionSection, GarrisonSection, TriumphSection), UnitSliders,
                    ThreatBanner, RepairButton, okno Kůrie:
                    CuriaDialog (+ LegateCard), LegateSummary, LegateLeadToggle
  minigames/      – minihry: config/minigamesConfig.ts (odměny, sázky, cooldowny, věk), registry.ts,
                    games/<id>/ (engine.ts + deska), hooks/useMinigames.ts (jediný most na useGame)
  grids/          – GridPanel, GridCell, components/dialog/ (dialog buňky), utils/gridCellUtils.ts,
                    utils/createGridConfig.ts (továrna na IGridConfig), utils/adjacencyUtils.ts (bonusy sousedství)
  operatingCosts/ – provozní náklady budov
  population/, production/ – panely
  quests/         – config/ (úkoly podle hodnosti hráče), utils/questUtils.ts, hooks/useQuestProgress.ts
  resources/      – hooks/useResourceProduction.ts, utils/resourceRateUtils.ts, InlineResourceBar
  satisfaction/   – spokojenost obyvatel: utils/satisfactionUtils.ts (potřeby a cíl), utils/satisfactionEffects.ts
                    (vliv na produkci), hooks/useSatisfaction.ts, SatisfactionPanel
  saves/          – 3 ukládací sloty
  settlements/    – SettlementDetail (hlavní plocha hry), zakládání a přejmenování sídel, SettlementLink, SettlementSelect
  tech-tree/      – strom budov
  vici/           – malé osady sídel na mapě: utils/ (vicusUtils, vicusBonusUtils), hooks/useVicusConstruction.ts,
                    components/ (části panelu mapy)
  townHall/       – okno Radnice: zaměření města, architekt a správci podsídel; utils/ (cityBonusUtils,
                    townHallUtils, buildModifierUtils, layoutUtils, stewardPlanUtils), hooks/ (useStewards,
                    useArchitect, useCostDiscount), TownHallDialog
                    (záložky Přehled, Architekt, Správci)
  trading/        – config/tradingConfig.ts, components/trade/ (řádky tržiště), obchod, úplatky, půjčky, obchodní dohody

shared/
  constants/    – labels.ts (RESOURCE_LABELS, CATEGORY_LABELS), layout.ts (rozměry postranního panelu)
  utils/        – format.ts (výpis surovin, obyvatel a čísel)
  ui/           – Modal, Tabs, AccordionSection, NavButton, ResourceBadges, Button, Slider, CandidateCard (nabídka kandidáta
                    k najmutí), OptionToggle, HelpNote, buttonClasses.ts, resourceIcons/…
  layout/       – GameHeader.tsx, PlayerSidebar.tsx, SidebarNav.tsx, SidebarFlyout.tsx
  menu/         – MainMenu.tsx, SettingsPanel.tsx, ConfirmModal.tsx

config/
  buildings/    – food.ts, production.ts, housing.ts, public.ts, grid.ts, cityGrid.ts, adjacency.ts, types.ts
                  index.ts (sloučení – přidává pole `category` ke každé budově)
  satisfaction.ts – potřeby obyvatel, kapacity budov, prahy a tempo spokojenosti
  vici.ts       – druhy vici podle terénu, limity podle věku, úrovně (bonus, cena, doba), naleziště
  cityEvents.ts – městské události, jejich volby a následky, intervaly
  cityFocus.ts  – zaměření města, cena a prodleva změny
  steward.ts    – počet správců podle radnice, cena, plat, přidělitelné suroviny, povahy, stupně zkušenosti
  architect.ts  – cena, slevy a přestavba architekta, nejvyšší součet slev
  legate.ts     – cena, hodnosti, odbornosti a porážka legáta, činnosti podle úrovně Kůrie
  exploration.ts – cena a doba průzkumu, nálezy podle terénu, násobiče podle vzdálenosti
  map.ts        – terén, velikost území, sousedé, cestování, úrovně cest, vliv polohy na barbary
  military.ts   – jednotky, hrozby, povstání, pravidla bitvy, bezpečnost, dezerce, výpravy, tábory banditů,
                  hlídky, posádky, triumf
  gameDefaults.json, resourceProduction.json, playerAgeRequirements.json,
  settlementAgeRequirements.json, settlementFoundingRequirements.json
```

## Klíčové koncepty

### Stav hry

Přistupuje se přes `useGame()` z `GameContext`, veškerá mutace stavu jde výhradně přes něj. Nová mutace = čistá funkce v `src/core/state/` a její zařazení do `createActions` v `GameContext`; když nejsou splněné podmínky, vrací beze změny tentýž objekt. `updateResources` přijímá **rozdíl** (ne novou hodnotu) a výsledek ořezává na minimum 0.

Klíče v `localStorage`: `roma-game-state` (rozehraná hra), `roma-save-1` až `roma-save-3` (sloty), `roma-settings`, `roma-player`, `buildings-view-mode`, `grid-view-mode`, `messages-unread-only`.

`roma-game-state` se zapisuje nejvýš jednou za 5 s a při opuštění nebo skrytí stránky (`saveDelayMs` v `useLocalStorage`); aktuální stav proto čti jen přes `useGame()`, ne z úložiště. Selhání zápisu hlásí `saveFailed` (`SaveFailedBanner`), `saveGame` při neúspěchu vrací false. Zpráv se drží nejvýš `MAX_MESSAGES`, přidávej je vždy přes `appendMessage`.

Při přidání pole do `GameState` doplň výchozí hodnotu pro staré hry do `normalizeGameState` (`src/core/state/stateHelpers.ts`); volá se při čtení stavu i před každou mutací. Formát slotů se migruje v `migrateSlot` (`savesUtils.ts`).

**Část pravidel hlídá jen UI, ne mutace**: `buildBuilding` nekontroluje `requires`, `settlementRequires` ani `minPlayerAge`, `foundSettlement` nekontroluje podmínky založení (polohu ano), `moveSettlement` nekontroluje nastavení `settlementMovingEnabled` a `upgradePlayerAge` nekontroluje úkoly. Při volání z nového místa je ověř.

### Herní smyčky

Hooky spouští `useGameLoops` (`src/core/hooks/useGameLoops.ts`), který volají stránky `/game`, `/map` a `/minigames`; jinde neběží:

| Hook | Interval | Účel |
|------|----------|------|
| `useResourceProduction` | 1 s | produkce, spotřeba jídla, obchodní dohody |
| `useOperatingCosts` | 1 s | provozní náklady budov |
| `useDebtDrain` | 1 s | úbytek vlivu podle dluhu |
| `useQuestProgress` | 1 s | odemykání úkolů |
| `useSatisfaction` | 1 s | spokojenost, odchod a návrat obyvatel |
| `useMilitary` | 1 s | nábor, dezerce, bezpečnost, útoky a povstání, výpravy, posádky, legát |
| `useRoadConstruction` | 1 s | dokončování cest na mapě |
| `useVicusConstruction` | 1 s | dokončování vici |
| `useExploration` | 1 s | návrat zvědů z průzkumu mapy |
| `useCityEvents` | 1 s | městské události, dočasné účinky, prodleva změny zaměření |
| `useStewards` | 5 s | stavby správců podsídel |
| `useArchitect` | 1 s | cesta architekta a přestavba sídla podle vzoru |
| `useConstructionQueue` | 500 ms | dokončování staveb |

První tři, `useSatisfaction`, `useMilitary`, `useCityEvents` a `useArchitect` násobí `gameSpeed`; první tři si zlomky střádají přes `useWholeAmounts`. Na stavby a odemykání úkolů rychlost hry vliv nemá.

Smyčky spouštěj přes `useGameTick`: smyčky se stejným intervalem sdílejí jeden časovač a jejich změny se vykreslí najednou. V jednom taktu proto všechny dostanou stav z jeho začátku; přechody už počítají s aktuálním.

### Produkce surovin

- Produkce = `baseRate × effectiveMultiplier × gameSpeed`, sčítá se přes všechna sídla
- `effectiveMultiplier` = `productionMultipliers` sídla + součet `multiplierBonus` nepozastavených budov, každý vynásobený vlivem sousedství a spokojenosti (`getEffectiveMultipliers`); výsledek snižuje mobilizace, zvyšují vici a mění zaměření města a dočasné účinky (`getCityProductionBonus`)
- `getEffectiveMultipliers` a `getAdjacencyBonus` si výsledky pamatují podle reference sídla, resp. pole `buildings`. Stav proto nikdy neměň na místě a výpočet nesmí záviset na ničem mimo sídlo a konfiguraci
- **Zlato a stříbro**: výchozí multiplier = 0 → produkují se jen díky budovám, které je mají v `affects` (vila, dům, tržnice, přístav…)
- Spotřeba jídla: otrok 0.1/s, plebejec 0.2/s, patricij 0.5/s
- `operatingCost` budov je **za minutu**; platí hodnota z nejvyššího dosaženého levelu, který ji uvádí, jinak z kořene budovy

### Populace a pracovníci

- Populace roste přes `populationBonus` budov při dokončení stavby či vylepšení, demolicí se bonus odečte
- Budovy zaměstnávají `workers`; rozestavěné stavby si pracovníky rezervují (`getAvailableWorkers`)
- Pozastavená budova (`paused`) neprodukuje, nezaměstnává a nemá provozní náklady
- Demolice vrací 50 % nákladů všech dosažených levelů

### Spokojenost obyvatel

- `settlement.satisfaction` (0–100 pro každou třídu) se plynule blíží k cíli, což je vážený průměr splnění potřeb; potřeby přibývají s věkem sídla
- Splnění = kapacita nepozastavených budov (`capacityPerLevel` × level) / počet lidí, kteří potřebu mají. Jídlo se řídí zásobou a cíl nikdy nepřekročí jeho splnění
- Bonus budovy mění spokojenost tříd, které v ní pracují; u obydlí bez pracovníků těch, které v ní bydlí
- Pod 25 % odcházejí nezaměstnaní do `settlement.departed`, od 50 % se vracejí; demolice odečítá bonus populace nejdřív od nich
- `satisfactionUtils` závisí na produkci a produkce na `satisfactionEffects`; nespojuj je, vznikl by cyklický import

### Sousedství v mřížce

- Pravidla jsou v `config/buildings/adjacency.ts`: ±10 % bonusu za souseda, součet nejvýš ±30 %
- Sousedí jen plochy se společnou hranou ve stejné mřížce, včetně sloučených buněk; pozastavený soused se nepočítá
- `getPlacementPreview` vrací vliv na umisťovanou budovu i na její sousedy; podle něj se při stavbě a přesunu barví buňky

### Stavba a fronta výstavby

- `Construction` v `gameState.constructions` drží `startedAt` (ISO string) a `duration` (sekundy reálného času)
- Počet souběžných staveb na sídlo závisí na jeho věku (`maxConcurrentConstructions` v `gameDefaults.json`)
- Výběr budovy k umístění probíhá přes `BuildPlacementContext` (`pendingBuildKey`)

### Dvě mřížky

`GridId = "main" | "city"`. Každá má config implementující `IGridConfig` (`src/features/grids/types.ts`):

| Mřížka | Config | Soubor | Velikost podle věku |
|--------|--------|--------|---------------------|
| `main` | `mainGridConfig` | `src/config/buildings/grid.ts` | Osada/Vesnice 11×5, jinak 15×7 |
| `city` | `cityGridConfig` | `src/config/buildings/cityGrid.ts` | Město/Provincie 11×5, jinak 15×7 |

- Mřížka `city` je dostupná, až když sídlo postaví budovu `cityCenter` (od věku Město)
- Číslo buňky je 1-based a vždy počítané z 15 sloupců, i když je zobrazená mřížka užší
- Sloučené buňky (`GridMerge`): primární je levá horní, ostatní jsou pohlcené
- Omezení buněk (`GridCellRule`): `allowedBuildings` má přednost před `allowedCategories`; buňky bez záznamu přijímají vše
- `SettlementBuilding` nese `gridPosition` a `gridId`; budova bez `gridPosition` není umístěná

### Konfigurace budov

Jako `.ts` v `src/config/buildings/`. Nové pole stačí přidat do typů v `config/buildings/types.ts`; `BuildingConfigEntry` (`features/buildings/types.ts`) se z nich odvozuje.

- `maxPerSettlementByAge`, `maxLevelByAge` – limity podle věku sídla (bere se nejvyšší dosažený záznam)
- `minAge`, `minPlayerAge` – nejnižší věk sídla / hodnost hráče (`minPlayerAge` i na úrovni levelu)
- `levels[].multiplierBonus` – číslo (pro všechny `affects`) nebo `Partial<Record<ResourceKey, number>>`
- `levels[].cost`, `operatingCost`, `populationBonus`, `workers`
- `requires` – `(string | string[])[]`: AND podmínky, vnořené pole = OR (i na úrovni levelu)
- `settlementRequires` – `{ buildingKey, minCount?, minLevel? }[]` (i na úrovni levelu)
- `buildTimeMultiplier` – násobič doby stavby
- `allowedGrids` – povolené mřížky; **bez uvedení jen `main`**
- `levels[].military` – vojenské účinky úrovně (`garrison`, `defenseBonus`, `unitStrengthBonus`, `warningBonus`, `securityBonus`, `lossReduction`, `recruitSpeedBonus`, `barbarianDefenseBonus`, `barbarianDelay`); hodnoty jsou celkové pro úroveň. `isWall` – opevnění (palisáda kolem sídla, hradby kolem centra); jejich obrana se sčítá a se kterýmkoli z nich platí `wallMultiplier` střelců

Obrázky: `public/buildings/<kategorie>/<klíč>_lv<level>.png` (nebo `.svg`). Chybějící level `BuildingImage` nahradí nejbližším nižším.

### Sídla a postup

- Nové sídlo má věk o jedna nižší než rodič; nelze zakládat z věku Osada; max 5 podsídel na rodiče
- Podmínky založení jsou v `settlementFoundingRequirements.json`; jejich suroviny se odečtou
- Věk sídla (`settlement.age`) a hodnost hráče (`gameState.age`) jsou oddělené, převod přes `PLAYER_AGE_TO_AGE`
- Hlavní sídlo může povýšit, jen když hodnost hráče odpovídá vyššímu věku; podsídlo, jen když je rodič alespoň o dva věky výš
- Postup hráče vyžaduje i dokončení aktivních úkolů (zamčené nevadí). Suroviny se při postupu hráče ani sídla jen kontrolují, neodečítají

### Úkoly a zprávy

- Úkoly jsou v `features/quests/config/<hodnost>.ts`, stavy `locked` → `active` → `completed`
- Odemknou se `unlockDelay` sekund (výchozí 10) po splnění `unlockCondition`
- Cíl `pay_resource` surovinu při dokončení odečte, `have_resource` ji jen kontroluje
- Zprávy (`MessageConfig`) mohou mít `image` (`public/pictures/`) nebo `video` (`public/video/`); s `autoOpen` (výchozí true) se samy otevřou

### Minihry

- Stránka `/minigames`, vede na ni chip „Minihry" v panelu sídla; dostupnost podle věku vybraného sídla (`minAge`)
- **Oddělení**: `games/<id>/` (pravidla, AI, deska) neimportuje nic z `core/` ani surovin, deska jen volá `onFinish("win" | "loss" | "draw")`. Se stavem hry pracují jen `hooks/useMinigames.ts` a přechody `startMinigame` / `finishMinigame` (`core/state/minigames.ts`)
- Vše konfigurovatelné je v `config/minigamesConfig.ts`: `reward.win` / `reward.draw` (libovolné `ResourceAmounts`), sázka (`stake.resource`, `min`, `max`, `winMultiplier`), `cooldownSeconds`
- Start odečte sázku a spustí cooldown (`gameState.minigames.lastPlayedAt`); odměnu lze vyzvednout jen s id partie, které drží stránka, takže opuštěná partie = prohra
- Nová minihra: id do `MinigameId` (`types.ts`), složka `games/<id>/`, položka v `registry.ts` a v `MINIGAMES_CONFIG`

### Vojenství

Kategorie budov `military` (od věku Vesnice). Původní návrh je v `docs/military-design.md`, všechny tři fáze jsou hotové. Přechody: `core/state/military.ts` (smyčka `updateMilitary`), `core/state/banditCamps.ts` (její kroky pro tábory), `core/state/militaryActions.ts` (akce hráče); sdílený kontext smyčky je v `militaryContext.ts`.

- Jednotky (`UnitKey`) jsou v `settlement.military.army`, počítají se zvlášť od obyvatel a nepracují. Budovy dávají jen **kapacitu**, k ní se jednotky samy verbují za `recruitCost` (`config/military.ts`). Nábor lze pozastavit pro každou jednotku a sídlo zvlášť (`military.recruitPaused`, ve starých uloženích chybí)
- Pozastavená nebo poškozená budova svou kapacitu nedává: jednotky nad ní jsou „na dovolené“ (nebojují, nejedí, neplatí žold). Po demolici se jednotky nad celkovou kapacitou rozpustí
- Vojáci jedí (započteno v `getProductionRate` a `getFoodFulfilment`), žold za minutu je součástí `getTotalOperatingCosts`. Když dojde stříbro/zlato, nábor stojí a placené jednotky dezertují
- **Bezpečnost** (0–100) se blíží k cíli podle poměru síly obrany a očekávaného útoku; je to potřeba „Bezpečí“ ve spokojenosti a zpomaluje odpočet do dalšího útoku
- Hrozby (`THREATS`, typ `ThreatKind`) sdílejí vyhodnocení; sílu obrany vždy počítej přes `getDefenseStrength(settlement, settlements, kind)`, aby se započítaly posádky a bonusy proti dané hrozbě
- Útoky banditů: odpočet `nextThreatIn` a varování `threat.secondsLeft` jsou v herních sekundách. Výsledek určuje poměr obrana/útok (`resolveBattle`); prohra plení suroviny, snižuje spokojenost a nastaví budově `damaged` (nevyrábí, neplní potřeby, sousedství se nepočítá). Oprava se platí hned a běží ve frontě výstavby jako `Construction` typu `repair` (zabírá místo, doba = `BATTLE.repairTimeRatio` × doba stavby úrovně); vylepšení a oprava téže budovy se vylučují (`getInstanceConstruction`)
- **Tábory banditů** (`gameState.banditCamps`, ne v `map`, protože se mění každou sekundu): vznikají po odpočtu `nextCampIn` kdekoli na území mimo vodu a obsazená pole, aspoň `CAMPS.minDistance` od sídel, dokud jich je méně než součet `CAMPS.perSettlement` ohrožených sídel (`getCampTarget`); sílu určuje nejbližší sídlo; bývají skryté (`hidden`), sílí k `maxStrength` a hromadí uloupenou kořist (`loot`). Útok banditů vyráží z nejbližšího tábora (`threat.campId`) a odhalí ho; bez tábora v dosahu odpočet čeká na 0. Zničení tábora odsune vznik dalšího aspoň o `CAMPS.interval[0]`. Hráč zná sílu jen jako odhad (`getCampEstimate`), přesnou zjistí průzkum jezdců (`scouted`). Doupě vůdce (`leader`, `BANDIT_LEADER`) je silnější, vždy skryté a nejvýš jedno
- **Akce proti táborům** (`military.mission`, typ `CampMission`): útok, průzkum tábora (jen jezdci) a průzkum okolí (`SURVEY.radiusByAge`) se vysílají přes `startCampMission`; sdílejí slot s výpravou (jen jeden oddíl venku), doba = cesta po mapě tam a zpět (`getMissionDuration`). Útočit a zkoumat lze jen odhalené tábory v dosahu `CAMP_MISSIONS.range`
- **Obtěžování** (`military.harassment`, počítá smyčka): tábory do `HARASSMENT.range` snižují cílovou bezpečnost a bezpečnost cest (tlumí hlídky, `getHarassmentLevel`), vici těsně u tábora mají nižší bonus (`getViciBonus`). Odhalený tábor blokuje stavbu sídla i vicu (`getPlacementBlocker` s parametrem `camps`), skrytý na obsazeném poli zanikne
- **Výpravy** (`EXPEDITIONS`, od věku Vesnice): v sídle běží nejvýš jedna (`military.expedition`). Vyslané jednotky zůstávají v `army`, jen nebrání sídlo (`getHomeArmy`). Cooldown se počítá od odchodu. Úspěch rozhoduje síla oddílu proti obtížnosti ±20 %
- **Cesty v sídle** (`ROADS`, neplést s cestami na mapě): součet úrovní funkčních budov `cesta` zkracuje výpravy (cesty sídla) i přesuny posádek (průměr obou sídel), viz `roadUtils.ts`
- **Hlídky**: `military.patrolShare` (0–1) z jednotek doma. Brání sídlo jen z poloviny, ale zvyšují bezpečnost a **bezpečnost cest**, která zlepšuje kurz tržiště ve vybraném sídle (`getTradeBonus`) a obchodních dohod (nejlepší sídlo s přístavem, `getAgreementTradeBonus`). Kurzy vždy ber přes `getTradeExchange`
- **Mobilizace**: hráč volí `military.mobilizationTarget` (úrovně v `MOBILIZATION.levels`), skutečný podíl plebejců `military.mobilization` se k ní blíží ve smyčce (`advanceMobilizationShare`) tempem `mobilizeSecondsPer10Percent` / `demobilizeSecondsPer10Percent` herních sekund na 10 %; obě pole ve starých uloženích chybí (= 0, resp. beze změny). Všechny účinky počítají se skutečným podílem. Mobilizovaní plebejci brání jen své sídlo silou `strengthRatio` × síla strážce (započteno v `getDefenseStrength`), nejedí navíc, nemají žold ani ztráty; produkce všech surovin sídla klesá o stejný podíl (`getMobilizationFactor` v `getEffectiveMultipliers`). Aktivní mobilizaci ukazuje čip i panel Populace a vrstva mapy `MobilizationLayer`
- **Barbaři** (od Provincie): jeden společný odpočet `gameState.nextBarbariansIn`, nájezd míří na jedno sídlo bez jiné hrozby, losované s vahou podle blízkosti k barbarské hranici (`pickBarbarianTarget`). Hraniční val (`limes`) zvyšuje obranu proti nim a zpomaluje odpočet. Výhra přináší zajatce (otroky)
- **Povstání otroků** (Říše): `military.revoltPressure` roste, dokud je otroků aspoň `REVOLT.minSlaves` a jejich spokojenost pod hranicí; po `firstDelay` se povstání ohlásí. Hradby nepomáhají, pretoriáni mají dvojnásobnou sílu. Po povstání je `revoltPressure` záporné (doba klidu)
- **Posádky**: `military.garrisons` – jednotky sídla v jiných sídlech, do každého nejvýš jedna; počet podle věku sídla (`GARRISON.maxByAge`), doba přesunu podle trasy na mapě (`getGarrisonTravelTime`). Staré pole `garrison` převádí normalizace. Posily jsou samostatná položka s `reinforces` (id posádky), po příchodu se k ní připojí (`mergeArrivedReinforcements`) a do limitu se nepočítají; odvolání posádky obrátí i její posily Zůstávají v `army` domovského sídla, které platí žold a nese ztráty; po příchodu brání hostitele
- **Sláva a triumf**: `militaryStats.gloria` přibývá za vítězství a výpravy. Triumf (`TRIUMPH`) vyžaduje Triumfální oblouk, stojí slávu a suroviny, dává vliv a na čas bonus spokojenosti (`getTriumphSatisfactionBonus`, předává se do `getTargetSatisfaction`)
- **Legát** (`settlement.military.legate`, přechody `core/state/legate.ts`): jediný v říši, jmenuje ho Kůrie. Je uložený v sídle, aby výpočty nepotřebovaly další parametr; přesun ho převede do cílového sídla. Hledej ho přes `findLegate`
  - Bonus má buď sídlo (`getHomeLegate`), nebo oddíl, který vede (`getLeadingLegate`), nikdy obojí. Nepůsobí na cestě, zraněný, ani když chybí funkční Kůrie nebo plat (`ready`, nastavuje smyčka)
  - Úroveň nejvyšší funkční Kůrie odemyká činnosti (`LEGATE.activityLevels`): hlídky, mobilizaci, vlastní tažení na tábory. Zda činnost řídí, rozhoduje `isManagedByLegate`; příslušné ruční ovládání je pak zamčené
  - Rozhoduje jen podle toho, co ví hráč (odhad síly tábora). Na stránce miniher sám nevyráží
  - Výsledek boje mu zapisuje `applyLegateBattle`: body za vítězství, po porážce zranění, při drtivé i smrt
  - `legateBonusUtils` smí importovat jen konfiguraci, jinak vznikne cyklus s produkcí
- **Úroveň útoků**: nastavení `attackLevel` (vypnuté / omezené / normální / zvýšené, `ATTACK_LEVELS`) předává `useMilitary` do `updateMilitary` jako `frequency` (tempo odpočtů banditů a barbarů, vzniku a růstu táborů) a `strength` (síla útoků banditů a barbarů). Volba `newThreats` zastaví odpočty a vznik nových útoků (ohlášené doběhnou); vypíná ji úroveň „vypnuté“ a stránka miniher (`useGameLoops(true)`). Staré nastavení `attacksDisabled` se čte jako „vypnuté“
- Náhoda se do přechodu `updateMilitary` předává parametrem `rng`

### Mapa

- Stav je v `gameState.map`: `seed`, `positions` (id sídla → pole) a `roads`. Terén se neukládá, počítá ho `getTerrain(seed, coord)`. Staré hry doplní `normalizeMap`; úplnou mapu vrací stejnou referencí, komponenty na tom staví `useMemo`
- Šestiúhelníková pole v osových souřadnicích `{ q, r }`, střed `0,0`. Poloměr území určuje hodnost hráče (`TERRITORY.radiusByRank`); za hranicí leží barbaři a provincie podle světových stran (`NEIGHBORS`)
- Zda na poli může stát sídlo, rozhoduje vždy `getPlacementBlocker`. Přesun sídla je zdarma, zapíná se v nastavení a ruší cesty, které v sídle končí, i jeho vici
- **Cesty mezi sídly** (`ROAD_LEVELS`, 3 úrovně): cenu, trasu i úsporu počítá `getRoadOffer`, překážky `getRoadBlocker`. Staví se v reálném čase mimo frontu sídel, zároveň nejvýš `MAX_ROAD_CONSTRUCTIONS`. Platí se jen úseky bez cesty dané úrovně
- Dobu cesty počítej přes `getTravelRoute` / `getSettlementRoute`; u posádek přes `getGarrisonTravelTime`, který přidá bonus cest v sídlech
- Vrstvy pro tábory a oddíly: `CampLayer`, `MissionLayer`; útok z tábora kreslí `ThreatLayer` po trase `getTravelRoute`, bod na trase dává `getPointOnPath` (`travelUtils.ts`). Architekta kreslí `ArchitectLayer` podle `getArchitectJourney`, legáta `LegateLayer` podle `getLegateJourney`; cesty obou počítá společné `getJourney`
- Nová vrstva mapy = komponenta s `MapLayerProps` a položka v `MAP_LAYERS` (`components/layers/index.ts`); velikost značek násob `markerScale`
- `features/military` smí z mapy importovat jen `map/utils`; komponenty mapy smí používat `military`

### Průzkum mapy

- Jakmile některé sídlo postaví vesnický dům (`EXPLORATION.requiredBuilding`), lze na pole uvnitř hranic vyslat zvědy; venku je vždy jen jedna skupina a běží v reálném čase. Přechody jsou v `core/state/exploration.ts`, překážky v `getExplorationBlocker`
- Stav je v `gameState.exploration` (`explored`, `party`), ne v `map`, aby průzkum neměnil její referenci
- Nález počítá `getFind` ze seedu mapy a terénu a neukládá se; změna vah v `config/exploration.ts` proto změní i zobrazení už prozkoumaných polí
- Cíl úkolu `explored` počítá prozkoumaná pole

### Městské události

Od věku Město. Obsah je v `config/cityEvents.ts` jako čistá data, přechody v `core/state/cityEvents.ts`.

- V celé hře čeká nejvýš jedna (`gameState.cityEvent`), předchozí se neopakuje. Poslední volba každé události musí být bez `cost`: platí, když hráč nerozhodne včas
- Částky násobí `CITY_EVENT.scaleByAge` podle věku sídla; volby s výslednými částkami vrací `getCityEventChoices`
- Dočasné účinky jsou v `settlement.effects` (změna produkce, body cílové spokojenosti), čas běží v herních sekundách
- Na stránce miniher události i odpočet na rozhodnutí stojí, účinky dobíhají

### Radnice: zaměření, správci a architekt

- **Zaměření** (`settlement.focus`): mění produkci sídla, dokud má funkční radnici. První volba je zdarma
- **Správce** (`settlement.steward`): jeden na podsídlo, počet podle nejvyšší funkční radnice (`getStewardLimit`), plat je součástí `getTotalOperatingCosts`. Staví z `steward.budget`; přidělené suroviny nejsou v `resources`, takže se nepočítají do podmínek povýšení
- O dalším kroku rozhoduje `getStewardPlan`: nejdřív nové budovy (volba `build`), potom vylepšení (`upgrade`), přednost má to, co vyžaduje další věk sídla. Vojenské budovy staví a vylepšuje jen v sídle, kde působí legát, nepovinné až naposled; když k postupu chybí už jen ony, upozorní na to `getMilitaryNote`. Místo vybírá `pickBuildingSpot` pseudonáhodně
- **Povaha a zkušenost**: `steward.trait` (`STEWARD_TRAITS`) mění plat, slevy nebo spokojenost, `steward.experience` (počet zadaných staveb) určuje stupeň (`STEWARD_RANKS`). Kandidáty počítá `getStewardCandidates` ze sídla a `stewardsHired`, neukládají se
- **Architekt** (`gameState.architect`, přechody `core/state/architect.ts`): jediný v říši, od funkční radnice úrovně `ARCHITECT.townHallLevel`. Zda v sídle pracuje, rozhoduje `isArchitectWorkingIn`. Cestuje z `travelFrom`; vyslaný znovu během cesty pokračuje z místa, kde právě je (`getArchitectPosition`). Najímá se ze tří kandidátů (`getArchitectCandidates`); slevy, plat, cestu a přestavbu ber vždy přes `getArchitectStats`, protože je mění odbornost (`ARCHITECT_SPECIALTIES`). Správce tam staví podle vzoru (`getArchitectTemplate`: uložený plán z `cityPlans`, jinak sídlo s nejvyšší radnicí); jinde náhodně. Budova jde na buňku, kde ve vzoru stojí stejná, jinak na místo s nejlepším sousedstvím; buňky určené jiným budovám se obsazují až naposled
- **Přestavba** (`architect.rebuild`): `getRebuildStep` vrací jeden přesun a každý musí přidat správně stojící budovu, jinak by přestavba neskončila
- **Slevy na stavbu**: cenu vždy počítej přes `applyCostDiscount(getBuildCost(…), sleva)`, slevu dává `getBuildDiscounts` (v komponentách `useCostDiscount`). Slevy správce platí jen na jeho stavby. Součet omezuje `MAX_BUILD_DISCOUNT`; cena musí zůstat nad 50 % kvůli náhradě za demolici
- **Čerpání z pokladny** (`steward.autoDraw`, od radnice úrovně `STEWARD.autoDrawLevel`): na jednu stavbu smí správce odčerpat nejvýš `drawShares[surovina]` (0–1) aktuální zásoby. Nejdřív utratí příděl, z pokladny bere až při zadání stavby. Prostředky vždy počítej přes `getStewardFunds`
- `runStewards` volá `buildBuilding` / `upgradeBuilding` nad stavem se surovinami nahrazenými prostředky správce, pravidla stavby se tak neduplikují
- `cityBonusUtils` smí importovat jen konfiguraci, jinak vznikne cyklus s produkcí

### Vici

Malé osady závislé na sídle, každá zvyšuje produkci jedné suroviny svého sídla. Vše konfigurovatelné je v `config/vici.ts`, přechody v `core/state/vici.ts`.

- Uložené jsou v `settlement.vici` (ve starých hrách chybí), aby výpočet produkce nemusel znát mapu. Druh a surovinu určuje terén pole
- Počet a nejvyšší úroveň podle věku sídla jsou ve `VICUS_LIMITS` (od Vesnice, nejnižší věk dává `VICUS_MIN_AGE`); vylepšení se platí. Překážky zjišťují `getVicusBlocker` a `getVicusUpgradeBlocker`, ověřují je i přechody
- Stavba běží v reálném čase mimo frontu sídla; `level: 0` = nový vicus bez bonusu
- Bonus je podíl z celé produkce suroviny v sídle, bonusy vici se sčítají (`getViciBonus`). Přínos v jednotkách počítá `getBonusProduction`
- Vici vyžaduje i postup: podmínka `vici` (`count`, `minLevel`) v `playerAgeRequirements.json` (všechna sídla) a `settlementAgeRequirements.json` (povyšované sídlo) a cíl úkolu `vici`. Počítají se jen dokončené (`countVici`); hodnoty musí zůstat v mezích `VICUS_LIMITS` dosavadního věku, jinak postup nepůjde splnit
- Bohatá naleziště (`isRichDeposit`) se počítají ze seedu mapy a neukládají se
- Vici nemají obyvatele ani provozní náklady a nikdo na ně neútočí. Zbourání ani přesun sídla suroviny nevracejí
- `vicusBonusUtils` smí importovat jen konfiguraci, jinak vznikne cyklus s produkcí. `map/utils` z `features/vici` neimportuje

### Obchod

Veškeré kurzy a podmínky jsou v `features/trading/config/tradingConfig.ts`.

- Obchod vyžaduje budovu `trznice` ve vybraném sídle; úplatky (zlato → vliv) a půjčky navíc vilu úrovně 2
- Nákup a prodej na tržišti jde přes přechod `trade`, který zvyšuje `gameState.tradesDone` (cíl úkolu `trades`); dohody, úplatky a půjčky se nepočítají
- Půjčky vytvářejí `gameState.debt`, který průběžně ubírá vliv
- Obchodní dohody (`tradeAgreements`) vyžadují `pristav`; hodnota je množství za sekundu, kladná = nákup, záporná = prodej

## Konvence

- Komentáře v kódu česky, styl určuje `.claude/skills/documentation/SKILL.md`
- Popisky surovin a kategorií ber z `@/shared/constants`, neduplikuj je
- Dostupnost budov a vylepšení vyhodnocuj přes `getOfferedBuildingKeys`, `isBuildingUnlocked` a `getUpgradeStatus` (`availabilityUtils.ts`), ne vlastní podmínkou v komponentě. Nabídky staveb obsahují i budovy s nesplněnými předpoklady; chybějící vypisuje `getMissingRequirements` (`buildingLabels.ts`)

## Komunikace

Veškerá komunikace s uživatelem probíhá v češtině.
