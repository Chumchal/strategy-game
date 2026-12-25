"use client";

import { useState } from "react";
import { UNITS } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import { UNIT_KEYS } from "@/core/types/game";
import type { Army, Garrison, Settlement } from "@/core/types/game";
import { getHexDistance } from "@/features/map/utils/hexUtils";
import { countArmy, getStationedGarrisons } from "../utils/armyUtils";
import { clampDetachment, getAvailableForExpedition, hasUnits } from "../utils/expeditionUtils";
import {
  getGarrisonBlocker,
  getGarrisonTargets,
  getGarrisonTravelTime,
  getMainGarrisons,
  getMaxGarrisons,
  getReinforcements,
} from "../utils/garrisonUtils";
import { formatCountdown } from "../utils/formatUtils";
import { getRouteReduction } from "../utils/roadUtils";
import { RoadNote } from "./RoadNote";
import { UnitSliders } from "./UnitSliders";

interface Props {
  settlement: Settlement;
  settlements: Settlement[];
}

// Jednotky oddílu jako text „5 × Strážci, …“
function describeUnits(units: Army): string {
  return UNIT_KEYS.filter((unit) => units[unit] > 0)
    .map((unit) => `${units[unit]} × ${UNITS[unit].label}`)
    .join(", ");
}

function getSettlementName(id: string, settlements: Settlement[]): string {
  return settlements.find((s) => s.id === id)?.name ?? "zaniklé sídlo";
}

// Cizí posádky, které sídlo právě brání; bez nich nic
export function GarrisonGuests({ settlement, settlements }: Props) {
  const guests = getStationedGarrisons(settlement.id, settlements);
  if (guests.length === 0) return null;
  return (
    <p className="text-[11px] text-sky-300/80">
      Posádky:{" "}
      {guests.map(({ ownerName, units }) => `${ownerName} (${countArmy(units)})`).join(", ")}
    </p>
  );
}

interface ReinforcementFormProps {
  settlement: Settlement;
  garrison: Garrison;
  host: Settlement | undefined;
  onDone: () => void;
}

// Výběr posil k posádce a jejich vyslání
function ReinforcementForm({ settlement, garrison, host, onDone }: ReinforcementFormProps) {
  const { gameState, reinforceGarrison } = useGame();
  const available = getAvailableForExpedition(settlement);
  const [requested, setRequested] = useState<Partial<Army>>({});
  const units = clampDetachment(requested, available);

  return (
    <div className="border-roman-stone-dark/40 flex flex-col gap-2 border-t pt-2">
      <UnitSliders available={available} units={units} onChange={setRequested} />
      {host && (
        <span className="text-roman-stone/50 text-[11px]">
          cesta {formatCountdown(getGarrisonTravelTime(settlement, host, gameState?.map))}
          <RoadNote reduction={getRouteReduction(settlement, host)} />
        </span>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => {
            reinforceGarrison(settlement.id, garrison.id, units);
            onDone();
          }}
          disabled={!hasUnits(units)}
          className="flex-1 border border-sky-700/50 bg-sky-900/20 px-2 py-1 text-xs text-sky-300 hover:bg-sky-900/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Vyslat posily ({countArmy(units)})
        </button>
        <button
          onClick={onDone}
          className="border-roman-stone-dark/50 text-roman-stone/60 hover:text-roman-stone border px-2 py-1 text-xs"
        >
          Zrušit
        </button>
      </div>
    </div>
  );
}

interface ActiveGarrisonProps extends Props {
  garrison: Garrison;
}

// Vlastní posádka mimo sídlo: kam míří, posily na cestě, poslání dalších posil a odvolání
function ActiveGarrison({ settlement, settlements, garrison }: ActiveGarrisonProps) {
  const { recallGarrison } = useGame();
  const [reinforcing, setReinforcing] = useState(false);
  const host = settlements.find((s) => s.id === garrison.hostId);
  const hostName = getSettlementName(garrison.hostId, settlements);
  const reinforcements = getReinforcements(settlement, garrison.id);
  const canReinforce = !garrison.returning && hasUnits(getAvailableForExpedition(settlement));

  let status: string;
  if (garrison.returning) status = `návrat za ${formatCountdown(garrison.travelLeft)}`;
  else if (garrison.travelLeft > 0) status = `dorazí za ${formatCountdown(garrison.travelLeft)}`;
  else status = "brání sídlo";

  return (
    <div className="flex flex-col gap-1 rounded border border-sky-700/40 bg-sky-950/20 p-2">
      <div className="flex justify-between gap-2 text-sm">
        <span className="text-sky-300">
          {garrison.returning ? "Z" : "V"} sídle {hostName}
        </span>
        <span className="text-roman-stone/70 text-xs">{status}</span>
      </div>
      <span className="text-roman-stone/60 text-[11px]">{describeUnits(garrison.units)}</span>
      {reinforcements.map((r) => (
        <span key={r.id} className="text-[11px] text-sky-300/70">
          Posily na cestě ({countArmy(r.units)}), dorazí za {formatCountdown(r.travelLeft)}
        </span>
      ))}
      {!garrison.returning && !reinforcing && (
        <div className="flex gap-2">
          <button
            onClick={() => setReinforcing(true)}
            disabled={!canReinforce}
            title={canReinforce ? undefined : "Doma nejsou žádné volné jednotky"}
            className="border border-sky-700/50 px-2 py-0.5 text-xs text-sky-300 hover:bg-sky-900/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Poslat posily
          </button>
          <button
            onClick={() => recallGarrison(settlement.id, garrison.id)}
            className="border border-sky-700/50 px-2 py-0.5 text-xs text-sky-300 hover:bg-sky-900/30"
          >
            Odvolat domů
          </button>
        </div>
      )}
      {reinforcing && (
        <ReinforcementForm
          settlement={settlement}
          garrison={garrison}
          host={host}
          onDone={() => setReinforcing(false)}
        />
      )}
    </div>
  );
}

// Formulář vyslání posádky: cílové sídlo, počty jednotek a doba cesty
function GarrisonPlanner({ settlement, settlements }: Props) {
  const { gameState, sendGarrison } = useGame();
  const targets = getGarrisonTargets(settlement, settlements);
  const available = getAvailableForExpedition(settlement);
  const [hostId, setHostId] = useState(targets[0]?.id ?? "");
  const [requested, setRequested] = useState<Partial<Army>>({});
  const units = clampDetachment(requested, available);
  const host = targets.find((s) => s.id === hostId) ?? targets[0];
  const offered = UNIT_KEYS.filter((unit) => available[unit] > 0);

  if (!host) return null;
  const map = gameState?.map;
  const distance = map && getHexDistance(map.positions[settlement.id], map.positions[host.id]);
  if (offered.length === 0) {
    return <p className="text-roman-stone/50 text-xs">Doma nejsou žádné volné jednotky.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 text-xs">
        <span className="text-roman-stone/70 w-28 shrink-0">Cílové sídlo</span>
        <select
          value={host.id}
          onChange={(e) => setHostId(e.target.value)}
          className="border-roman-stone-dark/50 bg-roman-dark text-roman-stone flex-1 border px-1 py-0.5"
        >
          {targets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <UnitSliders available={available} units={units} onChange={setRequested} />
      <div className="text-roman-stone/50 flex justify-between text-[11px]">
        <span>Žold platí dál toto sídlo, doplňují se jen jednotky doma.</span>
        <span className="shrink-0">
          {distance !== undefined && `vzdálenost ${distance}, `}cesta{" "}
          {formatCountdown(getGarrisonTravelTime(settlement, host, map))}
          <RoadNote reduction={getRouteReduction(settlement, host)} />
        </span>
      </div>
      <button
        onClick={() => {
          sendGarrison(settlement.id, host.id, units);
          setRequested({});
        }}
        disabled={!hasUnits(units)}
        className="border border-sky-700/50 bg-sky-900/20 px-2 py-1 text-xs text-sky-300 hover:bg-sky-900/40 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Vyslat posádku ({countArmy(units)})
      </button>
    </div>
  );
}

// Posádky sídla v jiných sídlech a formulář vyslání další, dokud to věk sídla dovolí
export function GarrisonSection({ settlement, settlements }: Props) {
  const garrisons = getMainGarrisons(settlement);
  const blocker = getGarrisonBlocker(settlement, settlements);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-roman-stone/50 text-[11px]">
        Posádky venku: {garrisons.length} / {getMaxGarrisons(settlement)} (podle věku sídla)
      </p>
      {garrisons.map((garrison) => (
        <ActiveGarrison
          key={garrison.id}
          settlement={settlement}
          settlements={settlements}
          garrison={garrison}
        />
      ))}
      {blocker ? (
        <p className="text-roman-stone/50 text-xs">{blocker}</p>
      ) : (
        <GarrisonPlanner settlement={settlement} settlements={settlements} />
      )}
    </div>
  );
}
