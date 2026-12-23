"use client";

import { ADJACENCY_RULES } from "@/config/buildings/adjacency";
import { POPULATION_CLASSES } from "@/core/utils/population";
import { getBuildingName } from "@/features/buildings/utils/buildingUtils";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";
import { ProvidedNeeds } from "@/features/buildings/components/ProvidedNeeds";
import {
  CATEGORY_ACCENT,
  CATEGORY_LABELS,
  CATEGORY_TEXT,
  RESOURCE_BADGE,
  RESOURCE_LABELS,
} from "../constants";
import type { TechTreeNode } from "../types";
import { resolveRequiresLabel } from "../utils/techTreeUtils";
import { AvailabilityTable } from "./AvailabilityTable";
import { LevelsTable } from "./LevelsTable";

interface BuildingDetailPanelProps {
  node: TechTreeNode;
  onClose: () => void;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-roman-stone-dark mb-1.5 text-[10px] font-semibold tracking-widest uppercase">
      {children}
    </div>
  );
}

const WORKER_CLASSES = {
  otroci: { label: "Otroci", color: "text-stone-400" },
  plebejci: { label: "Plebejci", color: "text-blue-400" },
  patricijove: { label: "Patricijové", color: "text-roman-gold" },
};

function WorkerLine({ workers }: { workers: WorkerRequirement }) {
  const classes = POPULATION_CLASSES.filter((cls) => workers[cls] > 0);
  if (classes.length === 0) {
    return <span className="text-roman-stone/40 text-xs">Nevyžaduje pracovníky</span>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {classes.map((cls) => (
        <span key={cls} className={`text-xs font-medium ${WORKER_CLASSES[cls].color}`}>
          {workers[cls]}× {WORKER_CLASSES[cls].label}
        </span>
      ))}
    </div>
  );
}

function RequirementItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-roman-stone/70 flex items-center gap-1.5 text-xs">
      <span className="text-roman-gold/60">•</span>
      {children}
    </div>
  );
}

// Předpoklady a podmínky sídla vedle sebe; bez jakékoli podmínky se sekce nezobrazí
function RequirementsSection({ config }: { config: TechTreeNode["config"] }) {
  const requiresLabels = resolveRequiresLabel(config.requires);
  const settlementRequires = config.settlementRequires ?? [];
  if (requiresLabels.length === 0 && settlementRequires.length === 0) return null;

  return (
    <div className="flex gap-0">
      <div className="min-w-0 flex-1">
        <SectionTitle>Předpoklady</SectionTitle>
        {requiresLabels.length > 0 ? (
          <div className="flex flex-col gap-1">
            {requiresLabels.map((label, i) => (
              <RequirementItem key={i}>{label}</RequirementItem>
            ))}
          </div>
        ) : (
          <span className="text-roman-stone/30 text-xs">Žádné</span>
        )}
      </div>

      {settlementRequires.length > 0 && (
        <>
          <div className="bg-roman-stone-dark/40 mx-3 w-px self-stretch" />
          <div className="min-w-0 flex-1">
            <SectionTitle>Podmínky sídla</SectionTitle>
            <div className="flex flex-col gap-1">
              {settlementRequires.map(({ buildingKey, minCount = 1, minLevel = 1 }, i) => (
                <RequirementItem key={i}>
                  {minCount}x {getBuildingName(buildingKey)}
                  {minLevel > 1 && <span className="text-roman-stone/40">(úr. {minLevel}+)</span>}
                </RequirementItem>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Budovy, vedle kterých je dobré nebo špatné stavět
function NeighborsSection({ buildingKey }: { buildingKey: string }) {
  const rule = ADJACENCY_RULES[buildingKey];
  if (!rule) return null;

  return (
    <div>
      <SectionTitle>Sousedství v mřížce</SectionTitle>
      <p className="text-xs text-green-400/80">
        Prospívá: {rule.good.map(getBuildingName).join(", ")}
      </p>
      {rule.bad && (
        <p className="mt-0.5 text-xs text-red-400/80">
          Škodí: {rule.bad.map(getBuildingName).join(", ")}
        </p>
      )}
    </div>
  );
}

export function BuildingDetailPanel({ node, onClose }: BuildingDetailPanelProps) {
  const { config } = node;

  return (
    <div className="bg-roman-dark-lighter border-roman-stone-dark fixed top-0 right-0 z-50 flex h-full w-96 flex-col border-l-2 shadow-2xl">
      {/* Záhlaví panelu */}
      <div className="border-roman-stone-dark/40 flex shrink-0 items-start justify-between border-b px-4 pt-4 pb-3">
        <div className="flex min-w-0 items-start gap-2">
          <div
            className={`h-full min-h-10 w-1 shrink-0 rounded ${CATEGORY_ACCENT[config.category]}`}
          />
          <div className="min-w-0">
            <h2 className="text-roman-stone text-base leading-tight font-bold">{config.name}</h2>
            <span
              className={`text-[10px] tracking-wider uppercase ${CATEGORY_TEXT[config.category]}`}
            >
              {CATEGORY_LABELS[config.category]}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-roman-stone-dark hover:text-roman-stone mt-0.5 ml-2 shrink-0 transition-colors"
          aria-label="Zavřít detail"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Obsah – scrollovatelný */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-3">
        {/* Popis */}
        <p className="text-roman-stone/70 text-sm leading-relaxed">{config.description}</p>

        {/* Suroviny */}
        <div>
          <SectionTitle>Ovlivňuje suroviny</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {config.affects.map((resource) => (
              <span
                key={resource}
                className={`rounded-sm border px-2 py-1 text-xs ${RESOURCE_BADGE[resource]}`}
              >
                {RESOURCE_LABELS[resource]}
              </span>
            ))}
          </div>
          <ProvidedNeeds buildingKey={node.key} level={1} className="mt-1.5 text-xs" />
        </div>

        <NeighborsSection buildingKey={node.key} />

        {/* Pracovníci */}
        <div>
          <SectionTitle>Vyžaduje pracovníky</SectionTitle>
          <WorkerLine workers={config.workers} />
        </div>

        {/* Dostupnost po věcích */}
        <div>
          <SectionTitle>Dostupnost</SectionTitle>
          <AvailabilityTable config={config} />
          {config.minPlayerAge && (
            <p className="text-roman-stone/60 mt-1.5 text-xs">
              Min. věk hráče: <span className="text-roman-stone/80">{config.minPlayerAge}</span>
            </p>
          )}
        </div>

        <RequirementsSection config={config} />

        {/* Tabulka úrovní */}
        <div>
          <SectionTitle>Úrovně a ceny</SectionTitle>
          <LevelsTable config={config} />
        </div>
      </div>
    </div>
  );
}
