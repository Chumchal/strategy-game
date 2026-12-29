"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useLocalStorage, useSaveFailed } from "@/core/hooks/useLocalStorage";
import * as architect from "@/core/state/architect";
import * as buildings from "@/core/state/buildings";
import * as cityEvents from "@/core/state/cityEvents";
import * as exploration from "@/core/state/exploration";
import { applyResourceDelta, createNewGame } from "@/core/state/gameState";
import * as legate from "@/core/state/legate";
import * as map from "@/core/state/map";
import * as messages from "@/core/state/messages";
import * as military from "@/core/state/military";
import * as militaryActions from "@/core/state/militaryActions";
import * as minigames from "@/core/state/minigames";
import * as player from "@/core/state/player";
import * as quests from "@/core/state/quests";
import * as satisfaction from "@/core/state/satisfaction";
import * as settlements from "@/core/state/settlements";
import { normalizeGameState } from "@/core/state/stateHelpers";
import * as townHall from "@/core/state/townHall";
import * as trading from "@/core/state/trading";
import * as vici from "@/core/state/vici";
import type { GameState, Settlement } from "@/core/types/game";
import type { SaveSlotId } from "@/features/saves/types";
import {
  buildSaveSlot,
  deleteSaveSlot,
  getSaveSlot,
  migrateSlot,
  writeSaveSlot,
} from "@/features/saves/utils/savesUtils";

// Přechod stavu: čistá funkce, která při nesplněných podmínkách vrací původní stav
type Transition<Args extends unknown[]> = (state: GameState, ...args: Args) => GameState;

/**
 * Převede přechody stavu na akce, které se volají bez předávání stavu.
 * @param {Function} update - Funkce, která přechod aplikuje na aktuální stav hry.
 * @returns {object} - Akce dostupné přes useGame(); jejich pravidla jsou v core/state.
 */
function createActions(update: (transition: (state: GameState) => GameState) => void) {
  const action =
    <Args extends unknown[]>(transition: Transition<Args>) =>
    (...args: Args) =>
      update((state) => transition(state, ...args));

  return {
    updateResources: action(applyResourceDelta),
    selectSettlement: action((state, id: string) => ({ ...state, selectedSettlementId: id })),

    foundSettlement: action(settlements.foundSettlement),
    renameSettlement: action(settlements.renameSettlement),
    upgradeSettlementAge: action(settlements.upgradeSettlementAge),
    upgradePlayerAge: action(player.upgradePlayerAge),

    buildBuilding: action(buildings.buildBuilding),
    upgradeBuilding: action(buildings.upgradeBuilding),
    completeConstruction: action(buildings.completeConstruction),
    demolishBuilding: action(buildings.demolishBuilding),
    toggleBuildingPaused: action(buildings.toggleBuildingPaused),
    setGridPosition: action(buildings.setGridPosition),
    moveBuildingToGrid: action(buildings.moveBuildingToGrid),

    updateSatisfaction: action(satisfaction.updateSatisfaction),
    migratePopulation: action(satisfaction.migratePopulation),

    updateMilitary: action(military.updateMilitary),
    repairBuilding: action(militaryActions.repairBuilding),
    startExpedition: action(militaryActions.startExpedition),
    setPatrolShare: action(militaryActions.setPatrolShare),
    toggleRecruitPaused: action(militaryActions.toggleRecruitPaused),
    setMobilization: action(militaryActions.setMobilization),
    startCampMission: action(militaryActions.startCampMission),
    sendGarrison: action(militaryActions.sendGarrison),
    recallGarrison: action(militaryActions.recallGarrison),
    reinforceGarrison: action(militaryActions.reinforceGarrison),
    celebrateTriumph: action(militaryActions.celebrateTriumph),

    hireLegate: action(legate.hireLegate),
    dismissLegate: action(legate.dismissLegate),
    assignLegate: action(legate.assignLegate),
    setLegateOrders: action(legate.setLegateOrders),

    moveSettlement: action(map.moveSettlement),
    buildRoad: action(map.buildRoad),
    completeRoads: action(map.completeRoads),

    startExploration: action(exploration.startExploration),
    completeExploration: action(exploration.completeExploration),

    foundVicus: action(vici.foundVicus),
    upgradeVicus: action(vici.upgradeVicus),
    demolishVicus: action(vici.demolishVicus),
    completeVici: action(vici.completeVici),

    updateCityEvents: action(cityEvents.updateCityEvents),
    resolveCityEvent: action(cityEvents.resolveCityEvent),

    setCityFocus: action(townHall.setCityFocus),
    hireSteward: action(townHall.hireSteward),
    dismissSteward: action(townHall.dismissSteward),
    setStewardOptions: action(townHall.setStewardOptions),
    setStewardDrawShare: action(townHall.setStewardDrawShare),
    allocateToSteward: action(townHall.allocateToSteward),
    runStewards: action(townHall.runStewards),

    hireArchitect: action(architect.hireArchitect),
    dismissArchitect: action(architect.dismissArchitect),
    assignArchitect: action(architect.assignArchitect),
    setArchitectRebuild: action(architect.setArchitectRebuild),
    setArchitectPlan: action(architect.setArchitectPlan),
    saveCityPlan: action(architect.saveCityPlan),
    deleteCityPlan: action(architect.deleteCityPlan),
    updateArchitect: action(architect.updateArchitect),

    activateQuest: action(quests.activateQuest),
    completeQuest: action(quests.completeQuest),
    addMessage: action(messages.addMessage),
    deleteMessage: action(messages.deleteMessage),
    deleteReadMessages: action(messages.deleteReadMessages),
    markMessageRead: action(messages.markMessageRead),

    trade: action(trading.trade),
    setTradeAgreement: action(trading.setTradeAgreement),
    addDebt: action(trading.addDebt),
    repayDebt: action(trading.repayDebt),

    startMinigame: action(minigames.startMinigame),
    finishMinigame: action(minigames.finishMinigame),
  };
}

interface GameContextValue extends ReturnType<typeof createActions> {
  gameState: GameState | null;
  hasActiveGame: boolean;
  // Průběžné ukládání selhalo, nejspíš je plné úložiště prohlížeče
  saveFailed: boolean;
  selectedSettlement: Settlement | null;
  canUpgradePlayerAge: boolean;
  canFound: (parentId: string) => boolean;
  canUpgradeSettlement: (settlementId: string) => boolean;
  startNewGame: (playerName: string) => void;
  resetGame: () => void;
  // Vrací false, když se uložení nepodařilo
  saveGame: (slotId: SaveSlotId) => boolean;
  loadSave: (slotId: SaveSlotId) => void;
  deleteSave: (slotId: SaveSlotId) => void;
}

const GAME_STATE_KEY = "roma-game-state";
// Stav se mění několikrát za sekundu a zapisuje se celý, proto se ukládá jen občas
const SAVE_DELAY_MS = 5000;

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [storedState, setStoredState] = useLocalStorage<GameState | null>(
    GAME_STATE_KEY,
    null,
    SAVE_DELAY_MS
  );
  const saveFailed = useSaveFailed(GAME_STATE_KEY);

  const gameState = useMemo(
    () => (storedState ? normalizeGameState(storedState) : null),
    [storedState]
  );

  const update = useCallback(
    (transition: (state: GameState) => GameState) => {
      setStoredState((prev) => {
        if (!prev) return prev;
        const state = normalizeGameState(prev);
        const next = transition(state);
        // Nezměněný stav vracíme jako původní referenci, aby nevyvolal překreslení
        return next === state ? prev : next;
      });
    },
    [setStoredState]
  );

  const actions = useMemo(() => createActions(update), [update]);

  // ---- Odvozené hodnoty ----

  const selectedSettlement = useMemo(
    () => gameState?.settlements.find((s) => s.id === gameState.selectedSettlementId) ?? null,
    [gameState]
  );

  const canUpgradePlayerAge = useMemo(
    () => gameState !== null && player.canUpgradePlayerAge(gameState),
    [gameState]
  );

  const canFound = useCallback(
    (parentId: string) => gameState !== null && settlements.canFoundSettlement(gameState, parentId),
    [gameState]
  );

  const canUpgradeSettlement = useCallback(
    (id: string) => gameState !== null && settlements.canUpgradeSettlementAge(gameState, id),
    [gameState]
  );

  // ---- Životní cyklus hry a ukládání ----

  const startNewGame = useCallback(
    (playerName: string) => setStoredState(createNewGame(playerName)),
    [setStoredState]
  );

  const resetGame = useCallback(() => setStoredState(null), [setStoredState]);

  const saveGame = useCallback(
    (slotId: SaveSlotId) =>
      gameState !== null && writeSaveSlot(slotId, buildSaveSlot(gameState)),
    [gameState]
  );

  const loadSave = useCallback(
    (slotId: SaveSlotId) => {
      const slot = getSaveSlot(slotId);
      if (slot) setStoredState(migrateSlot(slot).state);
    },
    [setStoredState]
  );

  return (
    <GameContext
      value={{
        ...actions,
        gameState,
        hasActiveGame: gameState !== null,
        saveFailed,
        selectedSettlement,
        canUpgradePlayerAge,
        canFound,
        canUpgradeSettlement,
        startNewGame,
        resetGame,
        saveGame,
        loadSave,
        deleteSave: deleteSaveSlot,
      }}
    >
      {children}
    </GameContext>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame must be used within GameProvider");
  }
  return ctx;
}
