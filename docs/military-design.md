# Vojenství v Roma Aeterna – návrh a plán

> **Stav (2026-12-23):** všechny tři fáze jsou hotové. Posádky se přesouvají jako celek (jedna posádka na sídlo), sláva je společná pro celou hru. Při rozporu platí kód.

## Context

Hra je zatím čistě budovatelská: hráč staví, vyrábí a hlídá spokojenost obyvatel, ale nic sídla neohrožuje a stříbro se zlatem mají málo využití. Vojenství má přidat druhou osu rozhodování (ekonomika vs. bezpečnost), občasné napětí (ohlášený útok) a aktivní činnost (výpravy, hlídky, triumf). Náročnost má zůstat mírná: útoky jsou vzácné, ohlášené předem, prohra bolí, ale nic nezničí natrvalo.

**Rozhodnutí uživatele:** jednotky jako samostatná populace z budov · automatické vyhodnocení útoků s varováním · hrozby bandité, barbaři, povstání otroků · výpravy, hlídky, posádky, triumf · střední postih při prohře · armáda mírně povinná pro postup · žold jídlo + stříbro (elita zlato) · útoky zřídka, s věkem přibývají · budovy hlavně v mřížce `main` · názvy česky, latinsky v popisu · implementace ve 3 fázích.

---

## 1. Herní návrh

### Jednotky (nová populace sídla `settlement.army`, počítá se odděleně od obyvatel)

Jednotky nepracují a nebydlí v obydlích. Vojenské budovy určují **kapacitu** jednotek; skutečný počet se k ní postupně **doplňuje** (verbování stojí suroviny za každého rekruta). Padlí se tak časem nahradí.

| Jednotka | Latinsky | Od věku | Síla | Jídlo/s | Žold/min | Zvláštnost |
|---|---|---|---|---|---|---|
| Strážci | *custodes* – městská stráž | Vesnice | 1 | 0,1 | – | levní, jen obrana |
| Pomocná pěchota | *auxilia* – spojenečtí vojáci | Město | 2 | 0,15 | 0,3 stříbra | univerzální, výpravy |
| Lučištníci | *sagittarii* | Město | 2 | 0,15 | 0,3 stříbra | +50 % síly při obraně za hradbami/palisádou |
| Legionáři | *legionarii* – jádro římské armády | Provincie | 5 | 0,2 | 1 stříbro | nejlepší na tažení |
| Jezdci | *equites* | Provincie | 4 | 0,3 | 1,5 stříbra | hlídky ×2, výpravy o 30 % kratší |
| Pretoriáni | *praetoriani* – císařská garda | Říše | 8 | 0,25 | 0,5 zlata | potlačují povstání ×2, +vliv |

Pozastavená vojenská budova: její jednotky jsou „na dovolené“ – neplatí žold, nejedí navíc a nepočítají se do obrany (shodné s pravidlem, že pozastavená budova nemá náklady).

### Budovy (nová kategorie `military` – „Vojenství“)

| Budova | Latinsky | Věk | Mřížka | Úloha (na level) |
|---|---|---|---|---|
| Strážnice | *statio* | Vesnice | main | kapacita strážců 6/12/18 |
| Palisáda | *vallum* | Vesnice | main | obrana sídla +10/15/20 % |
| Kasárna | *castra* | Město | main | kapacita auxilia 8/16/24 |
| Strážní věž | *turris* | Město | main | kapacita lučištníků 4/8/12, varování před útokem +30 s/level, +bezpečnost |
| Zbrojnice | *armamentarium* | Město | main | síla všech jednotek +10 %/level; vyžaduje kovárnu, spotřebovává železo |
| Hradby | *moenia* | Město | city | obrana +20/30/40 %, nahrazuje bonus palisády (bere se vyšší) |
| Legijní tábor | *castrum legionis* | Provincie | main | kapacita legionářů 10/20/30 |
| Stáje | *stabulum* | Provincie | main | kapacita jezdců 4/8/12; vyžaduje farmu lv2 |
| Cvičiště | *campus Martius* | Provincie | main | doplňování 2× rychlejší, síla +5 %/level |
| Vojenský lazaret | *valetudinarium* | Provincie | main | ztráty v boji i na výpravách −25/40/50 % |
| Pretoriánský tábor | *castra praetoria* | Říše | city | kapacita pretoriánů 6/12/18, +vliv |
| Hraniční val | *limes* | Říše | main | obrana proti barbarům +50 %, barbaři útočí řidčeji |
| Triumfální oblouk | *arcus triumphalis* | Říše | city | umožní slavit triumf (fáze 3) |

Sousedství (`adjacency.ts`): kasárna/legijní tábor vedle zbrojnice nebo kovárny +, vedle vily/chrámu/lázní −; strážní věž vedle palisády +; stáje vedle farmy +.

### Ukazatele sídla

- **Síla obrany** = Σ (jednotky doma × síla × bonusy jednotky) × (1 + obranné bonusy budov). Hlídkující jednotky se počítají z 50 %, jednotky na výpravě vůbec.
- **Bezpečnost** (0–100): cíl = poměr síly obrany k *ohrožení sídla* (roste s věkem a počtem obyvatel) + příspěvek hlídek a strážní věže; plynule se k němu blíží jako spokojenost.
  - Zapojí se do spokojenosti jako nová potřeba **„Bezpečí“** (od Vesnice, váha nízká), splnění = bezpečnost / 100.
  - Vysoká bezpečnost prodlužuje interval mezi útoky banditů (až 2×).

### Hrozby

| Hrozba | Od věku | Četnost (reálný čas při 1x) | Síla | Výhra | Prohra |
|---|---|---|---|---|---|
| Bandité (*latrones*) | Vesnice | 30–45 min na sídlo (při vysoké bezpečnosti až 2× řidčeji), první útok až 20 min po dosažení Vesnice a je záměrně slabý | podle věku a bohatství sídla ×0,7–1,3 | kořist (jídlo, dřevo, stříbro), +sláva | střední postih |
| Barbarský nájezd | Provincie | 60–90 min, jen jedno sídlo naráz, první až po 30 min | 3–4× bandité | kořist, otroci (+populace), velká sláva | střední postih, větší ztráty surovin |
| Povstání otroků | Říše | jen když spokojenost otroků < 25 % déle než 5 min, poté 20 min klid | počet otroků × 0,3 | pořádek obnoven, spokojenost otroků +10 | část otroků uteče, 1–2 budovy poškozeny |

- Každá hrozba se ohlásí zprávou a pruhem v panelu sídla s odpočtem (bandité 3 min, barbaři 5 min, povstání 3 min; strážní věž přidává 1/2/3 min). Během varování lze odvolat hlídky, přivolat posádku nebo pozastavit budovy.
- Interval se zkracuje s `gameSpeed` (smyčka násobí rychlostí jako ostatní).

**Vyhodnocení** (`poměr = obrana / útok`):
- ≥ 1 → výhra; ztráty jednotek 5–25 % (čím vyšší poměr, tím menší), kořist, sláva.
- < 1 → prohra (střední): ztráta až 15 % jídla, dřeva a kamene (u Provincie+ i stříbra), spokojenost všech tříd −15, padne 30–50 % jednotek doma, jedna náhodná budova je **poškozená** (nevyrábí jako pozastavená, oprava = 25 % ceny aktuálního levelu). Budovy se nikdy neničí.
- Lazaret snižuje ztráty v obou případech.

### Aktivní využití armády

**Výpravy (fáze 2)** – v panelu „Vojsko“ vybrat výpravu a oddíl; oddíl je pryč po dobu výpravy. Úspěch se vyhodnotí stejně jako boj (síla oddílu vs. obtížnost), lepší poměr = menší ztráty.

| Výprava | Věk | Trvání | Odměna |
|---|---|---|---|
| Vyčistit tábor banditů | Vesnice | 3 min | jídlo, dřevo; příští útok banditů o 50 % později |
| Průzkum okolí | Město | 4 min | náhodná surovina, občas stříbro |
| Doprovod karavany | Město + tržnice | 5 min | stříbro, zlato |
| Tažení za hranice | Provincie | 8 min | železo, zlato, otroci, velká sláva |
| Dobytí pevnosti | Říše | 12 min | zlato, vliv, sláva |

Každá výprava má cooldown na sídlo, aby se nedala opakovat dokola.

**Hlídky (fáze 2)** – posuvník „jednotky na hlídkách“: zvyšují bezpečnost a **bezpečnost cest**, která dává až +15 % k výnosu obchodních dohod a lepší kurz tržiště v sídle. Jezdci počítají dvojnásob.

**Posádky (fáze 3)** – přesun jednotek do jiného sídla (trvá 1–3 min podle vzdálenosti v hierarchii). Cizí jednotky brání hostitelské sídlo, žold platí dál, doplňování probíhá jen doma. Slabá podsídla tak lze chránit z hlavního sídla.

**Sláva a triumf (fáze 3)** – vítězství a výpravy přidávají body slávy (`gloria`). S Triumfálním obloukem lze slavit **triumf**: stojí slávu, jídlo a zlato, dá velký vliv a na 5 min +20 spokojenosti všem třídám v sídle.

### Žold a nedostatek

Jídlo vojáci jedí jako obyvatelé (započte se do spotřeby). Stříbro/zlato se platí za minutu jako provozní náklady. Když na žold nestačí zásoba: doplňování se zastaví a 2 % jednotek za minutu dezertuje (s varovnou zprávou), dokud se žold nedoplní.

### Postup věků (armáda mírně povinná)

Do `settlementAgeRequirements.json`:
- **Město**: Strážnice lv2
- **Provincie**: Kasárna lv1 + Strážní věž lv1
- **Říše**: Legijní tábor lv1

### Úkoly (po hodnostech)

Nové typy cílů: `army` (jednotka, počet), `battles_won` (hrozba?, počet), `expeditions` (počet), `security` (min. bezpečnost v sídle), `gloria`, `triumph`.

| Hodnost | Úkol | Cíl | Odměna |
|---|---|---|---|
| Prétor | Noční hlídka | postav Strážnici | dřevo, kámen |
| Prétor | První krev | odraz 1 útok banditů | vliv |
| Konzul | Kasárna | 15 pomocné pěchoty | železo |
| Konzul | Klidné cesty | bezpečnost ≥ 60 v hlavním sídle | stříbro |
| Konzul | Lov na lupiče | 2 výpravy | vliv |
| Prokonzul | Legie | 20 legionářů | zlato |
| Prokonzul | Pax Romana | posádka v podsídle / 5 odražených útoků | vliv |
| Prokonzul | Za hranice | odraz barbarský nájezd | železo, zlato |
| Imperátor | Pretoriánská garda | 12 pretoriánů | vliv |
| Imperátor | Triumf | oslav triumf | vliv |
| Imperátor | Limes | postav Hraniční val | kámen, vliv |

Úkoly ve fázi 1 jen ty, jejichž mechaniky už existují; zbytek se přidá ve fázích 2–3.

---

## 2. Technický plán

### Datový model (`src/core/types/game.ts`)

- `UnitKey = "strazci" | "auxilia" | "lucistnici" | "legionari" | "jezdci" | "pretoriani"`, `Army = Record<UnitKey, number>`
- `Settlement`: `army: Army`, `security: number`, `threat?: { kind; strength; arrivesAt }`, `nextRaidAt?: string`, (f2) `patrol: Partial<Army>`, `expeditionCooldowns`
- `SettlementBuilding.damaged?: boolean` (chová se jako `paused` pro produkci/sousedství, ale bez úspory nákladů)
- `GameState.military?: { gloria; stats: { battlesWon; battlesLost; expeditionsDone; triumphs }; expeditions: Expedition[]; transfers: Transfer[] }`
- Výchozí hodnoty pro staré hry do `normalizeGameState` (`src/core/state/stateHelpers.ts`); slot migrace `migrateSlot` (`savesUtils.ts`) jen pokud bude potřeba.

### Konfigurace

- `src/config/military.ts` – `UNITS` (síla, jídlo, žold, cena rekruta, doba doplnění, minAge), `THREATS`, `BATTLE` (ztráty, postihy), `SECURITY` (ohrožení podle věku, tempo), (f2) `EXPEDITIONS`, (f3) `TRIUMPH`.
- `src/config/buildings/military.ts` – budovy; do `RawBuildingLevelConfig` (`config/buildings/types.ts`) přidat `garrison?: Partial<Record<UnitKey, number>>`, `defenseBonus?`, `unitStrengthBonus?`, `warningBonus?`, `lossReduction?`, `recruitSpeedBonus?`.
- `config/buildings/index.ts` – `...tag(military, "military")`; `BuildingCategory` (`features/buildings/types.ts`) + `CATEGORY_LABELS` (`shared/constants/labels.ts`) + oba `CATEGORY_ORDER` (`configUtils.ts`, `BuildingsCardPanel`); ikonu kategorie (lucide `Shield`/`Swords`).
- `adjacency.ts`, `config/satisfaction.ts` (potřeba `bezpeci`), `settlementAgeRequirements.json`, `features/quests/config/*.ts`.
- Obrázky `public/buildings/military/<klíč>_lv1.svg` – zatím jednoduché zástupné SVG.

### Logika

- `src/features/military/utils/` – čisté funkce: `armyUtils.ts` (kapacita z budov, síla obrany, žold, spotřeba jídla), `securityUtils.ts` (ohrožení, cíl bezpečnosti), `battleUtils.ts` (vyhodnocení, ztráty, kořist; náhoda předávaná parametrem `rng`), `threatUtils.ts` (plánování útoků).
- `src/core/state/military.ts` – přechody: `recruitTick`, `scheduleThreat`, `resolveThreat`, `repairBuilding`, (f2) `startExpedition`, `finishExpedition`, `setPatrol`, (f3) `transferUnits`, `celebrateTriumph`; zařadit do `createActions` v `GameContext.tsx`.
- `src/features/military/hooks/useMilitary.ts` – 1s smyčka (× `gameSpeed`): doplňování, bezpečnost, plánování a vyhodnocení hrozeb, (f2) výpravy; přidat do `useGameLoops.ts`.
- Jídlo vojáků přidat do výpočtu spotřeby v `core/utils/population.ts`/`resources.ts` a do `resourceRateUtils.ts`; žold do výpočtu provozních nákladů (`features/operatingCosts`), aby se ukazoval ve sazbách.
- Demolice vojenské budovy: kapacita klesne, přebytek jednotek se rozpustí.
- `damaged` zohlednit v `getEffectiveMultipliers`, sousedství a spokojenosti tam, kde se dnes filtruje `paused`.
- Pozor na cyklický import `satisfactionUtils` ↔ produkce: bezpečnost počítat v `military`, do spokojenosti předávat jen hodnotu.

### UI

- `src/features/military/components/MilitaryPanel.tsx` – nová položka v `SidebarNav`/`PlayerSidebar` „Vojsko“: přehled jednotek (doma / kapacita / na hlídce / pryč), síla obrany, bezpečnost, žold; (f2) výpravy a hlídky; (f3) posádky a triumf.
- `ThreatBanner.tsx` – pruh s odpočtem v `SettlementDetail`.
- Poškozená budova: odznak a tlačítko „Opravit“ v `OccupiedCellPanel` a `BuildingCard`.
- Zprávy o útoku a výsledku přes `features/events/utils/messageUtils.ts`.
- Řádek „Vojáci“ v panelu populace.

### Fáze

1. **Základ** – typy, normalizace, kategorie a budovy Vesnice–Říše (kapacity, obrana), jednotky a doplňování, žold, bezpečnost + potřeba Bezpečí, bandité, poškozené budovy a oprava, panel Vojsko, ThreatBanner, podmínky věků, úkoly Prétor/Konzul (bez výprav).
2. **Výpravy a hlídky** – výpravy s cooldowny, hlídky a bezpečnost cest (obchod), zbývající úkoly Konzula.
3. **Pozdní hra** – barbaři, povstání otroků, posádky, sláva a triumf, úkoly Prokonzula a Imperátora, aktualizace `CLAUDE.md`.

Po každé fázi doplnit `CLAUDE.md` (nová sekce „Vojenství“ + struktura `features/military/`).

## Verifikace

- `npm run lint` (0 chyb, 0 varování) a `npm run build` po každé fázi.
- `npm run dev`, ruční průchod: načíst starou uloženou hru (normalizace), postavit Strážnici ve Vesnici a sledovat doplňování a žold v sazbách surovin; dočasně zkrátit interval banditů v `config/military.ts` a ověřit varování, výhru i prohru (postih, poškozená budova, oprava); pozastavit budovu a ověřit, že její jednotky nejsou v obraně; ověřit rychlost 3x; ověřit, že podmínka věku Město vyžaduje Strážnici; ve fázi 2 dokončit výpravu a sledovat bonus obchodu z hlídek.

---

## Rozšíření: tábory banditů na mapě (2026-12-25)

Výpravy „Vyčistit tábor banditů“ a „Průzkum okolí“ nahradily akce na mapě.

- **Tábory** (`gameState.banditCamps`) vznikají kdekoli na území říše mimo vodu a obsazená pole, aspoň 2 pole od každého sídla (les, kopce a hory častěji); jejich počet určují věky ohrožených sídel, většinou skryté. Sílí a hromadí kořist z vyhraných nájezdů; odražený nájezd tábor oslabí.
- **Útoky banditů** vycházejí z nejbližšího tábora v dosahu. Na mapě táhnou po skutečné trase a útok tábor odhalí. Bez tábora v dosahu útok nepřijde, dokud nevznikne nový. Zničení tábora odsune vznik dalšího aspoň o 10 min.
- **Odhad síly**: bez průzkumu rozpětí ±50 % a slovní hodnocení vůči obraně sídla. Přesnou sílu zjistí jen jezdci (průzkum tábora, od Provincie).
- **Akce oddílu** (jeden oddíl venku na sídlo, sdílí slot s výpravou):
  - útok na tábor: zničení vrátí kořist a přinese slávu;
  - průzkum tábora jezdci;
  - průzkum okolí: odhalí skryté tábory v dosahu podle věku sídla.
- **Obtěžování**: tábory do 3 polí snižují bezpečnost sídla a bezpečnost cest (hlídky to tlumí). Vici těsně u tábora vynášejí o polovinu méně.
- **Vůdce banditů**: silné skryté doupě od Města (v Provincii zaručené po prvním táboře), úkol Prokonzula „Dopadni vůdce banditů“.
- Úkol Konzula „Lov na lupiče“ nyní vyžaduje zničit dva tábory.
