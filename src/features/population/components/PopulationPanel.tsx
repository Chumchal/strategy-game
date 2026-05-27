"use client";

import type { Population } from "@/core/types/game";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";

interface PopulationPanelProps {
  population: Population;
  settlementFoodRate: { production: number; consumption: number };
  employedWorkers: WorkerRequirement;
}

export function PopulationPanel({ population, settlementFoodRate, employedWorkers }: PopulationPanelProps) {
  const total = population.otroci + population.plebejci + population.patricijove;
  const foodBalance = settlementFoodRate.production - settlementFoodRate.consumption;

  return (
    <div className="bg-roman-dark-lighter border border-roman-stone-dark/40 p-4 flex flex-col gap-3">
      <h3 className="text-roman-stone text-xs uppercase tracking-wider">Populace</h3>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          <span className="text-roman-stone/70 text-sm">Otroci</span>
          <span className="text-roman-gold font-semibold">
            {population.otroci}
            <span className="text-roman-stone/50 text-xs ml-1">(volní: {population.otroci - employedWorkers.otroci})</span>
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-roman-stone/70 text-sm">Plebejci</span>
          <span className="text-roman-gold font-semibold">
            {population.plebejci}
            <span className="text-roman-stone/50 text-xs ml-1">(volní: {population.plebejci - employedWorkers.plebejci})</span>
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-roman-stone/70 text-sm">Patriciové</span>
          <span className="text-roman-gold font-semibold">
            {population.patricijove}
            <span className="text-roman-stone/50 text-xs ml-1">(volní: {population.patricijove - employedWorkers.patricijove})</span>
          </span>
        </div>
        <div className="border-t border-roman-stone-dark/40 pt-2 flex justify-between">
          <span className="text-roman-stone text-sm">Celkem</span>
          <span className="text-roman-gold font-bold">{total}</span>
        </div>
        <div className="border-t border-roman-stone-dark/40 pt-2 flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">Produkce jídla</span>
            <span className="text-green-500/80 text-xs">+{settlementFoodRate.production.toFixed(1)}/s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">Spotřeba</span>
            <span className="text-red-500/80 text-xs">-{settlementFoodRate.consumption.toFixed(1)}/s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-roman-stone/70 text-xs">Bilance</span>
            <span className={`text-xs ${foodBalance >= 0 ? "text-green-500/80" : "text-red-500/80"}`}>
              {foodBalance >= 0 ? "+" : ""}{foodBalance.toFixed(1)}/s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
