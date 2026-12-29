import { ARCHITECT, ARCHITECT_NAMES, ARCHITECT_SPECIALTIES } from "@/config/architect";
import { CITY_FOCUS } from "@/config/cityFocus";
import { TRAVEL } from "@/config/map";
import { STEWARD, STEWARD_NAMES, STEWARD_RANKS, STEWARD_TRAITS } from "@/config/steward";
import type { StewardTraitConfig } from "@/config/steward";
import { AGE_ORDER } from "@/core/types/game";
import type {
  Architect,
  ArchitectSpecialtyId,
  CityFocusId,
  GameState,
  HexCoord,
  ResourceAmounts,
  ResourceKey,
  Resources,
  Settlement,
  Steward,
  StewardTraitId,
} from "@/core/types/game";
import { addResources, getResourceEntries } from "@/core/utils/resources";
import { hashNumber, hashText } from "@/features/map/utils/terrainUtils";
import { getTravelRoute } from "@/features/map/utils/travelUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { hasTownHall } from "./cityBonusUtils";

function canPay(resources: Resources, cost: ResourceAmounts): boolean {
  return getResourceEntries(cost).every(([key, amount]) => resources[key] >= amount);
}

// ---- Zaměření města ----

// Důvod, proč teď sídlu nelze nastavit zaměření, jinak null
export function getCityFocusBlocker(
  state: GameState,
  settlement: Settlement,
  focusId: CityFocusId
): string | null {
  if (AGE_ORDER.indexOf(settlement.age) < AGE_ORDER.indexOf(CITY_FOCUS.minAge)) {
    return `Zaměření lze zvolit od věku ${CITY_FOCUS.minAge}`;
  }
  if (!hasTownHall(settlement)) return "Vyžaduje funkční radnici";
  if (!settlement.focus) return null;
  if (settlement.focus.id === focusId) return "Toto zaměření už platí";
  if (settlement.focus.secondsLeft > 0) return "Město si na nové zaměření teprve zvyká";
  if (!canPay(state.resources, CITY_FOCUS.changeCost)) {
    return `Změna stojí ${formatResourceAmounts(CITY_FOCUS.changeCost)}`;
  }
  return null;
}

// Úroveň nejlepší funkční radnice v daných sídlech, 0 = žádná
export function getTownHallLevel(settlements: Settlement[]): number {
  return Math.max(
    0,
    ...settlements
      .flatMap((s) => s.buildings)
      .filter((b) => b.buildingKey === STEWARD.buildingKey && !b.paused && !b.damaged)
      .map((b) => b.level)
  );
}

// ---- Správci ----

// Nejvyšší počet správců podle nejlepší funkční radnice v říši
export function getStewardLimit(settlements: Settlement[]): number {
  const level = getTownHallLevel(settlements);
  return level === 0 ? 0 : STEWARD.maxByLevel[Math.min(level, STEWARD.maxByLevel.length) - 1];
}

// Zda radnice dovoluje správcům čerpat suroviny přímo z pokladny
export function isAutoDrawUnlocked(settlements: Settlement[]): boolean {
  return getTownHallLevel(settlements) >= STEWARD.autoDrawLevel;
}

export function isAutoDrawing({ autoDraw }: Steward, settlements: Settlement[]): boolean {
  return autoDraw === true && isAutoDrawUnlocked(settlements);
}

export function getDrawShare({ drawShares }: Steward, key: ResourceKey): number {
  return drawShares?.[key] ?? STEWARD.defaultDrawShare;
}

// Kolik suroviny smí správce teď odčerpat z pokladny na jednu stavbu
export function getDrawLimit(state: GameState, steward: Steward, key: ResourceKey): number {
  return Math.max(0, Math.floor(state.resources[key] * getDrawShare(steward, key)));
}

// Suroviny, ze kterých správce může zaplatit další stavbu: příděl a povolený podíl pokladny
export function getStewardFunds(state: GameState, steward: Steward): Resources {
  if (!isAutoDrawing(steward, state.settlements)) return steward.budget;
  return addResources(
    steward.budget,
    Object.fromEntries(STEWARD.resources.map((key) => [key, getDrawLimit(state, steward, key)]))
  );
}

export function getStewardedSettlements(settlements: Settlement[]): Settlement[] {
  return settlements.filter((s) => s.steward);
}

// Sídla, jejichž správce pracuje: není pozastavený a radnice na něj stačí; přednost mají služebně
// starší
export function getWorkingStewards(settlements: Settlement[]): Settlement[] {
  return getStewardedSettlements(settlements)
    .sort((a, b) => (a.steward?.hiredAt ?? "").localeCompare(b.steward?.hiredAt ?? ""))
    .slice(0, getStewardLimit(settlements))
    .filter((s) => !s.steward?.paused);
}

export function getStewardTrait({ trait }: Steward): StewardTraitConfig | null {
  return trait ? STEWARD_TRAITS[trait] : null;
}

export function getStewardSalary(steward: Steward): ResourceAmounts {
  return getStewardTrait(steward)?.salary ?? STEWARD.salary;
}

// Dosažený stupeň zkušenosti
export function getStewardRank({ experience = 0 }: Steward) {
  return STEWARD_RANKS.findLast(({ from }) => experience >= from) ?? STEWARD_RANKS[0];
}

// Body k cílové spokojenosti sídla za povahu jeho pracujícího správce
export function getStewardSatisfactionBonus(
  settlement: Settlement,
  settlements: Settlement[]
): number {
  const bonus = settlement.steward && getStewardTrait(settlement.steward)?.satisfaction;
  if (!bonus) return 0;
  return getWorkingStewards(settlements).some((s) => s.id === settlement.id) ? bonus : 0;
}

// Pseudonáhodné pořadí, které je pro stejný seed a kolo najímání vždy stejné
function shuffle<T>(items: T[], seed: number, round: number): T[] {
  return items
    .map((item, i) => ({ item, order: hashNumber(seed, round, i) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

export interface StewardCandidate {
  name: string;
  trait: StewardTraitId;
}

/**
 * Vrátí kandidáty na správce sídla, každého s jinou povahou. Závisí jen na sídle a počtu dosud
 * najatých správců, takže je nelze vyměnit znovunačtením hry.
 * @param {GameState} state - Aktuální stav hry.
 * @param {string} settlementId - Podsídlo, pro které se správce hledá.
 * @returns {StewardCandidate[]} - Kandidáti k výběru.
 */
export function getStewardCandidates(state: GameState, settlementId: string): StewardCandidate[] {
  const seed = hashText(settlementId);
  const round = state.stewardsHired ?? 0;
  const used = new Set(state.settlements.map((s) => s.steward?.name));
  const names = shuffle(
    STEWARD_NAMES.filter((name) => !used.has(name)),
    seed + 1,
    round
  );
  return shuffle(Object.keys(STEWARD_TRAITS) as StewardTraitId[], seed + 2, round)
    .slice(0, STEWARD.candidates)
    .map((trait, i) => ({ trait, name: names[i] }));
}

// Důvod, proč sídlu teď nelze najmout správce, jinak null
export function getHireBlocker(state: GameState, settlement: Settlement): string | null {
  if (settlement.parentId === null) return "Hlavní sídlo spravuješ sám";
  if (settlement.steward) return "Sídlo už správce má";
  const limit = getStewardLimit(state.settlements);
  if (limit === 0) return "Vyžaduje funkční radnici";
  if (getStewardedSettlements(state.settlements).length >= limit) {
    return "Víc správců dovolí až vyšší úroveň radnice";
  }
  if (!canPay(state.resources, STEWARD.hireCost)) {
    return `Najmutí stojí ${formatResourceAmounts(STEWARD.hireCost)}`;
  }
  return null;
}

// ---- Architekt ----

export function isArchitectUnlocked(settlements: Settlement[]): boolean {
  return getTownHallLevel(settlements) >= ARCHITECT.townHallLevel;
}

// Hodnoty architekta podle jeho odbornosti
export function getArchitectStats(specialtyId: ArchitectSpecialtyId | undefined) {
  const specialty = specialtyId ? ARCHITECT_SPECIALTIES[specialtyId] : undefined;
  const effort = specialty?.rebuildEffort ?? 1;
  const { cost, secondsPerMove } = ARCHITECT.rebuild;
  return {
    costDiscount: specialty?.costDiscount ?? ARCHITECT.costDiscount,
    timeDiscount: specialty?.timeDiscount ?? ARCHITECT.timeDiscount,
    salary: specialty?.salary ?? ARCHITECT.salary,
    travelTime: specialty?.travelTime ?? 1,
    rebuildSeconds: secondsPerMove * effort,
    rebuildCost: Object.fromEntries(
      getResourceEntries(cost).map(([key, amount]) => [key, Math.ceil(amount * effort)])
    ) as ResourceAmounts,
  };
}

export interface ArchitectCandidate {
  name: string;
  specialty: ArchitectSpecialtyId;
}

// Kandidáti na architekta, každý s jinou odborností; mění se jen po najmutí
export function getArchitectCandidates(state: GameState): ArchitectCandidate[] {
  const seed = hashText(state.createdAt);
  const round = state.architectsHired ?? 0;
  const names = shuffle(ARCHITECT_NAMES, seed + 1, round);
  return shuffle(Object.keys(ARCHITECT_SPECIALTIES) as ArchitectSpecialtyId[], seed + 2, round)
    .slice(0, ARCHITECT.candidates)
    .map((specialty, i) => ({ specialty, name: names[i] }));
}

// Důvod, proč architekt teď nepracuje, jinak null
export function getArchitectIdleReason(state: GameState): string | null {
  const { architect, settlements, resources } = state;
  if (!architect) return "Říše nemá architekta";
  if (!isArchitectUnlocked(settlements)) {
    return `Vyžaduje funkční radnici úrovně ${ARCHITECT.townHallLevel}`;
  }
  if (
    getResourceEntries(getArchitectStats(architect.specialty).salary).some(
      ([key]) => resources[key] <= 0
    )
  ) {
    return "V pokladně není zlato na jeho plat";
  }
  return architect.secondsLeft > 0 ? "Je na cestě" : null;
}

export function isArchitectWorkingIn(state: GameState, settlementId: string): boolean {
  return state.architect?.settlementId === settlementId && getArchitectIdleReason(state) === null;
}

// Důvod, proč teď nelze najmout architekta, jinak null
export function getArchitectHireBlocker(state: GameState): string | null {
  if (state.architect) return "Říše už architekta má";
  if (!isArchitectUnlocked(state.settlements)) {
    return `Vyžaduje funkční radnici úrovně ${ARCHITECT.townHallLevel}`;
  }
  if (!canPay(state.resources, ARCHITECT.hireCost)) {
    return `Najmutí stojí ${formatResourceAmounts(ARCHITECT.hireCost)}`;
  }
  return null;
}

// Trasa architekta na cestě a její uražený podíl (0–1); null, když necestuje
export function getArchitectJourney(state: GameState): { path: HexCoord[]; share: number } | null {
  const { architect, map } = state;
  const target = architect && map?.positions[architect.settlementId];
  if (!map || !target || architect.secondsLeft <= 0 || !architect.travelFrom) return null;
  const total = Math.max(1, architect.travelTotal ?? architect.secondsLeft);
  return {
    path: getTravelRoute(map, architect.travelFrom, target).path,
    share: 1 - architect.secondsLeft / total,
  };
}

// Pole, na kterém architekt právě je; na cestě nejbližší pole trasy
export function getArchitectPosition(state: GameState): HexCoord | null {
  const journey = getArchitectJourney(state);
  if (journey) return journey.path[Math.round(journey.share * (journey.path.length - 1))];
  return state.map?.positions[state.architect?.settlementId ?? ""] ?? null;
}

// Herní sekundy cesty architekta do jiného sídla z místa, kde právě je; cesty na mapě ji zkracují
export function getArchitectTravelTime(state: GameState, settlementId: string): number {
  const { architect, map } = state;
  if (!architect || architect.settlementId === settlementId) return 0;
  const from = getArchitectPosition(state);
  const to = map?.positions[settlementId];
  const seconds = map && from && to ? getTravelRoute(map, from, to).seconds : TRAVEL.minSeconds;
  return Math.round(seconds * getArchitectStats(architect.specialty).travelTime);
}

// ---- Platy ----

// Platy pracujících správců a architekta za herní minutu; bez radnice se neplatí
export function getStaffSalaries(
  settlements: Settlement[],
  architect: Architect | undefined
): ResourceAmounts {
  const salaries = getWorkingStewards(settlements).flatMap(({ steward }) =>
    steward ? [getStewardSalary(steward)] : []
  );
  if (architect && isArchitectUnlocked(settlements)) {
    salaries.push(getArchitectStats(architect.specialty).salary);
  }
  const totals: ResourceAmounts = {};
  for (const [key, amount] of salaries.flatMap(getResourceEntries)) {
    totals[key] = (totals[key] ?? 0) + amount;
  }
  return totals;
}
