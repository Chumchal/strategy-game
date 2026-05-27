"use client";

import { useState, useMemo } from "react";
import { AGE_ORDER } from "@/core/types/game";
import { TechTreeHeader } from "./TechTreeHeader";
import { CategoryFilter } from "./CategoryFilter";
import { AgeColumn } from "./AgeColumn";
import { BuildingDetailPanel } from "./BuildingDetailPanel";
import { getBuildingsByAge, getBuildingNameMap, getAllNodes, getRequiredKeys } from "../utils/techTreeUtils";
import type { ActiveCategoryFilter, TechTreeNode } from "../types";

const NAME_MAP = getBuildingNameMap();
const ALL_NODES = getAllNodes();

export function TechTreeLayout() {
  const [activeFilter, setActiveFilter] = useState<ActiveCategoryFilter>("all");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const byAge = useMemo(() => getBuildingsByAge(activeFilter), [activeFilter]);

  const selectedNode = useMemo((): TechTreeNode | null => {
    if (!selectedKey) return null;
    return ALL_NODES.find((n) => n.key === selectedKey) ?? null;
  }, [selectedKey]);

  const highlightedKeys = useMemo((): Set<string> | null => {
    if (!selectedKey) return null;
    return getRequiredKeys(selectedKey);
  }, [selectedKey]);

  const handleFilterChange = (filter: ActiveCategoryFilter) => {
    setActiveFilter(filter);
    setSelectedKey(null);
  };

  const handleSelect = (key: string) => {
    setSelectedKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-roman-dark">
      <TechTreeHeader panelOpen={selectedNode !== null} />
      <CategoryFilter active={activeFilter} onChange={handleFilterChange} />

      <div className="flex-1 overflow-hidden relative">
        {/* Vertikálně scrollovatelný obsah s horizontálně zalomenými kartami */}
        <div
          className={`h-full overflow-y-auto overflow-x-hidden transition-all duration-200 ${
            selectedNode ? "pr-100" : ""
          }`}
        >
          <div className="px-5 py-5">
            {AGE_ORDER.map((age) => (
              <AgeColumn
                key={age}
                age={age}
                nodes={byAge[age]}
                selectedKey={selectedKey}
                onSelect={handleSelect}
                nameMap={NAME_MAP}
                highlightedKeys={highlightedKeys}
              />
            ))}
          </div>
        </div>

        {/* Detail panel vybrané budovy */}
        {selectedNode && (
          <BuildingDetailPanel
            node={selectedNode}
            nameMap={NAME_MAP}
            onClose={() => setSelectedKey(null)}
          />
        )}
      </div>
    </div>
  );
}
