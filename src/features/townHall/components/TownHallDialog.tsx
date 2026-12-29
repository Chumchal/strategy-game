"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { Modal } from "@/shared/ui/Modal";
import { Tabs } from "@/shared/ui/Tabs";
import type { TabItem } from "@/shared/ui/Tabs";
import { getStewardedSettlements, getStewardLimit } from "../utils/townHallUtils";
import { ArchitectSection } from "./ArchitectSection";
import { StewardsSection } from "./StewardsSection";
import { TownHallOverview } from "./TownHallOverview";

export type TownHallTab = "overview" | "architect" | "stewards";

interface TownHallDialogProps {
  // Sídlo, ze kterého se okno otevřelo
  settlementId: string;
  initialTab?: TownHallTab;
  onClose: () => void;
}

// Okno Radnice: přehled se zaměřením města, architekt a správci podsídel celé říše
export function TownHallDialog({
  settlementId,
  initialTab = "overview",
  onClose,
}: TownHallDialogProps) {
  const { gameState, selectSettlement } = useGame();
  const [tab, setTab] = useState<TownHallTab>(initialTab);
  // Podsídlo rozbalené v záložce správců
  const [openStewardId, setOpenStewardId] = useState<string | null>(settlementId);
  useEscapeKey(onClose);
  const settlement = gameState?.settlements.find((s) => s.id === settlementId);
  if (!gameState || !settlement) return null;

  const { settlements } = gameState;
  const tabs: TabItem<TownHallTab>[] = [
    { id: "overview", label: "Přehled" },
    { id: "architect", label: "Architekt" },
    {
      id: "stewards",
      label: `Správci ${getStewardedSettlements(settlements).length}/${getStewardLimit(settlements)}`,
    },
  ];
  const openSettlement = (id: string) => {
    selectSettlement(id);
    onClose();
  };

  return (
    <Modal
      title="Radnice"
      subtitle="Správa měst a podsídel"
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <Tabs label="Části radnice" tabs={tabs} active={tab} onChange={setTab}>
        {tab === "overview" && (
          <TownHallOverview
            settlement={settlement}
            gameState={gameState}
            onOpenSettlement={openSettlement}
            onShowArchitect={() => setTab("architect")}
            onShowSteward={(id) => {
              setOpenStewardId(id);
              setTab("stewards");
            }}
          />
        )}
        {tab === "architect" && (
          <ArchitectSection
            settlement={settlement}
            gameState={gameState}
            onOpenSettlement={openSettlement}
          />
        )}
        {tab === "stewards" && (
          <StewardsSection
            gameState={gameState}
            openId={openStewardId}
            onOpenChange={setOpenStewardId}
            onOpenSettlement={openSettlement}
          />
        )}
      </Tabs>
    </Modal>
  );
}
