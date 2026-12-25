"use client";

import type { Population } from "@/core/types/game";
import { countPeople, POPULATION_CLASSES } from "@/core/utils/population";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";
import { POPULATION_LABELS } from "@/shared/constants/labels";

interface PopulationPanelProps {
  population: Population;
  settlementFoodRate: { production: number; consumption: number };
  employedWorkers: WorkerRequirement;
  departed: Population;
  // Vojáci se počítají zvlášť, nepracují a nebydlí v obydlích
  soldiers: number;
  // Mobilizovaný podíl plebejců (0–1) a jejich počet
  mobilization: { share: number; count: number };
}

export function PopulationPanel({
  population,
  settlementFoodRate,
  employedWorkers,
  departed,
  soldiers,
  mobilization,
}: PopulationPanelProps) {
  const mobilizedPercent = Math.round(mobilization.share * 100);
  const foodBalance = settlementFoodRate.production - settlementFoodRate.consumption;

  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark/40 flex flex-col gap-3 border p-4">
      <h3 className="text-roman-stone text-xs tracking-wider uppercase">Populace</h3>
      <div className="flex flex-col gap-2">
        {POPULATION_CLASSES.map((cls) => (
          <div key={cls} className="flex justify-between">
            <span className="text-roman-stone/70 text-sm">{POPULATION_LABELS[cls]}</span>
            <span className="text-roman-gold font-semibold">
              {population[cls]}
              <span className="text-roman-stone/50 ml-1 text-xs">
                (volní: {population[cls] - employedWorkers[cls]})
              </span>
            </span>
          </div>
        ))}
        <div className="border-roman-stone-dark/40 flex justify-between border-t pt-2">
          <span className="text-roman-stone text-sm">Celkem</span>
          <span className="text-roman-gold font-bold">{countPeople(population)}</span>
        </div>
        {mobilization.share > 0 && (
          <div
            className="flex justify-between rounded border border-orange-700/60 bg-orange-950/30 px-2 py-1"
            title={`Mobilizovaní plebejci brání sídlo, produkce všech surovin je nižší o ${mobilizedPercent} %`}
          >
            <span className="text-sm text-orange-300">Mobilizace {mobilizedPercent} %</span>
            <span className="font-semibold text-orange-300">
              {mobilization.count}
              <span className="ml-1 text-xs font-normal text-orange-300/70">
                (produkce −{mobilizedPercent} %)
              </span>
            </span>
          </div>
        )}
        {soldiers > 0 && (
          <div className="flex justify-between" title="Vojáci se do obyvatel nepočítají">
            <span className="text-roman-stone/70 text-sm">Vojáci</span>
            <span className="font-semibold text-red-300/90">{soldiers}</span>
          </div>
        )}
        {countPeople(departed) > 0 && (
          <div
            className="flex justify-between"
            title="Vrátí se, až spokojenost jejich třídy stoupne"
          >
            <span className="text-sm text-red-400/80">Odešlo</span>
            <span className="font-semibold text-red-400">{countPeople(departed)}</span>
          </div>
        )}
        <div className="border-roman-stone-dark/40 flex flex-col gap-1 border-t pt-2">
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">Produkce jídla</span>
            <span className="text-xs text-green-500/80">
              +{settlementFoodRate.production.toFixed(1)}/s
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">
              Spotřeba{soldiers > 0 ? " (i vojáci)" : ""}
            </span>
            <span className="text-xs text-red-500/80">
              -{settlementFoodRate.consumption.toFixed(1)}/s
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">Bilance</span>
            <span
              className={`text-xs ${foodBalance >= 0 ? "text-green-500/80" : "text-red-500/80"}`}
            >
              {foodBalance >= 0 ? "+" : ""}
              {foodBalance.toFixed(1)}/s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
