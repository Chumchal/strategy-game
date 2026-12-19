"use client";

import { createContext, useContext, useCallback, useMemo } from "react";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import type { GameState, Resources, ResourceKey, Settlement, Construction, GridId, MessageConfig } from "@/core/types/game";
import { lowerAge, nextAge, playerNextAge, AGE_ORDER, PLAYER_AGE_TO_AGE } from "@/core/types/game";
import { getQuestConfig, getQuestsForAge, initQuestsForAge } from "@/features/quests/utils/questUtils";
import { buildSaveSlot, writeSaveSlot, getSaveSlot, deleteSaveSlot, migrateSlot } from "@/features/saves";
import type { SaveSlotId } from "@/features/saves";
import { checkPlayerAgeRequirements, checkSettlementAgeRequirements } from "@/features/age";
import { getBuildingConfig, getBuildCost, canAfford, getMaxBuildingLevel, getMaxPerSettlement, checkBuildingRequires, checkSettlementBuildingRequires, getEffectiveBuildingWorkers, getAvailableWorkers, hasEnoughWorkers, getDemolishRefund } from "@/features/buildings/utils/buildingUtils";
import { getConstructionDuration, getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import { createMessage } from "@/features/events/utils/messageUtils";
import gameDefaults from "@/config/gameDefaults.json";
import playerAgeReq from "@/config/playerAgeRequirements.json";
import settlementAgeReq from "@/config/settlementAgeRequirements.json";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import type { FoundingRequirements } from "@/features/age";

interface GameContextValue {
  gameState: GameState | null;
  hasActiveGame: boolean;
  startNewGame: (playerName: string) => void;
  resetGame: () => void;
  updateResources: (patch: Partial<Resources>) => void;
  selectedSettlement: Settlement | null;
  selectSettlement: (id: string) => void;
  foundSettlement: (parentId: string, name: string) => void;
  canFound: (parentId: string) => boolean;
  buildBuilding: (settlementId: string, buildingKey: string, gridPosition?: number, gridId?: GridId) => void;
  upgradeBuilding: (settlementId: string, buildingInstanceId: string) => void;
  completeConstruction: (constructionId: string) => void;
  setGridPosition: (settlementId: string, buildingId: string, position: number | undefined, gridId?: GridId) => void;
  moveBuildingToGrid: (settlementId: string, buildingId: string, targetGridId: GridId) => void;
  upgradePlayerAge: () => void;
  upgradeSettlementAge: (settlementId: string) => void;
  canUpgradePlayerAge: boolean;
  canUpgradeSettlement: (settlementId: string) => boolean;
  renameSettlement: (settlementId: string, name: string) => void;
  activateQuest: (questId: string) => void;
  completeQuest: (questId: string) => void;
  addMessage: (config: MessageConfig) => void;
  deleteMessage: (id: string) => void;
  markMessageRead: (id: string) => void;
  demolishBuilding: (settlementId: string, buildingInstanceId: string) => void;
  toggleBuildingPaused: (settlementId: string, buildingInstanceId: string) => void;
  setTradeAgreement: (resource: ResourceKey, ratePerSecond: number) => void;
  addDebt: (amount: number) => void;
  repayDebt: (goldAmount: number) => void;
  saveGame: (slotId: SaveSlotId) => void;
  loadSave: (slotId: SaveSlotId) => void;
  deleteSave: (slotId: SaveSlotId) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useLocalStorage<GameState | null>(
    "roma-game-state",
    null
  );

  const hasActiveGame = gameState !== null;

  // Migrace starých save souborů — přidat chybějící pole
  const safeGameState = useMemo(() => {
    if (!gameState) return null;
    return {
      ...gameState,
      constructions: gameState.constructions ?? [],
      quests: gameState.quests ?? initQuestsForAge("Tribun"),
      messages: gameState.messages ?? [],
      debt: gameState.debt ?? 0,
      tradeAgreements: gameState.tradeAgreements ?? {},
    };
  }, [gameState]);

  const startNewGame = useCallback(
    (playerName: string) => {
      const now = new Date().toISOString();
      const capitalId = crypto.randomUUID();
      const capital: Settlement = {
        id: capitalId,
        name: gameDefaults.startingSettlementName,
        age: "Osada",
        population: { ...gameDefaults.startingPopulation },
        productionMultipliers: { ...gameDefaults.productionMultipliers } as Settlement["productionMultipliers"],
        parentId: null,
        foundedAt: now,
        buildings: [],
      };
      const startMsgConfig = (gameDefaults as { startMessage?: MessageConfig }).startMessage;
      const newGame: GameState = {
        playerName,
        age: gameDefaults.startingAge as GameState["age"],
        resources: { ...gameDefaults.startingResources } as GameState["resources"],
        settlements: [capital],
        constructions: [],
        quests: initQuestsForAge("Tribun"),
        messages: startMsgConfig ? [createMessage(startMsgConfig)] : [],
        debt: 0,
        selectedSettlementId: capitalId,
        createdAt: now,
        lastSavedAt: now,
      };
      setGameState(newGame);
    },
    [setGameState]
  );

  const resetGame = useCallback(() => {
    setGameState(null);
  }, [setGameState]);

  const updateResources = useCallback(
    (delta: Partial<Resources>) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const updated = { ...prev.resources };
        for (const [key, value] of Object.entries(delta)) {
          (updated as Record<string, number>)[key] =
            Math.max(0, (updated as Record<string, number>)[key] + (value ?? 0));
        }
        return {
          ...prev,
          resources: updated,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const selectedSettlement = useMemo(
    () => safeGameState?.settlements.find((s) => s.id === safeGameState.selectedSettlementId) ?? null,
    [safeGameState]
  );

  const selectSettlement = useCallback(
    (id: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        return { ...prev, selectedSettlementId: id };
      });
    },
    [setGameState]
  );

  const canFound = useCallback(
    (parentId: string): boolean => {
      if (!safeGameState) return false;
      const parent = safeGameState.settlements.find((s) => s.id === parentId);
      if (!parent) return false;
      if (parent.age === "Osada") return false;
      const childCount = safeGameState.settlements.filter((s) => s.parentId === parentId).length;
      return childCount < gameDefaults.maxSubSettlements;
    },
    [safeGameState]
  );

  const foundSettlement = useCallback(
    (parentId: string, name: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const parent = prev.settlements.find((s) => s.id === parentId);
        if (!parent) return prev;
        if (parent.age === "Osada") return prev;
        const childCount = prev.settlements.filter((s) => s.parentId === parentId).length;
        if (childCount >= gameDefaults.maxSubSettlements) return prev;
        const newAge = lowerAge(parent.age);
        if (!newAge) return prev;
        const now = new Date().toISOString();
        const newSettlement: Settlement = {
          id: crypto.randomUUID(),
          name,
          age: newAge,
          population: { ...gameDefaults.newSettlementPopulation },
          productionMultipliers: { ...gameDefaults.productionMultipliers } as Settlement["productionMultipliers"],
          parentId,
          foundedAt: now,
          buildings: [],
        };
        const foundingReq = (settlementFoundingRequirements as Record<string, FoundingRequirements>)[newAge];
        const updatedResources = { ...prev.resources };
        if (foundingReq?.resources) {
          for (const [key, amount] of Object.entries(foundingReq.resources)) {
            (updatedResources as Record<string, number>)[key] =
              ((updatedResources as Record<string, number>)[key] ?? 0) - (amount ?? 0);
          }
        }
        return {
          ...prev,
          resources: updatedResources,
          settlements: [...prev.settlements, newSettlement],
          lastSavedAt: now,
        };
      });
    },
    [setGameState]
  );

  const buildBuilding = useCallback(
    (settlementId: string, buildingKey: string, gridPosition?: number, gridId?: GridId) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const prevConstructions = prev.constructions ?? [];
        const config = getBuildingConfig(buildingKey);
        if (!config) return prev;
        const settlement = prev.settlements.find((s) => s.id === settlementId);
        if (!settlement) return prev;
        if (getMaxBuildingLevel(config, settlement.age) === 0) return prev;
        // Počet existujících + probíhajících staveb tohoto druhu
        const inProgressCount = prevConstructions.filter(
          (c) => c.settlementId === settlementId && c.buildingKey === buildingKey && c.type === "build"
        ).length;
        const currentCount = settlement.buildings.filter((b) => b.buildingKey === buildingKey).length + inProgressCount;
        if (currentCount >= getMaxPerSettlement(config, settlement.age)) return prev;
        // Kontrola počtu souběžných staveb v sídlu
        const activeInSettlement = prevConstructions.filter((c) => c.settlementId === settlementId).length;
        if (activeInSettlement >= getMaxConcurrentSlots(settlement.age)) return prev;
        const cost = getBuildCost(buildingKey, 1);
        if (!canAfford(prev.resources, cost)) return prev;
        const needed = getEffectiveBuildingWorkers(config, 1);
        if (!hasEnoughWorkers(getAvailableWorkers(settlement, prevConstructions), needed)) return prev;
        const updatedResources = { ...prev.resources };
        for (const [key, amount] of Object.entries(cost)) {
          (updatedResources as Record<string, number>)[key] -= amount ?? 0;
        }
        const construction: Construction = {
          id: crypto.randomUUID(),
          settlementId,
          buildingKey,
          type: "build",
          startedAt: new Date().toISOString(),
          duration: getConstructionDuration(buildingKey, "build", 1),
          gridPosition,
          gridId: gridId ?? "main",
        };
        return {
          ...prev,
          resources: updatedResources,
          constructions: [...prevConstructions, construction],
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const allQuestsDone = useMemo(() => {
    if (!safeGameState) return false;
    return getQuestsForAge(safeGameState.age).every((q) => {
      const progress = safeGameState.quests.find((p) => p.questId === q.id);
      return progress?.status !== "active";
    });
  }, [safeGameState]);

  const canUpgradePlayerAge = useMemo(() => {
    if (!safeGameState) return false;
    const target = playerNextAge(safeGameState.age);
    if (!target) return false;
    return checkPlayerAgeRequirements(target, safeGameState).met && allQuestsDone;
  }, [safeGameState, allQuestsDone]);

  const upgradePlayerAge = useCallback(() => {
    setGameState((prev) => {
      if (!prev) return prev;
      const target = playerNextAge(prev.age);
      if (!target) return prev;
      if (!checkPlayerAgeRequirements(target, prev).met) return prev;
      const prevQuests = prev.quests ?? [];
      const newAgeQuests = initQuestsForAge(target);
      const mergedQuests = [...prevQuests];
      for (const nq of newAgeQuests) {
        if (!mergedQuests.find((q) => q.questId === nq.questId)) {
          mergedQuests.push(nq);
        }
      }
      const playerMsgEntry = (playerAgeReq as Record<string, { message?: MessageConfig }>)[target];
      const prevMessages = prev.messages ?? [];
      const newMessages = playerMsgEntry?.message
        ? [...prevMessages, createMessage(playerMsgEntry.message)]
        : prevMessages;
      return { ...prev, age: target, quests: mergedQuests, messages: newMessages, lastSavedAt: new Date().toISOString() };
    });
  }, [setGameState]);

  const canUpgradeSettlement = useCallback(
    (settlementId: string): boolean => {
      if (!safeGameState) return false;
      const settlement = safeGameState.settlements.find((s) => s.id === settlementId);
      if (!settlement) return false;
      const target = nextAge(settlement.age);
      if (!target) return false;
      // Pro hlavní sídlo (bez rodiče) musí být globální věk hráče vyšší.
      // Pro podsídla musí být věk přímého nadřízeného sídla vyšší.
      if (settlement.parentId === null) {
        if (AGE_ORDER.indexOf(PLAYER_AGE_TO_AGE[safeGameState.age]) <= AGE_ORDER.indexOf(settlement.age)) return false;
      } else {
        const parent = safeGameState.settlements.find((s) => s.id === settlement.parentId);
        if (!parent || AGE_ORDER.indexOf(parent.age) < AGE_ORDER.indexOf(settlement.age) + 2) return false;
      }
      return checkSettlementAgeRequirements(target, settlement, safeGameState.resources).met;
    },
    [safeGameState]
  );

  const upgradeSettlementAge = useCallback(
    (settlementId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const settlement = prev.settlements.find((s) => s.id === settlementId);
        if (!settlement) return prev;
        const target = nextAge(settlement.age);
        if (!target) return prev;
        if (settlement.parentId === null) {
          if (AGE_ORDER.indexOf(PLAYER_AGE_TO_AGE[prev.age]) <= AGE_ORDER.indexOf(settlement.age)) return prev;
        } else {
          const parent = prev.settlements.find((s) => s.id === settlement.parentId);
          if (!parent || AGE_ORDER.indexOf(parent.age) < AGE_ORDER.indexOf(settlement.age) + 2) return prev;
        }
        if (!checkSettlementAgeRequirements(target, settlement, prev.resources).met) return prev;
        const updatedSettlements = prev.settlements.map((s) =>
          s.id === settlementId ? { ...s, age: target } : s
        );
        const settleMsgEntry = (settlementAgeReq as Record<string, { message?: MessageConfig }>)[target];
        const prevMessages = prev.messages ?? [];
        const newMessages = settleMsgEntry?.message
          ? [...prevMessages, createMessage(settleMsgEntry.message)]
          : prevMessages;
        return { ...prev, settlements: updatedSettlements, messages: newMessages, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const renameSettlement = useCallback(
    (settlementId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setGameState((prev) => {
        if (!prev) return prev;
        const updatedSettlements = prev.settlements.map((s) =>
          s.id === settlementId ? { ...s, name: trimmed } : s
        );
        return { ...prev, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const upgradeBuilding = useCallback(
    (settlementId: string, buildingInstanceId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const prevConstructions = prev.constructions ?? [];
        const settlement = prev.settlements.find((s) => s.id === settlementId);
        if (!settlement) return prev;
        const instance = settlement.buildings.find((b) => b.id === buildingInstanceId);
        if (!instance) return prev;
        const config = getBuildingConfig(instance.buildingKey);
        if (!config) return prev;
        const nextLevel = instance.level + 1;
        const maxLevel = getMaxBuildingLevel(config, settlement.age);
        if (nextLevel > maxLevel) return prev;
        // Kontrola že instance již není v procesu upgradu
        if (prevConstructions.some((c) => c.buildingInstanceId === buildingInstanceId)) return prev;
        // Kontrola počtu souběžných staveb v sídlu
        const activeInSettlement = prevConstructions.filter((c) => c.settlementId === settlementId).length;
        if (activeInSettlement >= getMaxConcurrentSlots(settlement.age)) return prev;
        const cost = getBuildCost(instance.buildingKey, nextLevel);
        if (!canAfford(prev.resources, cost)) return prev;
        const currentWorkers = getEffectiveBuildingWorkers(config, instance.level);
        const nextWorkers = getEffectiveBuildingWorkers(config, nextLevel);
        const extraNeeded = {
          otroci: Math.max(0, nextWorkers.otroci - currentWorkers.otroci),
          plebejci: Math.max(0, nextWorkers.plebejci - currentWorkers.plebejci),
          patricijove: Math.max(0, nextWorkers.patricijove - currentWorkers.patricijove),
        };
        if (!hasEnoughWorkers(getAvailableWorkers(settlement, prevConstructions), extraNeeded)) return prev;
        const levelConfig = config.levels.find((l) => l.level === nextLevel);
        if (!checkBuildingRequires(levelConfig?.requires, settlement.buildings)) return prev;
        if (!checkSettlementBuildingRequires(levelConfig?.settlementRequires, settlement.buildings)) return prev;
        const updatedResources = { ...prev.resources };
        for (const [key, amount] of Object.entries(cost)) {
          (updatedResources as Record<string, number>)[key] -= amount ?? 0;
        }
        const construction: Construction = {
          id: crypto.randomUUID(),
          settlementId,
          buildingKey: instance.buildingKey,
          buildingInstanceId,
          type: "upgrade",
          startedAt: new Date().toISOString(),
          duration: getConstructionDuration(instance.buildingKey, "upgrade", nextLevel),
        };
        return {
          ...prev,
          resources: updatedResources,
          constructions: [...prevConstructions, construction],
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const completeConstruction = useCallback(
    (constructionId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const prevConstructions = prev.constructions ?? [];
        const construction = prevConstructions.find((c) => c.id === constructionId);
        if (!construction) return prev;
        const settlement = prev.settlements.find((s) => s.id === construction.settlementId);
        if (!settlement) return prev;
        const config = getBuildingConfig(construction.buildingKey);
        if (!config) return prev;

        let updatedSettlements = prev.settlements;

        if (construction.type === "build") {
          const levelConfig = config.levels.find((l) => l.level === 1);
          const bonus = levelConfig?.populationBonus;
          updatedSettlements = prev.settlements.map((s) => {
            if (s.id !== construction.settlementId) return s;
            return {
              ...s,
              population: bonus
                ? {
                    otroci: s.population.otroci + bonus.otroci,
                    plebejci: s.population.plebejci + bonus.plebejci,
                    patricijove: s.population.patricijove + bonus.patricijove,
                  }
                : s.population,
              buildings: [...s.buildings, { id: crypto.randomUUID(), buildingKey: construction.buildingKey, level: 1, gridPosition: construction.gridPosition, gridId: construction.gridId ?? "main" }],
            };
          });
        } else {
          const instance = settlement.buildings.find((b) => b.id === construction.buildingInstanceId);
          if (!instance) return prev;
          const nextLevel = instance.level + 1;
          const levelConfig = config.levels.find((l) => l.level === nextLevel);
          const bonus = levelConfig?.populationBonus;
          updatedSettlements = prev.settlements.map((s) => {
            if (s.id !== construction.settlementId) return s;
            return {
              ...s,
              population: bonus
                ? {
                    otroci: s.population.otroci + bonus.otroci,
                    plebejci: s.population.plebejci + bonus.plebejci,
                    patricijove: s.population.patricijove + bonus.patricijove,
                  }
                : s.population,
              buildings: s.buildings.map((b) =>
                b.id === construction.buildingInstanceId ? { ...b, level: nextLevel } : b
              ),
            };
          });
        }

        return {
          ...prev,
          settlements: updatedSettlements,
          constructions: prevConstructions.filter((c) => c.id !== constructionId),
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const setGridPosition = useCallback(
    (settlementId: string, buildingId: string, position: number | undefined, gridId?: GridId) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const updatedSettlements = prev.settlements.map((s) => {
          if (s.id !== settlementId) return s;
          const movingBuilding = s.buildings.find((b) => b.id === buildingId);
          const effectiveGridId = gridId ?? (movingBuilding?.gridId ?? "main");
          const buildings = s.buildings.map((b) => {
            // Uvolní pozici případnému jinému držiteli ve stejné mřížce
            if (
              position !== undefined &&
              b.id !== buildingId &&
              b.gridPosition === position &&
              (b.gridId ?? "main") === effectiveGridId
            ) {
              return { ...b, gridPosition: undefined };
            }
            if (b.id === buildingId) {
              return { ...b, gridPosition: position, ...(gridId !== undefined ? { gridId } : {}) };
            }
            return b;
          });
          return { ...s, buildings };
        });
        return { ...prev, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const activateQuest = useCallback(
    (questId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const quests = (prev.quests ?? []).map((q) =>
          q.questId === questId && q.status === "locked" ? { ...q, status: "active" as const } : q
        );
        return { ...prev, quests, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const completeQuest = useCallback(
    (questId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const config = getQuestConfig(questId);
        if (!config) return prev;
        const updatedResources = { ...prev.resources };
        for (const obj of config.objectives) {
          if (obj.type === "pay_resource") {
            (updatedResources as Record<string, number>)[obj.resource] =
              ((updatedResources as Record<string, number>)[obj.resource] ?? 0) - obj.amount;
          }
        }
        for (const [key, amount] of Object.entries(config.reward)) {
          (updatedResources as Record<string, number>)[key] =
            ((updatedResources as Record<string, number>)[key] ?? 0) + (amount ?? 0);
        }
        const quests = (prev.quests ?? []).map((q) =>
          q.questId === questId ? { ...q, status: "completed" as const } : q
        );
        return { ...prev, resources: updatedResources, quests, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const addMessage = useCallback(
    (config: MessageConfig) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const msg = createMessage(config);
        return { ...prev, messages: [...(prev.messages ?? []), msg] };
      });
    },
    [setGameState]
  );

  const deleteMessage = useCallback(
    (id: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        return { ...prev, messages: (prev.messages ?? []).filter((m) => m.id !== id) };
      });
    },
    [setGameState]
  );

  const markMessageRead = useCallback(
    (id: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const msg = (prev.messages ?? []).find((m) => m.id === id);
        if (!msg || msg.read) return prev;
        return {
          ...prev,
          messages: (prev.messages ?? []).map((m) => m.id === id ? { ...m, read: true } : m),
        };
      });
    },
    [setGameState]
  );

  const demolishBuilding = useCallback(
    (settlementId: string, buildingInstanceId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const settlement = prev.settlements.find((s) => s.id === settlementId);
        if (!settlement) return prev;
        const instance = settlement.buildings.find((b) => b.id === buildingInstanceId);
        if (!instance) return prev;
        const refund = getDemolishRefund(instance.buildingKey, instance.level);
        const updatedResources = { ...prev.resources };
        for (const [key, amount] of Object.entries(refund)) {
          (updatedResources as Record<string, number>)[key] =
            ((updatedResources as Record<string, number>)[key] ?? 0) + (amount ?? 0);
        }
        const config = getBuildingConfig(instance.buildingKey);
        const totalPopBonus = config
          ? config.levels
              .filter((l) => l.level <= instance.level)
              .reduce(
                (acc, l) => ({
                  otroci: acc.otroci + (l.populationBonus?.otroci ?? 0),
                  plebejci: acc.plebejci + (l.populationBonus?.plebejci ?? 0),
                  patricijove: acc.patricijove + (l.populationBonus?.patricijove ?? 0),
                }),
                { otroci: 0, plebejci: 0, patricijove: 0 }
              )
          : { otroci: 0, plebejci: 0, patricijove: 0 };
        const hasPopBonus =
          totalPopBonus.otroci > 0 || totalPopBonus.plebejci > 0 || totalPopBonus.patricijove > 0;
        const updatedSettlements = prev.settlements.map((s) =>
          s.id !== settlementId
            ? s
            : {
                ...s,
                population: hasPopBonus
                  ? {
                      otroci: Math.max(0, s.population.otroci - totalPopBonus.otroci),
                      plebejci: Math.max(0, s.population.plebejci - totalPopBonus.plebejci),
                      patricijove: Math.max(0, s.population.patricijove - totalPopBonus.patricijove),
                    }
                  : s.population,
                buildings: s.buildings.filter((b) => b.id !== buildingInstanceId),
              }
        );
        return { ...prev, resources: updatedResources, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const toggleBuildingPaused = useCallback(
    (settlementId: string, buildingInstanceId: string) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const updatedSettlements = prev.settlements.map((s) => {
          if (s.id !== settlementId) return s;
          const buildings = s.buildings.map((b) =>
            b.id === buildingInstanceId ? { ...b, paused: !b.paused } : b
          );
          return { ...s, buildings };
        });
        return { ...prev, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const setTradeAgreement = useCallback(
    (resource: ResourceKey, ratePerSecond: number) => {
      setGameState((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tradeAgreements: { ...(prev.tradeAgreements ?? {}), [resource]: ratePerSecond },
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const addDebt = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      setGameState((prev) => {
        if (!prev) return prev;
        return { ...prev, debt: (prev.debt ?? 0) + amount, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  const repayDebt = useCallback(
    (goldAmount: number) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const currentDebt = prev.debt ?? 0;
        if (currentDebt <= 0) return prev;
        const actualRepayment = Math.min(goldAmount, prev.resources.zlato, currentDebt);
        if (actualRepayment <= 0) return prev;
        return {
          ...prev,
          resources: { ...prev.resources, zlato: prev.resources.zlato - actualRepayment },
          debt: currentDebt - actualRepayment,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    [setGameState]
  );

  const saveGame = useCallback(
    (slotId: SaveSlotId) => {
      if (!safeGameState) return;
      writeSaveSlot(slotId, buildSaveSlot(safeGameState));
    },
    [safeGameState]
  );

  const loadSave = useCallback(
    (slotId: SaveSlotId) => {
      const raw = getSaveSlot(slotId);
      if (!raw) return;
      const migrated = migrateSlot(raw);
      setGameState(migrated.state);
    },
    [setGameState]
  );

  const deleteSave = useCallback(
    (slotId: SaveSlotId) => {
      deleteSaveSlot(slotId);
    },
    []
  );

  const moveBuildingToGrid = useCallback(
    (settlementId: string, buildingId: string, targetGridId: GridId) => {
      setGameState((prev) => {
        if (!prev) return prev;
        const updatedSettlements = prev.settlements.map((s) => {
          if (s.id !== settlementId) return s;
          const buildings = s.buildings.map((b) => {
            if (b.id === buildingId) {
              return { ...b, gridId: targetGridId, gridPosition: undefined };
            }
            return b;
          });
          return { ...s, buildings };
        });
        return { ...prev, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
      });
    },
    [setGameState]
  );

  return (
    <GameContext value={{
      gameState: safeGameState, hasActiveGame, startNewGame, resetGame, updateResources,
      selectedSettlement, selectSettlement, foundSettlement, canFound,
      buildBuilding, upgradeBuilding, completeConstruction, setGridPosition, moveBuildingToGrid,
      upgradePlayerAge, upgradeSettlementAge, canUpgradePlayerAge, canUpgradeSettlement,
      renameSettlement, activateQuest, completeQuest,
      addMessage, deleteMessage, markMessageRead,
      demolishBuilding, toggleBuildingPaused,
      setTradeAgreement, addDebt, repayDebt,
      saveGame, loadSave, deleteSave,
    }}>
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
