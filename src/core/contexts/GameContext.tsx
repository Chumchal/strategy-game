"use client";

import { createContext, useContext, useCallback, useMemo } from "react";
import { useLocalStorage } from "@/core/hooks/useLocalStorage";
import type { GameState, Resources, Settlement, Construction, GridId } from "@/core/types/game";
import { lowerAge, nextAge, AGE_ORDER } from "@/core/types/game";
import { getQuestConfig, getQuestsForAge, initQuestsForAge } from "@/features/quests/utils/questUtils";
import { checkPlayerAgeRequirements, checkSettlementAgeRequirements } from "@/features/age/utils/ageUtils";
import { getBuildingConfig, getBuildCost, canAfford, getMaxBuildingLevel, getMaxPerSettlement, checkBuildingRequires, checkSettlementBuildingRequires } from "@/features/buildings/utils/buildingUtils";
import { getConstructionDuration, getMaxConcurrentSlots } from "@/features/construction/utils/constructionUtils";
import gameDefaults from "@/config/gameDefaults.json";
import settlementFoundingRequirements from "@/config/settlementFoundingRequirements.json";
import type { FoundingRequirements } from "@/features/age/utils/ageUtils";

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
      quests: gameState.quests ?? initQuestsForAge("Osada"),
    };
  }, [gameState]);

  const startNewGame = useCallback(
    (playerName: string) => {
      const now = new Date().toISOString();
      const capitalId = crypto.randomUUID();
      const capital: Settlement = {
        id: capitalId,
        name: gameDefaults.startingSettlementName,
        age: gameDefaults.startingAge as GameState["age"],
        population: { ...gameDefaults.startingPopulation },
        productionMultipliers: { ...gameDefaults.productionMultipliers } as Settlement["productionMultipliers"],
        parentId: null,
        foundedAt: now,
        buildings: [],
      };
      const newGame: GameState = {
        playerName,
        age: gameDefaults.startingAge as GameState["age"],
        resources: { ...gameDefaults.startingResources } as GameState["resources"],
        settlements: [capital],
        constructions: [],
        quests: initQuestsForAge(gameDefaults.startingAge as GameState["age"]),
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
    const target = nextAge(safeGameState.age);
    if (!target) return false;
    return checkPlayerAgeRequirements(target, safeGameState).met && allQuestsDone;
  }, [safeGameState, allQuestsDone]);

  const upgradePlayerAge = useCallback(() => {
    setGameState((prev) => {
      if (!prev) return prev;
      const target = nextAge(prev.age);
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
      return { ...prev, age: target, quests: mergedQuests, lastSavedAt: new Date().toISOString() };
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
        if (AGE_ORDER.indexOf(safeGameState.age) <= AGE_ORDER.indexOf(settlement.age)) return false;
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
          if (AGE_ORDER.indexOf(prev.age) <= AGE_ORDER.indexOf(settlement.age)) return prev;
        } else {
          const parent = prev.settlements.find((s) => s.id === settlement.parentId);
          if (!parent || AGE_ORDER.indexOf(parent.age) < AGE_ORDER.indexOf(settlement.age) + 2) return prev;
        }
        if (!checkSettlementAgeRequirements(target, settlement, prev.resources).met) return prev;
        const updatedSettlements = prev.settlements.map((s) =>
          s.id === settlementId ? { ...s, age: target } : s
        );
        return { ...prev, settlements: updatedSettlements, lastSavedAt: new Date().toISOString() };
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
