import { CITY_FOCUS } from "@/config/cityFocus";
import { STEWARD } from "@/config/steward";
import { AGE_ORDER } from "@/core/types/game";
import type {
  CityFocusId,
  GameState,
  ResourceAmounts,
  ResourceKey,
  Resources,
  Settlement,
  Steward,
} from "@/core/types/game";
import { addResources, getResourceEntries } from "@/core/utils/resources";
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

// ---- Správci ----

// Úroveň nejlepší funkční radnice v říši, 0 = žádná
function getTownHallLevel(settlements: Settlement[]): number {
  return Math.max(
    0,
    ...settlements
      .flatMap((s) => s.buildings)
      .filter((b) => b.buildingKey === STEWARD.buildingKey && !b.paused && !b.damaged)
      .map((b) => b.level)
  );
}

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

// Platy pracujících správců za herní minutu
export function getStewardSalaries(settlements: Settlement[]): ResourceAmounts {
  const count = getWorkingStewards(settlements).length;
  if (count === 0) return {};
  return Object.fromEntries(
    getResourceEntries(STEWARD.salary).map(([key, amount]) => [key, amount * count])
  );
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
