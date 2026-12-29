"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Flag, DraftingCompass, Landmark, Swords } from "lucide-react";
import { useGame } from "@/core/contexts/GameContext";
import { nextAge } from "@/core/types/game";
import type { GameState, Population, Settlement } from "@/core/types/game";
import { countPeople, POPULATION_CLASSES, subtractPopulation } from "@/core/utils/population";
import { SettlementAgePanel } from "@/features/age/components/SettlementAgePanel";
import {
  checkSettlementAgeRequirements,
  isSettlementAdvanceAllowed,
} from "@/features/age/utils/settlementAgeUtils";
import {
  getSettlementEmployedWorkers,
  getSettlementFoodConsumption,
} from "@/features/buildings/utils/buildingUtils";
import {
  countArmy,
  getArmyFoodConsumption,
  getMobilizationShare,
  getMobilizedCount,
} from "@/features/military/utils/armyUtils";
import { getCuriaLevel } from "@/features/military/utils/legateUtils";
import { PopulationPanel } from "@/features/population/components/PopulationPanel";
import { ProductionPanel } from "@/features/production/components/ProductionPanel";
import { MinigamesChip } from "@/features/minigames";
import { getSettlementProduction } from "@/features/resources/utils/resourceRateUtils";
import { getSatisfactionColor } from "@/features/satisfaction/components/satisfactionColors";
import { SatisfactionPanel } from "@/features/satisfaction/components/SatisfactionPanel";
import { CuriaDialog } from "@/features/military";
import { TownHallDialog } from "@/features/townHall";
import type { TownHallTab } from "@/features/townHall";
import { hasTownHall } from "@/features/townHall/utils/cityBonusUtils";
import { getStewardPlan } from "@/features/townHall/utils/stewardPlanUtils";
import { getArchitectIdleReason } from "@/features/townHall/utils/townHallUtils";
import { POPULATION_LABELS } from "@/shared/constants/labels";
import { formatWholeNumber } from "@/shared/utils/format";
import { AgeIcon, PopIcon, ProdIcon, SatisfactionIcon, SettlementChip } from "./SettlementChip";

type PanelKey = "age" | "population" | "satisfaction" | "production";

// Šířka panelu w-72 s rezervou, aby u pravého okraje nepřetékal
const PANEL_SPACE = 304;

// Značka aktivní mobilizace plebejců za celkovým počtem obyvatel
function MobilizationBadge({ share }: { share: number }) {
  if (share <= 0) return null;
  const percent = Math.round(share * 100);
  return (
    <span
      className="ml-1.5 inline-flex items-center gap-0.5 rounded border border-orange-700/60 bg-orange-950/40 px-1 text-[10px] font-semibold text-orange-300"
      title={`Mobilizace ${percent} % plebejců, produkce všech surovin −${percent} %`}
    >
      <Flag size={10} />
      {percent} %
    </span>
  );
}

// Počty nezaměstnaných obyvatel podle třídy
function FreeWorkers({ free }: { free: Population }) {
  return POPULATION_CLASSES.map((cls, i) => (
    <Fragment key={cls}>
      {i > 0 && <span className="text-roman-stone/25 mx-1">·</span>}
      <span className="text-roman-stone/50">{POPULATION_LABELS[cls]}:</span>{" "}
      <span className={free[cls] > 0 ? "text-green-400" : "text-red-400"}>{free[cls]}</span>
    </Fragment>
  ));
}

// Spokojenost tříd, které v sídle žijí
function ClassSatisfaction({ settlement }: { settlement: Settlement }) {
  return POPULATION_CLASSES.filter((cls) => settlement.population[cls] > 0).map((cls, i) => (
    <Fragment key={cls}>
      {i > 0 && <span className="text-roman-stone/25 mx-1">·</span>}
      <span className="text-roman-stone/50">{POPULATION_LABELS[cls]}:</span>{" "}
      <span className={getSatisfactionColor(settlement.satisfaction[cls])}>
        {formatWholeNumber(settlement.satisfaction[cls])} %
      </span>
    </Fragment>
  ));
}

// Stav správce podsídla jedním slovem
function StewardState({ settlement, gameState }: { settlement: Settlement; gameState: GameState }) {
  if (settlement.steward?.paused) return "má volno";
  const { steward } = settlement;
  const isBusy = gameState.constructions.some((c) => c.id === steward?.constructionId);
  if (isBusy) return "staví";
  const plan = getStewardPlan(gameState, settlement);
  if (plan.type !== "wait") return "chystá stavbu";
  return plan.budgetSpent ? <span className="text-red-400">chybí suroviny</span> : "čeká";
}

// Stav architekta jedním slovem
function ArchitectState({ gameState }: { gameState: GameState }) {
  if ((gameState.architect?.secondsLeft ?? 0) > 0) return "na cestě";
  if (getArchitectIdleReason(gameState)) return <span className="text-red-400">nepracuje</span>;
  return gameState.architect?.rebuild ? "přestavuje" : "dohlíží";
}

// Stav legáta jedním slovem
function LegateState({ settlement }: { settlement: Settlement }) {
  const { legate } = settlement.military;
  if (!legate) return null;
  if (legate.secondsLeft > 0) return "na cestě";
  if (legate.injuredFor > 0) return <span className="text-red-400">zraněný</span>;
  if (!legate.ready) return <span className="text-red-400">nepůsobí</span>;
  return legate.leading ? "vede oddíl" : "velí";
}

export function SettlementPanel() {
  const { gameState, selectedSettlement } = useGame();
  // Otevřená záložka okna Radnice, null = okno je zavřené
  const [townHallTab, setTownHallTab] = useState<TownHallTab | null>(null);
  const [isCuriaOpen, setIsCuriaOpen] = useState(false);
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

  useEffect(() => {
    if (!openPanel) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (chipsRef.current?.contains(target) || portalRef.current?.contains(target)) return;
      setOpenPanel(null);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openPanel]);

  if (!gameState || !selectedSettlement) return null;

  const { population } = selectedSettlement;
  const hasCuria = getCuriaLevel([selectedSettlement]) > 0;
  const employedWorkers = getSettlementEmployedWorkers(selectedSettlement);

  // Podmínky postupu zobrazujeme, jen pokud mu nebrání hodnost hráče nebo věk rodiče
  const targetAge = nextAge(selectedSettlement.age);
  const ageDetails =
    targetAge &&
    isSettlementAdvanceAllowed(selectedSettlement, gameState.age, gameState.settlements)
      ? checkSettlementAgeRequirements(targetAge, selectedSettlement, gameState.resources).details
      : null;
  const metCount = ageDetails?.filter((d) => d.met).length ?? 0;

  function toggle(key: PanelKey, rect: DOMRect) {
    setOpenPanel((p) => {
      if (p === key) return null;
      setPanelStyle({
        top: rect.bottom + 8,
        left: Math.min(rect.left, window.innerWidth - PANEL_SPACE),
      });
      return key;
    });
  }

  return (
    <>
      {/* Chipy v řádku; co se nevejde, přejde na další */}
      <div ref={chipsRef} className="flex min-w-0 flex-wrap gap-2">
        {ageDetails !== null && (
          <SettlementChip
            icon={<AgeIcon />}
            label="Věk sídla"
            badge={
              <span
                className={
                  metCount === ageDetails.length ? "text-green-400" : "text-roman-stone/50"
                }
              >
                {metCount}/{ageDetails.length}
              </span>
            }
            isOpen={openPanel === "age"}
            onToggle={(rect) => toggle("age", rect)}
          />
        )}
        <SettlementChip
          icon={<PopIcon />}
          label="Populace"
          badge={
            <>
              <span className="text-roman-gold/70">{countPeople(population)}</span>
              <MobilizationBadge share={getMobilizationShare(selectedSettlement)} />
            </>
          }
          subline={<FreeWorkers free={subtractPopulation(population, employedWorkers)} />}
          isOpen={openPanel === "population"}
          onToggle={(rect) => toggle("population", rect)}
        />
        <SettlementChip
          icon={<SatisfactionIcon />}
          label="Spokojenost"
          subline={<ClassSatisfaction settlement={selectedSettlement} />}
          isOpen={openPanel === "satisfaction"}
          onToggle={(rect) => toggle("satisfaction", rect)}
        />
        <MinigamesChip />
        {(hasTownHall(selectedSettlement) || selectedSettlement.steward) && (
          <SettlementChip
            icon={<Landmark size={18} />}
            label={selectedSettlement.steward ? "Správce" : "Radnice"}
            subline={
              selectedSettlement.steward && (
                <StewardState settlement={selectedSettlement} gameState={gameState} />
              )
            }
            isOpen={townHallTab !== null && townHallTab !== "architect"}
            onToggle={() => setTownHallTab(selectedSettlement.steward ? "stewards" : "overview")}
          />
        )}
        {gameState.architect?.settlementId === selectedSettlement.id && (
          <SettlementChip
            icon={<DraftingCompass size={18} />}
            label="Architekt"
            subline={<ArchitectState gameState={gameState} />}
            isOpen={townHallTab === "architect"}
            onToggle={() => setTownHallTab("architect")}
          />
        )}
        {(selectedSettlement.military.legate || hasCuria) && (
          <SettlementChip
            icon={<Swords size={18} />}
            label={selectedSettlement.military.legate ? "Legát" : "Kůrie"}
            subline={
              selectedSettlement.military.legate && <LegateState settlement={selectedSettlement} />
            }
            isOpen={isCuriaOpen}
            onToggle={() => setIsCuriaOpen(true)}
          />
        )}
        <SettlementChip
          icon={<ProdIcon />}
          label="Produkce"
          isOpen={openPanel === "production"}
          onToggle={(rect) => toggle("production", rect)}
        />
      </div>

      {isCuriaOpen && (
        <CuriaDialog settlementId={selectedSettlement.id} onClose={() => setIsCuriaOpen(false)} />
      )}
      {townHallTab !== null && (
        <TownHallDialog
          settlementId={selectedSettlement.id}
          initialTab={townHallTab}
          onClose={() => setTownHallTab(null)}
        />
      )}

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
                population={population}
                settlementFoodRate={{
                  production: getSettlementProduction(selectedSettlement, "jidlo"),
                  consumption:
                    getSettlementFoodConsumption(population) +
                    getArmyFoodConsumption(selectedSettlement),
                }}
                employedWorkers={employedWorkers}
                departed={selectedSettlement.departed}
                soldiers={countArmy(selectedSettlement.military.army)}
                mobilization={{
                  share: getMobilizationShare(selectedSettlement),
                  count: getMobilizedCount(selectedSettlement),
                }}
              />
            )}
            {openPanel === "satisfaction" && (
              <SatisfactionPanel settlement={selectedSettlement} gameState={gameState} />
            )}
            {openPanel === "production" && <ProductionPanel settlement={selectedSettlement} />}
          </div>,
          document.body
        )}
    </>
  );
}
