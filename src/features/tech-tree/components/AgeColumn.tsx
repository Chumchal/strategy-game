import type { Age } from "@/core/types/game";
import type { TechTreeNode } from "../types";
import { AGE_SUBTITLES, AGE_HEADER_COLOR } from "../constants";
import { BuildingNode } from "./BuildingNode";

interface AgeColumnProps {
  age: Age;
  nodes: TechTreeNode[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  highlightedKeys: Set<string> | null;
}

export function AgeColumn({ age, nodes, selectedKey, onSelect, highlightedKeys }: AgeColumnProps) {
  return (
    <section className="mb-8">
      {/* Záhlaví věku */}
      <div className="border-roman-stone-dark/40 mb-3 flex items-baseline gap-3 border-b px-1 pb-2">
        <span className={`text-sm font-bold tracking-widest uppercase ${AGE_HEADER_COLOR[age]}`}>
          {age}
        </span>
        <span className="text-roman-stone-dark text-[11px]">{AGE_SUBTITLES[age]}</span>
        {nodes.length > 0 && (
          <span className="text-roman-stone-dark/50 ml-auto text-[10px]">
            {nodes.length} {nodes.length === 1 ? "budova" : nodes.length < 5 ? "budovy" : "budov"}
          </span>
        )}
      </div>

      {/* Karty budov – horizontální zalomení */}
      {nodes.length === 0 ? (
        <p className="text-roman-stone/25 px-1 text-xs">Žádné budovy v tomto věku</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {nodes.map((node) => (
            <BuildingNode
              key={node.key}
              node={node}
              isSelected={selectedKey === node.key}
              onClick={() => onSelect(node.key)}
              highlightedKeys={highlightedKeys}
            />
          ))}
        </div>
      )}
    </section>
  );
}
