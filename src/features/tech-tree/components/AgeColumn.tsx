import type { Age } from "@/core/types/game";
import type { TechTreeNode } from "../types";
import { AGE_SUBTITLES, AGE_HEADER_COLOR } from "../constants";
import { BuildingNode } from "./BuildingNode";

interface AgeColumnProps {
  age: Age;
  nodes: TechTreeNode[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  nameMap: Record<string, string>;
  highlightedKeys: Set<string> | null;
}

export function AgeColumn({ age, nodes, selectedKey, onSelect, nameMap, highlightedKeys }: AgeColumnProps) {
  return (
    <section className="mb-8">
      {/* Záhlaví věku */}
      <div className="flex items-baseline gap-3 px-1 pb-2 mb-3 border-b border-roman-stone-dark/40">
        <span className={`text-sm font-bold uppercase tracking-widest ${AGE_HEADER_COLOR[age]}`}>
          {age}
        </span>
        <span className="text-[11px] text-roman-stone-dark">{AGE_SUBTITLES[age]}</span>
        {nodes.length > 0 && (
          <span className="text-[10px] text-roman-stone-dark/50 ml-auto">
            {nodes.length} {nodes.length === 1 ? "budova" : nodes.length < 5 ? "budovy" : "budov"}
          </span>
        )}
      </div>

      {/* Karty budov – horizontální zalomení */}
      {nodes.length === 0 ? (
        <p className="text-xs text-roman-stone/25 px-1">Žádné budovy v tomto věku</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {nodes.map((node) => (
            <BuildingNode
              key={node.key}
              node={node}
              isSelected={selectedKey === node.key}
              onClick={() => onSelect(node.key)}
              nameMap={nameMap}
              highlightedKeys={highlightedKeys}
            />
          ))}
        </div>
      )}
    </section>
  );
}
