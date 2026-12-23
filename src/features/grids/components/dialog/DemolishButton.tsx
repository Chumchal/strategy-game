"use client";

import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import type { SettlementBuilding } from "@/core/types/game";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { getDemolishTitle } from "@/features/buildings/utils/buildingLabels";
import { getTotalPopulationBonus } from "@/features/buildings/utils/buildingUtils";
import type { BuildingConfigEntry } from "@/features/buildings/utils/buildingUtils";
import { ActionButton } from "./ActionButton";

const CLASS_LABELS = { otroci: "otroků", plebejci: "plebejců", patricijove: "patricijů" };

interface DemolishButtonProps {
  building: SettlementBuilding;
  config: BuildingConfigEntry;
  onDemolish: () => void;
}

// Demolice s potvrzením, které upozorní na ztrátu obyvatel
export function DemolishButton({ building, config, onDemolish }: DemolishButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  const populationLoss = getTotalPopulationBonus(config, building.level);
  const lossLabel = POPULATION_CLASSES.filter((cls) => populationLoss[cls] > 0)
    .map((cls) => `${populationLoss[cls]} ${CLASS_LABELS[cls]}`)
    .join(", ");

  return (
    <div className="relative">
      <ActionButton
        icon={Trash2}
        title={getDemolishTitle(building.buildingKey, building.level)}
        className={
          isConfirming
            ? "border-red-700/60 bg-red-950/30 text-red-400"
            : "border-red-900/40 text-red-400/55 hover:border-red-900/70 hover:text-red-400"
        }
        onClick={() => setIsConfirming((v) => !v)}
      />
      {isConfirming && (
        <div className="bg-roman-dark absolute -top-8 left-full z-20 ml-2 flex flex-col items-center gap-1.5 rounded border border-red-800/60 px-3 py-1.5 whitespace-nowrap shadow-lg">
          <span className="text-lg text-red-300/80">Zbourat ?</span>
          {lossLabel && <span className="text-xs text-red-400/70">−{lossLabel}</span>}
          <div className="flex gap-2">
            <button
              onClick={() => {
                onDemolish();
                setIsConfirming(false);
              }}
              className="text-red-400 transition-colors hover:text-red-300"
              title="Potvrdit"
            >
              <Check size={24} />
            </button>
            <button
              onClick={() => setIsConfirming(false)}
              className="text-roman-stone/50 hover:text-roman-stone/80 transition-colors"
              title="Zrušit"
            >
              <X size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
