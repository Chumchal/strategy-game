"use client";

import type { TechTreeNode } from "../types";
import {
  CATEGORY_LABELS,
  CATEGORY_TEXT,
  CATEGORY_ACCENT,
  RESOURCE_LABELS,
  RESOURCE_BADGE,
} from "../constants";
import {
  resolveRequiresLabel,
  formatLevelBonusWithLabels,
  formatCost,
} from "../utils/techTreeUtils";
import { AGE_ORDER } from "@/core/types/game";
import type { Age, ResourceKey, PlayerAge } from "@/core/types/game";

interface BuildingDetailPanelProps {
  node: TechTreeNode;
  nameMap: Record<string, string>;
  onClose: () => void;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] uppercase tracking-widest text-roman-stone-dark font-semibold mb-1.5">
      {children}
    </div>
  );
}

function WorkerLine({ workers }: { workers: { otroci: number; plebejci: number; patricijove: number } }) {
  const parts: { label: string; count: number; color: string }[] = [
    { label: "Otroci", count: workers.otroci, color: "text-stone-400" },
    { label: "Plebejci", count: workers.plebejci, color: "text-blue-400" },
    { label: "Patricijové", count: workers.patricijove, color: "text-roman-gold" },
  ];
  const active = parts.filter((p) => p.count > 0);
  if (active.length === 0) return <span className="text-roman-stone/40 text-xs">Nevyžaduje pracovníky</span>;
  return (
    <div className="flex flex-wrap gap-2">
      {active.map(({ label, count, color }) => (
        <span key={label} className={`text-xs font-medium ${color}`}>
          {count}× {label}
        </span>
      ))}
    </div>
  );
}

function AvailabilityTable({ config }: { config: TechTreeNode["config"] }) {
  const ages = AGE_ORDER.filter((age) => {
    const ageIdx = AGE_ORDER.indexOf(age);
    const minIdx = AGE_ORDER.indexOf(config.minAge);
    return ageIdx >= minIdx;
  });

  return (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr className="border-b border-roman-stone-dark/30">
          <th className="text-left py-1 text-roman-stone-dark font-normal">Věk</th>
          <th className="text-center py-1 text-roman-stone-dark font-normal">Max. počet</th>
          <th className="text-center py-1 text-roman-stone-dark font-normal">Max. úroveň</th>
        </tr>
      </thead>
      <tbody>
        {ages.map((age) => {
          const maxCount = getMaxForAge(config.maxPerSettlementByAge, age);
          const maxLevel = getMaxForAge(config.maxLevelByAge, age);
          if (maxCount === null && maxLevel === null) return null;
          return (
            <tr key={age} className="border-b border-roman-stone-dark/20">
              <td className="py-1 text-roman-stone/80">{age}</td>
              <td className="py-1 text-center text-roman-stone/70">{maxCount ?? "—"}</td>
              <td className="py-1 text-center text-roman-stone/70">{maxLevel ?? "—"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// Vrátí hodnotu pro daný věk nebo nejbližší nižší
function getMaxForAge(map: Partial<Record<Age, number>>, age: Age): number | null {
  const ageIdx = AGE_ORDER.indexOf(age);
  let best: number | null = null;
  let bestIdx = -1;
  for (const [a, v] of Object.entries(map) as [Age, number][]) {
    const idx = AGE_ORDER.indexOf(a);
    if (idx <= ageIdx && idx > bestIdx) {
      bestIdx = idx;
      best = v;
    }
  }
  return best;
}

function LevelsTable({ node }: { node: TechTreeNode }) {
  const { config } = node;
  const hasPopBonus = config.levels.some((l) => l.populationBonus);
  const hasPlayerAge = config.levels.some((l) => (l as { minPlayerAge?: PlayerAge }).minPlayerAge);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-roman-stone-dark/30">
            <th className="text-left py-1 text-roman-stone-dark font-normal w-8">Úr.</th>
            <th className="text-left py-1 text-roman-stone-dark font-normal">Bonus produkce</th>
            <th className="text-left py-1 text-roman-stone-dark font-normal">Cena stavby</th>
            {hasPopBonus && (
              <th className="text-left py-1 text-roman-stone-dark font-normal">Populace</th>
            )}
            {hasPlayerAge && (
              <th className="text-left py-1 text-roman-stone-dark font-normal">Min. věk hráče</th>
            )}
          </tr>
        </thead>
        <tbody>
          {config.levels.map((level) => (
            <tr key={level.level} className="border-b border-roman-stone-dark/20 align-top">
              <td className="py-1.5 text-roman-gold font-semibold">{level.level}</td>
              <td className="py-1.5 text-roman-stone/80 pr-2">
                {formatLevelBonusWithLabels(level.multiplierBonus, config.affects, RESOURCE_LABELS)}
              </td>
              <td className="py-1.5 text-roman-stone/60 pr-2">
                {formatCost(level.cost, RESOURCE_LABELS)}
              </td>
              {hasPopBonus && (
                <td className="py-1.5 text-roman-stone/60">
                  {level.populationBonus
                    ? formatPopBonus(level.populationBonus)
                    : "—"}
                </td>
              )}
              {hasPlayerAge && (
                <td className="py-1.5 text-roman-stone/60">
                  {(level as { minPlayerAge?: PlayerAge }).minPlayerAge ?? "—"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatPopBonus(bonus: { otroci: number; plebejci: number; patricijove: number }): string {
  const parts: string[] = [];
  if (bonus.otroci > 0) parts.push(`+${bonus.otroci} otr.`);
  if (bonus.plebejci > 0) parts.push(`+${bonus.plebejci} pleb.`);
  if (bonus.patricijove > 0) parts.push(`+${bonus.patricijove} pat.`);
  return parts.join(", ") || "—";
}

export function BuildingDetailPanel({ node, nameMap, onClose }: BuildingDetailPanelProps) {
  const { config } = node;
  const requiresLabels = resolveRequiresLabel(config.requires, nameMap);

  return (
    <div className="fixed right-0 top-0 h-full w-96 z-50 flex flex-col bg-roman-dark-lighter border-l-2 border-roman-stone-dark shadow-2xl">
      {/* Záhlaví panelu */}
      <div className="flex items-start justify-between px-4 pt-4 pb-3 border-b border-roman-stone-dark/40 shrink-0">
        <div className="flex items-start gap-2 min-w-0">
          <div className={`w-1 h-full min-h-10 rounded shrink-0 ${CATEGORY_ACCENT[config.category]}`} />
          <div className="min-w-0">
            <h2 className="text-base font-bold text-roman-stone leading-tight">{config.name}</h2>
            <span className={`text-[10px] uppercase tracking-wider ${CATEGORY_TEXT[config.category]}`}>
              {CATEGORY_LABELS[config.category]}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-roman-stone-dark hover:text-roman-stone transition-colors shrink-0 ml-2 mt-0.5"
          aria-label="Zavřít detail"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Obsah – scrollovatelný */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
        {/* Popis */}
        <p className="text-sm text-roman-stone/70 leading-relaxed">{config.description}</p>

        {/* Suroviny */}
        <div>
          <SectionTitle>Ovlivňuje suroviny</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {config.affects.map((resource) => (
              <span
                key={resource}
                className={`text-xs px-2 py-1 border rounded-sm ${RESOURCE_BADGE[resource as ResourceKey]}`}
              >
                {RESOURCE_LABELS[resource as ResourceKey]}
              </span>
            ))}
          </div>
        </div>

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
            <p className="text-xs text-roman-stone/60 mt-1.5">
              Min. věk hráče: <span className="text-roman-stone/80">{config.minPlayerAge}</span>
            </p>
          )}
        </div>

        {/* Předpoklady + Podmínky sídla – dvousloupcový layout */}
        {(requiresLabels.length > 0 || (config.settlementRequires && config.settlementRequires.length > 0)) && (
          <div className="flex gap-0">
            {/* Levý sloupec: Předpoklady */}
            <div className="flex-1 min-w-0">
              <SectionTitle>Předpoklady</SectionTitle>
              {requiresLabels.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {requiresLabels.map((req, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-roman-stone/70">
                      <span className="text-roman-gold/60">•</span>
                      {req}
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-roman-stone/30">Žádné</span>
              )}
            </div>

            {/* Vertikální oddělovač – jen pokud existují podmínky sídla */}
            {config.settlementRequires && config.settlementRequires.length > 0 && (
              <div className="w-px bg-roman-stone-dark/40 mx-3 self-stretch" />
            )}

            {/* Pravý sloupec: Podmínky sídla */}
            {config.settlementRequires && config.settlementRequires.length > 0 && (
              <div className="flex-1 min-w-0">
                <SectionTitle>Podmínky sídla</SectionTitle>
                <div className="flex flex-col gap-1">
                  {config.settlementRequires.map((req, i) => (
                    <div key={i} className="text-xs text-roman-stone/70 flex items-center gap-1.5">
                      <span className="text-roman-gold/60">•</span>
                      {req.minCount ?? 1}x {nameMap[req.buildingKey] ?? req.buildingKey}
                      {req.minLevel && req.minLevel > 1 && (
                        <span className="text-roman-stone/40">(úr. {req.minLevel}+)</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabulka úrovní */}
        <div>
          <SectionTitle>Úrovně a ceny</SectionTitle>
          <LevelsTable node={node} />
        </div>
      </div>
    </div>
  );
}
