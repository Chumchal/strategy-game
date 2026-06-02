"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useGame } from "@/core/contexts/GameContext";
import { PopulationPanel } from "@/features/population/components/PopulationPanel";
import { ProductionPanel } from "@/features/production/components/ProductionPanel";
import { SettlementAgePanel } from "@/features/age/components/SettlementAgePanel";
import {
  getEffectiveMultipliers,
  getSettlementFoodConsumption,
  getSettlementEmployedWorkers,
} from "@/features/buildings/utils/buildingUtils";
import { checkSettlementAgeRequirements } from "@/features/age";
import { nextAge, AGE_ORDER, PLAYER_AGE_TO_AGE } from "@/core/types/game";
import resourceProduction from "@/config/resourceProduction.json";

type PanelKey = "age" | "population" | "production";

const AgeIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1ZM2 8a6 6 0 1 1 12 0A6 6 0 0 1 2 8Z" />
    <path d="M8 4a.75.75 0 0 1 .75.75v3l1.75 1.75a.75.75 0 1 1-1.06 1.06l-2-2A.75.75 0 0 1 7.25 8V4.75A.75.75 0 0 1 8 4Z" />
  </svg>
);

const PopIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 13.5a4.5 4.5 0 0 1 9 0 .75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75Z" />
  </svg>
);

const ProdIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" className="h-5 w-5 shrink-0">
    <path d="M3 3.5A1.5 1.5 0 0 1 4.5 2h7A1.5 1.5 0 0 1 13 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 12.5v-9ZM4.5 3.5v9h7v-9h-7ZM6 6.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 6.25ZM6 8.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 8.75Z" />
  </svg>
);

function Chip({
  icon,
  label,
  badge,
  subline,
  isOpen,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  subline?: React.ReactNode;
  isOpen: boolean;
  onToggle: (rect: DOMRect) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      onClick={() => ref.current && onToggle(ref.current.getBoundingClientRect())}
      title={label}
      className={`flex min-h-8 items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
        isOpen
          ? "bg-roman-dark-lighter border-roman-gold/40"
          : "bg-roman-dark-lighter border-roman-stone-dark/40 hover:border-roman-gold/25"
      }`}
    >
      <span className="text-roman-stone/60 flex items-center justify-center">{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="text-roman-stone/80 text-xs">{label}</span>
          {badge && <span className="text-xs">{badge}</span>}
        </span>
        {subline && (
          <span className="text-roman-stone/40 text-xs whitespace-nowrap">{subline}</span>
        )}
      </span>
    </button>
  );
}

export function SettlementPanel() {
  const { gameState, selectedSettlement } = useGame();
  const [openPanel, setOpenPanel] = useState<PanelKey | null>(null);
  const [panelStyle, setPanelStyle] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [prevSettlementId, setPrevSettlementId] = useState(selectedSettlement?.id);
  const chipsRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  // Reset otevřeného panelu při přepnutí sídla (derivace stavu během render)
  if (prevSettlementId !== selectedSettlement?.id) {
    setPrevSettlementId(selectedSettlement?.id);
    setOpenPanel(null);
  }

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (
      chipsRef.current?.contains(e.target as Node) ||
      portalRef.current?.contains(e.target as Node)
    )
      return;
    setOpenPanel(null);
  }, []);

  useEffect(() => {
    if (!openPanel) return;
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openPanel, handleOutsideClick]);

  if (!gameState || !selectedSettlement) return null;

  const effectiveMultipliers = getEffectiveMultipliers(selectedSettlement);
  const jidloCfg = resourceProduction["jidlo"];
  const foodProduction = jidloCfg.baseRate! * (effectiveMultipliers["jidlo"] ?? 1);
  const foodConsumption = getSettlementFoodConsumption(selectedSettlement.population);
  const employedWorkers = getSettlementEmployedWorkers(selectedSettlement);

  const settlementNextAge = nextAge(selectedSettlement.age);
  let parentAheadOfSettlement = false;
  if (settlementNextAge) {
    if (selectedSettlement.parentId === null) {
      parentAheadOfSettlement =
        AGE_ORDER.indexOf(PLAYER_AGE_TO_AGE[gameState.age]) >
        AGE_ORDER.indexOf(selectedSettlement.age);
    } else {
      const parent = gameState.settlements.find((s) => s.id === selectedSettlement.parentId);
      parentAheadOfSettlement =
        !!parent && AGE_ORDER.indexOf(parent.age) >= AGE_ORDER.indexOf(selectedSettlement.age) + 2;
    }
  }
  const ageDetails =
    settlementNextAge && parentAheadOfSettlement
      ? checkSettlementAgeRequirements(settlementNextAge, selectedSettlement, gameState.resources)
          .details
      : null;
  const ageMet = ageDetails ? ageDetails.filter((d) => d.met).length : 0;
  const ageTotal = ageDetails ? ageDetails.length : 0;

  const totalPop =
    selectedSettlement.population.otroci +
    selectedSettlement.population.plebejci +
    selectedSettlement.population.patricijove;

  function toggle(key: PanelKey, rect: DOMRect) {
    setOpenPanel((p) => {
      if (p === key) return null;
      setPanelStyle({ top: rect.bottom + 8, left: rect.left });
      return key;
    });
  }

  return (
    <>
      {/* Chipy v řádku */}
      <div ref={chipsRef} className="grid auto-cols-fr grid-flow-col gap-2">
        {ageDetails !== null && (
          <Chip
            icon={<AgeIcon />}
            label="Věk sídla"
            badge={
              <span className={ageMet === ageTotal ? "text-green-400" : "text-roman-stone/50"}>
                {ageMet}/{ageTotal}
              </span>
            }
            isOpen={openPanel === "age"}
            onToggle={(rect) => toggle("age", rect)}
          />
        )}
        <Chip
          icon={<PopIcon />}
          label="Populace"
          badge={<span className="text-roman-gold/70">{totalPop}</span>}
          subline={(() => {
            const freeO = selectedSettlement.population.otroci - employedWorkers.otroci;
            const freeP = selectedSettlement.population.plebejci - employedWorkers.plebejci;
            const freePa = selectedSettlement.population.patricijove - employedWorkers.patricijove;
            return (
              <>
                <span className="text-roman-stone/50">Otroci:</span>{" "}
                <span className={freeO > 0 ? "text-green-400" : "text-red-400"}>{freeO}</span>
                <span className="text-roman-stone/25 mx-1">·</span>
                <span className="text-roman-stone/50">Plebejci:</span>{" "}
                <span className={freeP > 0 ? "text-green-400" : "text-red-400"}>{freeP}</span>
                <span className="text-roman-stone/25 mx-1">·</span>
                <span className="text-roman-stone/50">Patricijové:</span>{" "}
                <span className={freePa > 0 ? "text-green-400" : "text-red-400"}>{freePa}</span>
              </>
            );
          })()}
          isOpen={openPanel === "population"}
          onToggle={(rect) => toggle("population", rect)}
        />
        <Chip
          icon={<ProdIcon />}
          label="Produkce"
          isOpen={openPanel === "production"}
          onToggle={(rect) => toggle("production", rect)}
        />
      </div>

      {/* Rozbalený obsah jako portál */}
      {openPanel !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={portalRef}
            className="bg-roman-dark-lighter border-roman-gold/15 fixed z-50 w-72 rounded-lg border p-3 shadow-2xl shadow-black/60"
            style={{ top: panelStyle.top, left: panelStyle.left }}
          >
            {openPanel === "age" && <SettlementAgePanel />}
            {openPanel === "population" && (
              <PopulationPanel
                population={selectedSettlement.population}
                settlementFoodRate={{ production: foodProduction, consumption: foodConsumption }}
                employedWorkers={employedWorkers}
              />
            )}
            {openPanel === "production" && (
              <ProductionPanel productionMultipliers={effectiveMultipliers} />
            )}
          </div>,
          document.body
        )}
    </>
  );
}
