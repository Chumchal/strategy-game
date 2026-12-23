"use client";

import type { TechTreeNode } from "../types";
import { CATEGORY_ACCENT, CATEGORY_BORDER, RESOURCE_LABELS, RESOURCE_BADGE } from "../constants";
import { resolveRequiresLabel, getMaxBonusByResource } from "../utils/techTreeUtils";
import { BuildingImage } from "@/features/buildings/components/BuildingImage";
import type { ResourceAmounts } from "@/core/types/game";
import { getResourceEntries } from "@/core/utils/resources";
import { getBuildingName } from "@/features/buildings/utils/buildingUtils";
import type { WorkerRequirement } from "@/features/buildings/utils/buildingUtils";
import { formatPopulationShort } from "@/shared/utils/format";

// Barvy pozadí placeholderu pro případ, že obrázek neexistuje
const CATEGORY_PLACEHOLDER_BG: Record<string, string> = {
  food: "bg-green-950",
  production: "bg-stone-900",
  housing: "bg-blue-950",
  public: "bg-yellow-950",
};

interface BuildingNodeProps {
  node: TechTreeNode;
  isSelected: boolean;
  onClick: () => void;
  highlightedKeys: Set<string> | null;
}

function WorkerRow({ workers }: { workers: WorkerRequirement }) {
  const label = formatPopulationShort(workers);
  if (!label) return null;
  return (
    <div className="text-roman-stone/60 flex items-center gap-1 text-[10px]">
      <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

function CostBadges({ cost }: { cost: ResourceAmounts }) {
  const entries = getResourceEntries(cost).filter(([, amount]) => amount > 0);
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {entries.map(([key, amount]) => (
        <span
          key={key}
          className={`rounded-sm border px-1 py-0.5 text-[9px] ${RESOURCE_BADGE[key]}`}
        >
          {amount} {RESOURCE_LABELS[key]}
        </span>
      ))}
    </div>
  );
}

export function BuildingNode({ node, isSelected, onClick, highlightedKeys }: BuildingNodeProps) {
  const { config } = node;
  const level1Cost = config.levels[0]?.cost ?? {};
  const requiresLabels = resolveRequiresLabel(config.requires);
  const maxBonuses = getMaxBonusByResource(node);

  const isDimmed = highlightedKeys !== null && !highlightedKeys.has(node.key);

  return (
    <div
      onClick={onClick}
      className={`relative flex w-71.25 cursor-pointer rounded-sm border transition-all hover:brightness-110 ${
        isDimmed ? "opacity-30 grayscale" : ""
      } ${
        isSelected
          ? "border-roman-gold bg-roman-gold/10 shadow-[0_0_8px_rgba(201,168,76,0.2)]"
          : `${CATEGORY_BORDER[config.category]} bg-roman-dark-lighter/80 hover:bg-roman-dark-lighter`
      }`}
    >
      {/* Levý barevný pruh dle kategorie – přes celou výšku */}
      <div className={`w-1 shrink-0 rounded-l ${CATEGORY_ACCENT[config.category]}`} />

      {/* Pravá část: obrázek + informace + předpoklady */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Horní řádek: obrázek + informace */}
        <div className="flex">
          {/* Obrázek budovy 1:1 */}
          <div
            className={`relative h-24 w-24 shrink-0 self-start ${CATEGORY_PLACEHOLDER_BG[config.category]} overflow-hidden`}
          >
            <BuildingImage
              buildingKey={node.key}
              level={1}
              alt={config.name}
              fill
              className="object-cover"
            />
          </div>

          {/* Informace */}
          <div className="flex min-w-0 flex-1 flex-col gap-1 px-2.5 py-2">
            {/* Název budovy */}
            <span className="text-roman-stone truncate text-sm leading-tight font-semibold">
              {config.name}
            </span>

            {/* Suroviny, které budova ovlivňuje */}
            <div className="flex flex-wrap gap-1">
              {config.affects.map((resource) => (
                <span
                  key={resource}
                  className={`rounded-sm border px-1 py-0.5 text-[9px] ${RESOURCE_BADGE[resource]}`}
                >
                  {RESOURCE_LABELS[resource]}
                  {maxBonuses[resource] !== undefined && (
                    <span className="ml-0.5 opacity-70">+{maxBonuses[resource]}</span>
                  )}
                </span>
              ))}
            </div>

            {/* Pracovníci */}
            <WorkerRow workers={config.workers} />

            {/* Cena úrovně 1 */}
            <CostBadges cost={level1Cost} />
          </div>
        </div>

        {/* Předpoklady – spodní pás přes celou šířku */}
        {requiresLabels.length > 0 && (
          <div className="border-roman-stone-dark/20 flex flex-wrap gap-1 border-t px-2.5 py-1.5">
            {requiresLabels.map((req, i) => (
              <span
                key={i}
                className="border-roman-stone-dark/50 text-roman-stone/70 rounded-sm border px-1 py-0.5 text-[9px]"
              >
                {req}
              </span>
            ))}
          </div>
        )}

        {/* Podmínky sídla – spodní pás přes celou šířku */}
        {config.settlementRequires && config.settlementRequires.length > 0 && (
          <div className="border-roman-stone-dark/20 flex flex-wrap gap-1 border-t px-2.5 py-1.5">
            {config.settlementRequires.map((req, i) => (
              <span
                key={i}
                className="border-roman-stone-dark/50 text-roman-stone/70 rounded-sm border px-1 py-0.5 text-[9px]"
              >
                {req.minCount ?? 1}x {getBuildingName(req.buildingKey)}
                {req.minLevel && req.minLevel > 1 && ` (úr. ${req.minLevel}+)`}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
