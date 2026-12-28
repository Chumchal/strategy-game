"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { THREATS } from "@/config/military";
import { TERRAINS } from "@/config/map";
import { useGame } from "@/core/contexts/GameContext";
import { useSettings } from "@/core/contexts/SettingsContext";
import { lowerAge } from "@/core/types/game";
import type { BanditCamp, GameState, HexCoord, MapState, Settlement } from "@/core/types/game";
import { checkSettlementFoundingRequirements } from "@/features/age/utils/settlementAgeUtils";
import { ExploreSection } from "@/features/exploration/components/ExploreSection";
import { BanditCampsSection, CampActions } from "@/features/military/components/BanditCampsSection";
import { getDefenseStrength } from "@/features/military/utils/armyUtils";
import {
  findCampAt,
  getCampName,
  getReachableCamps,
} from "@/features/military/utils/banditCampUtils";
import { isThreatened } from "@/features/military/utils/threatUtils";
import { formatCountdown } from "@/features/military/utils/formatUtils";
import { FoundSettlementModal } from "@/features/settlements/components/FoundSettlementModal";
import { ViciSection } from "@/features/vici/components/ViciSection";
import { VicusInfo } from "@/features/vici/components/VicusInfo";
import { VicusOffers } from "@/features/vici/components/VicusOffers";
import { findVicusAt } from "@/features/vici/utils/vicusUtils";
import { formatWholeNumber } from "@/shared/utils/format";
import { isSameHex } from "../utils/hexUtils";
import { getMoveBlocker, getPlacementBlocker } from "../utils/placementUtils";
import { getTerrainConfig } from "../utils/terrainUtils";
import { getNeighbor, getTerritoryRadius, isInTerritory } from "../utils/territoryUtils";
import { MoveSettlementModal } from "./MoveSettlementModal";
import { RoadsSection } from "./RoadsSection";

const ACTION_CLASS =
  "border-roman-gold/40 text-roman-gold hover:bg-roman-gold/10 border px-3 py-1.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40";

interface PanelProps {
  state: GameState;
  map: MapState;
  onSelect: (coord: HexCoord | null) => void;
}

function PanelTitle({ title, note }: { title: string; note: string }) {
  return (
    <div>
      <h2 className="text-roman-gold text-lg font-semibold">{title}</h2>
      <p className="text-roman-stone/60 text-xs">{note}</p>
    </div>
  );
}

// Ohlášený útok na sídlo s porovnáním sil
function ThreatInfo({ settlement, state }: { settlement: Settlement; state: GameState }) {
  const { threat } = settlement.military;
  if (!threat) return null;
  const { label, arrivalLabel } = THREATS[threat.kind];
  const defense = getDefenseStrength(settlement, state.settlements, threat.kind);
  return (
    <div className="border border-red-900/60 bg-red-950/60 p-2 text-sm">
      <p className="font-semibold text-red-300">
        {label} {arrivalLabel} {formatCountdown(threat.secondsLeft)}
      </p>
      <p className="text-xs text-red-200/80">
        Síla ~{threat.strength}, obrana {formatWholeNumber(defense)}
      </p>
    </div>
  );
}

function SettlementInfo({
  state,
  map,
  settlement,
  onSelect,
}: PanelProps & { settlement: Settlement }) {
  const router = useRouter();
  const { selectSettlement } = useGame();
  const { settings } = useSettings();
  const [moving, setMoving] = useState(false);
  const moveBlocker = getMoveBlocker(settlement, state.settlements);

  return (
    <>
      <PanelTitle
        title={settlement.name}
        note={`${settlement.age}, bezpečnost ${formatWholeNumber(settlement.military.security)} %, obrana ${formatWholeNumber(getDefenseStrength(settlement, state.settlements))}`}
      />
      <ThreatInfo settlement={settlement} state={state} />
      <button
        className={ACTION_CLASS}
        onClick={() => {
          selectSettlement(settlement.id);
          router.push("/game");
        }}
      >
        Přejít do sídla
      </button>
      {settings.settlementMovingEnabled && (
        <button
          className={ACTION_CLASS}
          disabled={moveBlocker !== null}
          title={moveBlocker ?? undefined}
          onClick={() => setMoving(true)}
        >
          Přesunout sídlo
        </button>
      )}
      {settings.settlementMovingEnabled && moveBlocker && (
        <p className="text-roman-stone/50 text-xs">{moveBlocker}</p>
      )}

      <ViciSection settlement={settlement} onSelect={onSelect} />

      {isThreatened(settlement) && (
        <>
          <h3 className="text-roman-stone text-sm font-semibold">Tábory banditů v dosahu</h3>
          <BanditCampsSection settlement={settlement} gameState={state} />
        </>
      )}

      <h3 className="text-roman-stone text-sm font-semibold">Cesty do ostatních sídel</h3>
      <RoadsSection state={state} map={map} settlement={settlement} />

      {moving && (
        <MoveSettlementModal
          settlement={settlement}
          onClose={() => setMoving(false)}
          onMoved={(position) => {
            setMoving(false);
            onSelect(position);
          }}
        />
      )}
    </>
  );
}

// Odhalený tábor banditů: odhad síly a útok nebo průzkum ze sídel, která na něj dosáhnou
function CampInfo({ state, map, camp }: PanelProps & { camp: BanditCamp }) {
  const attackers = state.settlements.filter((s) =>
    getReachableCamps(s, map, state.banditCamps).some((c) => c.id === camp.id)
  );
  const raiding = state.settlements.filter((s) => s.military.threat?.campId === camp.id);
  return (
    <>
      <PanelTitle
        title={getCampName(camp)}
        note={
          camp.leader
            ? "Obávaný vůdce s velkou tlupou. Jeho dopadení přinese slávu i bohatou kořist."
            : "Tábor sílí, dokud ho nezničíš, a hromadí, co v okolí uloupí."
        }
      />
      {raiding.map((s) => (
        <p key={s.id} className="border border-red-900/60 bg-red-950/60 p-2 text-xs text-red-300">
          Tlupa z tábora právě táhne na sídlo {s.name}.
        </p>
      ))}
      <h3 className="text-roman-stone text-sm font-semibold">Vyslat oddíl</h3>
      {attackers.length === 0 && (
        <p className="text-roman-stone/70 text-sm">Žádné tvé sídlo na tábor nedosáhne.</p>
      )}
      {attackers.map((s) => (
        <CampActions key={s.id} settlement={s} map={map} camp={camp} showSettlement />
      ))}
    </>
  );
}

// Volné pole uvnitř hranic a sídla, která tu mohou založit podsídlo nebo vicus
function FreeHexInfo({ state, map, coord }: PanelProps & { coord: HexCoord }) {
  const { canFound } = useGame();
  const [parent, setParent] = useState<Settlement | null>(null);
  const terrain = getTerrainConfig(map.seed, coord);
  const blocker = getPlacementBlocker(
    map,
    state.settlements,
    getTerritoryRadius(state.age),
    coord,
    undefined,
    state.banditCamps
  );
  const parents = state.settlements.filter((s) => {
    const childAge = lowerAge(s.age);
    return (
      childAge !== null &&
      canFound(s.id) &&
      checkSettlementFoundingRequirements(childAge, s, state.resources, state.settlements).met
    );
  });

  return (
    <>
      <PanelTitle title={terrain.label} note={`Cestování bez cesty ×${terrain.travelCost}`} />
      <ExploreSection state={state} map={map} coord={coord} />
      <h3 className="text-roman-stone text-sm font-semibold">Nové sídlo</h3>
      {blocker && <p className="text-roman-stone/70 text-sm">{blocker}</p>}
      {!blocker && parents.length === 0 && (
        <p className="text-roman-stone/70 text-sm">
          Místo je vhodné pro sídlo, ale žádné tvé sídlo teď nesplňuje podmínky založení. Najdeš je
          ve hře v panelu Sídla.
        </p>
      )}
      {!blocker &&
        parents.map((s) => (
          <button key={s.id} className={ACTION_CLASS} onClick={() => setParent(s)}>
            Založit zde: {lowerAge(s.age)} pod sídlem {s.name}
          </button>
        ))}
      <VicusOffers state={state} map={map} coord={coord} />
      {parent && (
        <FoundSettlementModal
          parent={parent}
          initialPosition={coord}
          onClose={() => setParent(null)}
        />
      )}
    </>
  );
}

// Přehled říše, když není nic vybráno: útoky, sídla a legenda terénu
function Overview({ state, map, onSelect }: PanelProps) {
  const threatened = state.settlements.filter((s) => s.military.threat);
  return (
    <>
      <PanelTitle
        title="Přehled říše"
        note={`Sídel: ${state.settlements.length}. Území roste s tvou hodností.`}
      />
      {threatened.map((s) => (
        <div key={s.id}>
          <p className="text-roman-stone text-sm">{s.name}</p>
          <ThreatInfo settlement={s} state={state} />
        </div>
      ))}
      <ul className="flex flex-col">
        {state.settlements.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => onSelect(map.positions[s.id])}
              className="text-roman-stone/80 hover:text-roman-gold flex w-full justify-between py-1 text-left text-sm"
            >
              <span>{s.name}</span>
              <span className="text-roman-stone/50 text-xs">{s.age}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3 className="text-roman-stone text-sm font-semibold">Terén a rychlost cestování</h3>
      <ul className="flex flex-col gap-1 text-xs">
        {Object.values(TERRAINS).map(({ label, color, travelCost, buildable }) => (
          <li key={label} className="text-roman-stone/70 flex items-center gap-2">
            <span className="h-3 w-3 shrink-0" style={{ backgroundColor: color }} />
            {label} ×{travelCost}
            {!buildable && <span className="text-roman-stone/50">bez sídel</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Boční panel mapy; obsah závisí na tom, zda je vybrané sídlo, vicus, volné pole, cizí území, nebo nic.
 * @param {PanelProps} props - Stav hry a změna výběru.
 * @returns {JSX.Element} - Podrobnosti výběru s dostupnými akcemi.
 */
export function MapSidePanel({ selected, ...props }: PanelProps & { selected: HexCoord | null }) {
  const { state, map, onSelect } = props;
  const settlement =
    selected &&
    state.settlements.find((s) => map.positions[s.id] && isSameHex(map.positions[s.id], selected));

  const found = selected && findVicusAt(state.settlements, selected);
  const camp = selected ? findCampAt(state.banditCamps, selected) : undefined;

  let content;
  if (!selected) content = <Overview {...props} />;
  else if (settlement) {
    content = <SettlementInfo key={settlement.id} {...props} settlement={settlement} />;
  } else if (camp && !camp.hidden) {
    content = <CampInfo key={camp.id} {...props} camp={camp} />;
  } else if (found) {
    content = <VicusInfo key={found.vicus.id} {...props} {...found} />;
  } else if (isInTerritory(selected, getTerritoryRadius(state.age))) {
    content = <FreeHexInfo {...props} coord={selected} />;
  } else {
    const { name, kind, description } = getNeighbor(selected);
    content = (
      <>
        <PanelTitle
          title={name}
          note={kind === "barbarian" ? "Území barbarů" : "Sousední provincie"}
        />
        <p className="text-roman-stone/70 text-sm">{description}</p>
      </>
    );
  }

  return (
    <aside className="bg-roman-dark-lighter border-roman-stone-dark/40 flex w-80 shrink-0 flex-col gap-3 overflow-y-auto border-l p-4">
      {selected && (
        <button
          onClick={() => onSelect(null)}
          className="text-roman-stone/60 hover:text-roman-gold self-start text-xs"
        >
          ← Přehled říše
        </button>
      )}
      {content}
    </aside>
  );
}
