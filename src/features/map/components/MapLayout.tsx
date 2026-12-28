"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useGame } from "@/core/contexts/GameContext";
import type { HexCoord } from "@/core/types/game";
import { CityEventBanner } from "@/features/cityEvents";
import { MessageDialog } from "@/features/events/components/MessageDialog";
import { useOpenMessage } from "@/features/events/hooks/useOpenMessage";
import { getVicusSites } from "@/features/vici/utils/vicusUtils";
import { GameHeader } from "@/shared/layout/GameHeader";
import { getHexPoints, hexKey, isSameHex } from "../utils/hexUtils";
import { MAP_LAYERS } from "./layers";
import { MapSidePanel } from "./MapSidePanel";
import { WorldMap } from "./WorldMap";

/**
 * Stránka mapy: přepínače vrstev, mapa říše a panel s podrobnostmi výběru.
 * @returns {JSX.Element | null} - Obsah stránky, bez rozehrané hry nic.
 */
export function MapLayout() {
  const router = useRouter();
  const { gameState } = useGame();
  const [selected, setSelected] = useState<HexCoord | null>(null);
  const [hiddenLayers, setHiddenLayers] = useState<string[]>([]);
  const [openMessageId, setOpenMessageId] = useOpenMessage(gameState?.messages);

  // Pole, kde může vybrané sídlo založit vicus
  const vicusSites = useMemo(() => {
    if (!gameState?.map || !selected) return [];
    const { map, settlements, age } = gameState;
    const settlement = settlements.find(
      ({ id }) => map.positions[id] && isSameHex(map.positions[id], selected)
    );
    return settlement ? getVicusSites(map, settlements, age, settlement) : [];
  }, [gameState, selected]);

  if (!gameState?.map) return null;
  const { map } = gameState;

  const toggleLayer = (id: string) =>
    setHiddenLayers((prev) =>
      prev.includes(id) ? prev.filter((layerId) => layerId !== id) : [...prev, id]
    );

  return (
    <div className="bg-roman-dark flex h-screen flex-col overflow-hidden">
      <GameHeader playerName={gameState.playerName} age={gameState.age} />
      <CityEventBanner />

      {/* Návrat do hry a vrstvy */}
      <div className="border-roman-stone-dark/40 flex shrink-0 flex-wrap items-center gap-4 border-b px-4 py-2">
        <button
          onClick={() => router.push("/game")}
          className="border-roman-stone-dark/50 text-roman-stone/70 hover:border-roman-gold/60 hover:text-roman-gold flex items-center gap-2 border px-3 py-1 text-sm transition-colors"
        >
          <ArrowLeft size={16} />
          Zpět do hry
        </button>
        <h1 className="text-roman-gold text-lg font-semibold">Mapa říše</h1>
        <div className="ml-auto flex flex-wrap gap-3">
          {MAP_LAYERS.filter((layer) => layer.toggleable).map(({ id, label }) => (
            <label
              key={id}
              className="text-roman-stone/70 flex cursor-pointer items-center gap-1.5 text-xs"
            >
              <input
                type="checkbox"
                checked={!hiddenLayers.includes(id)}
                onChange={() => toggleLayer(id)}
                className="accent-roman-gold"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <WorldMap
            state={gameState}
            map={map}
            layers={MAP_LAYERS.filter((layer) => !hiddenLayers.includes(layer.id))}
            selected={selected}
            onSelect={setSelected}
            viewKey={gameState.createdAt}
            overlay={vicusSites.map((coord) => (
              <polygon
                key={hexKey(coord)}
                points={getHexPoints(coord)}
                fill="#3f8f3a"
                fillOpacity="0.3"
                stroke="#2f6d2b"
                strokeWidth="2"
              />
            ))}
          />
        </div>
        <MapSidePanel state={gameState} map={map} selected={selected} onSelect={setSelected} />
      </div>

      {openMessageId !== null && (
        <MessageDialog
          messageId={openMessageId}
          onSelect={setOpenMessageId}
          onClose={() => setOpenMessageId(null)}
        />
      )}
    </div>
  );
}
