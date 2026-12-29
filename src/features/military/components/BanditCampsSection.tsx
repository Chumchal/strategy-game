"use client";

import { useState } from "react";
import { HARASSMENT, SURVEY } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import type {
  Army,
  BanditCamp,
  CampMissionKind,
  GameState,
  MapState,
  Settlement,
} from "@/core/types/game";
import { getHexDistance } from "@/features/map/utils/hexUtils";
import { formatResourceAmounts } from "@/shared/utils/format";
import { countArmy, getDefenseStrength, mapArmy } from "../utils/armyUtils";
import {
  CAMP_MISSION_LABELS,
  getCampEstimate,
  getCampName,
  getMissionBlocker,
  getMissionDuration,
  getReachableCamps,
  getSurveyRadius,
} from "../utils/banditCampUtils";
import type { CampRating } from "../utils/banditCampUtils";
import {
  clampDetachment,
  getAvailableForExpedition,
  getUnitsStrength,
} from "../utils/expeditionUtils";
import { formatCountdown } from "../utils/formatUtils";
import { getHomeLegate, getLeadingLegate } from "../utils/legateBonusUtils";
import { getHarassmentLevel } from "../utils/threatUtils";
import { getRoadReduction } from "../utils/roadUtils";
import { LegateLeadToggle } from "./LegateLeadToggle";
import { RoadNote } from "./RoadNote";
import { UnitSliders } from "./UnitSliders";

const RATING_COLORS: Record<CampRating, string> = {
  slabý: "text-green-400",
  vyrovnaný: "text-amber-300",
  silný: "text-orange-400",
  drtivý: "text-red-400",
};

const BUTTON_CLASS =
  "shrink-0 border px-2 py-0.5 text-xs disabled:cursor-not-allowed disabled:opacity-35";

// Síla tábora, jak ji hráč zná: přesně z průzkumu jezdců, jinak rozpětím a slovním odhadem
export function CampStrength({ camp, defense }: { camp: BanditCamp; defense: number }) {
  const estimate = getCampEstimate(camp, defense);
  const time =
    estimate.scoutedAt &&
    new Date(estimate.scoutedAt).toLocaleTimeString("cs-CZ", {
      hour: "2-digit",
      minute: "2-digit",
    });
  return (
    <span className="text-[11px]">
      <span className={RATING_COLORS[estimate.rating]}>{estimate.rating}</span>
      <span className="text-roman-stone/60">
        {estimate.exact !== null
          ? ` · síla ${estimate.exact} (jezdci v ${time}, tábor dál sílí)`
          : ` · síla asi ${estimate.min}–${estimate.max}`}
      </span>
    </span>
  );
}

interface PlannerProps {
  settlement: Settlement;
  map: MapState;
  kind: CampMissionKind;
  camp?: BanditCamp;
  onDone: () => void;
}

/**
 * Výběr oddílu pro akci proti táboru nebo průzkum okolí: počty jednotek, síla proti odhadu
 * tábora, doba a vyslání. Průzkum tábora nabízí jen jezdce.
 * @param {PlannerProps} props - Sídlo, mapa, druh akce, cílový tábor a zavření plánovače.
 * @returns {JSX.Element} - Formulář oddílu.
 */
export function CampMissionPlanner({ settlement, map, kind, camp, onDone }: PlannerProps) {
  const { startCampMission } = useGame();
  const home = getAvailableForExpedition(settlement);
  const available = kind === "recon" ? mapArmy((u) => (u === "jezdci" ? home.jezdci : 0)) : home;
  const [requested, setRequested] = useState<Partial<Army>>({});
  const units = clampDetachment(requested, available);
  const blocker = getMissionBlocker(settlement, kind, units);
  const [led, setLed] = useState(false);
  const legate = led && kind === "raid" ? getHomeLegate(settlement) : null;
  const strength = getUnitsStrength(settlement, units, legate);
  const duration = getMissionDuration(settlement, map, kind, units, camp?.position);

  return (
    <div className="border-roman-stone-dark/40 mt-1.5 flex flex-col gap-2 border-t pt-2">
      <UnitSliders
        available={available}
        units={units}
        onChange={setRequested}
        tone={kind === "raid" ? "red" : "gold"}
      />
      <div className="flex items-center justify-between text-xs">
        <span className="text-roman-stone/70">
          {kind === "raid" && camp ? (
            <>
              Síla oddílu <span className="text-roman-gold">{Math.floor(strength)}</span> proti{" "}
              <CampStrength camp={camp} defense={strength} />
            </>
          ) : (
            `Oddíl: ${countArmy(units)} jednotek`
          )}
        </span>
        <span className="text-roman-stone/50 shrink-0">
          {formatCountdown(duration)}
          <RoadNote reduction={getRoadReduction(settlement)} />
        </span>
      </div>
      {kind === "raid" && (
        <p className="text-roman-stone/50 text-[11px]">
          Skutečná síla tábora kolísá o ±20 %. Se slabším oddílem hrozí neúspěch a velké ztráty.
        </p>
      )}
      {kind === "raid" && (
        <LegateLeadToggle settlement={settlement} checked={led} onChange={setLed} />
      )}
      {blocker && countArmy(units) > 0 && (
        <p className="text-[11px] text-amber-400/80">{blocker}</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => {
            startCampMission(settlement.id, kind, units, camp?.id, legate !== null);
            onDone();
          }}
          disabled={blocker !== null}
          className="bg-roman-gold/15 border-roman-gold/50 text-roman-gold hover:bg-roman-gold/25 flex-1 border px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          {CAMP_MISSION_LABELS[kind]} ({countArmy(units)})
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

// Oddíl sídla, který je u tábora nebo na průzkumu, s odpočtem návratu
export function ActiveMission({
  settlement,
  camps,
}: {
  settlement: Settlement;
  camps: BanditCamp[];
}) {
  const mission = settlement.military.mission;
  if (!mission) return null;
  const camp = camps.find((c) => c.id === mission.campId);
  const elapsed = 1 - mission.secondsLeft / Math.max(1, mission.duration);
  const target =
    mission.kind === "survey" ? "okolí sídla" : camp ? getCampName(camp) : "opuštěný tábor";
  return (
    <div className="flex flex-col gap-1 rounded border border-red-800/40 bg-red-950/20 p-2">
      <div className="flex justify-between gap-2 text-sm">
        <span className="text-red-300">
          {CAMP_MISSION_LABELS[mission.kind]}: {target}
        </span>
        <span className="text-roman-stone/70 shrink-0 text-xs">
          {mission.resolved
            ? `návrat za ${formatCountdown(mission.secondsLeft)}`
            : `u cíle za ${formatCountdown(mission.secondsLeft - mission.duration / 2)}`}
        </span>
      </div>
      <span className="text-roman-stone/60 text-[11px]">
        Síla oddílu{" "}
        {Math.floor(
          getUnitsStrength(settlement, mission.units, getLeadingLegate(settlement, "mission"))
        )}{" "}
        · {countArmy(mission.units)} jednotek
      </span>
      <div className="bg-roman-stone-dark/30 h-1 overflow-hidden rounded">
        <div
          className="h-full bg-red-500/60"
          style={{ width: `${Math.min(100, Math.max(0, elapsed * 100))}%` }}
        />
      </div>
    </div>
  );
}

interface CampActionsProps {
  settlement: Settlement;
  map: MapState;
  camp: BanditCamp;
  // Ukázat i název sídla (panel mapy), nebo tábora (okno Vojsko)
  showSettlement?: boolean;
}

// Tábor s tlačítky útoku a průzkumu jezdci ze sídla
export function CampActions({ settlement, map, camp, showSettlement }: CampActionsProps) {
  const [planning, setPlanning] = useState<CampMissionKind | null>(null);
  const defense = getDefenseStrength(settlement);
  const position = map.positions[settlement.id];
  const distance = position ? getHexDistance(position, camp.position) : 0;
  const raidBlocker = getMissionBlocker(settlement, "raid");
  const reconBlocker = getMissionBlocker(settlement, "recon");
  const loot = camp.scouted ? formatResourceAmounts(camp.loot) : "";

  return (
    <div className="border-roman-stone-dark/30 rounded border p-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-roman-stone text-sm">
            {showSettlement ? settlement.name : getCampName(camp)}
            <span className="text-roman-stone/45 text-[11px]"> · {distance} polí</span>
          </p>
          <CampStrength camp={camp} defense={defense} />
          {loot && <p className="text-roman-stone/50 text-[11px]">Uloupeno: {loot}</p>}
        </div>
        {planning === null && (
          <div className="flex shrink-0 flex-col gap-1">
            <button
              onClick={() => setPlanning("raid")}
              disabled={raidBlocker !== null}
              title={raidBlocker ?? "Vyslat oddíl, který tábor zničí"}
              className={`${BUTTON_CLASS} border-red-700/60 text-red-300 hover:bg-red-950/40`}
            >
              Zaútočit
            </button>
            <button
              onClick={() => setPlanning("recon")}
              disabled={reconBlocker !== null}
              title={reconBlocker ?? "Jezdci zjistí přesnou sílu tábora"}
              className={`${BUTTON_CLASS} border-roman-gold/40 text-roman-gold/80 hover:bg-roman-gold/10`}
            >
              Prozkoumat
            </button>
          </div>
        )}
      </div>
      {planning === null && reconBlocker?.startsWith("Vyžaduje jezdce") && (
        <p className="text-roman-stone/40 mt-0.5 text-[11px]">
          Přesnou sílu zjistí jen jezdci ({reconBlocker.toLowerCase()}).
        </p>
      )}
      {planning && (
        <CampMissionPlanner
          settlement={settlement}
          map={map}
          kind={planning}
          camp={camp}
          onDone={() => setPlanning(null)}
        />
      )}
    </div>
  );
}

// Průzkum okolí sídla, který odhalí skryté tábory
export function SurveyAction({ settlement, map }: { settlement: Settlement; map: MapState }) {
  const [planning, setPlanning] = useState(false);
  const blocker = getMissionBlocker(settlement, "survey");
  const radius = getSurveyRadius(settlement);
  return (
    <div className="border-roman-stone-dark/30 rounded border p-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-roman-stone text-sm">Průzkum okolí</p>
          <p className="text-roman-stone/50 text-[11px]">
            Odhalí skryté tábory do vzdálenosti {radius} polí od sídla (dosah roste s věkem). Aspoň{" "}
            {SURVEY.minUnits} jednotky.
          </p>
        </div>
        {!planning && (
          <button
            onClick={() => setPlanning(true)}
            disabled={blocker !== null}
            title={blocker ?? undefined}
            className={`${BUTTON_CLASS} border-roman-gold/40 text-roman-gold/80 hover:bg-roman-gold/10`}
          >
            Připravit
          </button>
        )}
      </div>
      {planning && (
        <CampMissionPlanner
          settlement={settlement}
          map={map}
          kind="survey"
          onDone={() => setPlanning(false)}
        />
      )}
    </div>
  );
}

// Co tábory v okolí sídlu berou; skryté se prozradí jen jako neznámá banda
function HarassmentNote({ settlement, known }: { settlement: Settlement; known: number }) {
  const camps = settlement.military.harassment?.camps ?? 0;
  if (camps === 0) return null;
  const level = getHarassmentLevel(settlement);
  const unknown = Math.max(0, camps - known);
  return (
    <p className="rounded border border-amber-800/50 bg-amber-950/20 p-2 text-[11px] text-amber-300/90">
      Tábory banditů v okolí ({camps}
      {unknown > 0 && `, z toho neznámá banda: ${unknown}`}) snižují bezpečnost o{" "}
      {Math.round(level * HARASSMENT.securityPenalty)} a bezpečnost cest o{" "}
      {Math.round(level * HARASSMENT.roadSafetyPenalty * 100)} %. Vici těsně u tábora vynášejí o{" "}
      {Math.round(HARASSMENT.vicusPenalty * 100)} % méně. Hlídky obtěžování tlumí.
    </p>
  );
}

// Tábory banditů v dosahu sídla, průzkum okolí a oddíl, který je venku
export function BanditCampsSection({
  settlement,
  gameState,
}: {
  settlement: Settlement;
  gameState: GameState;
}) {
  const { map, banditCamps = [] } = gameState;
  if (!map) return null;
  const camps = getReachableCamps(settlement, map, banditCamps);
  const position = map.positions[settlement.id];
  const knownNear = position
    ? camps.filter((c) => getHexDistance(c.position, position) <= HARASSMENT.range).length
    : 0;

  return (
    <div className="flex flex-col gap-2">
      <ActiveMission settlement={settlement} camps={banditCamps} />
      <HarassmentNote settlement={settlement} known={knownNear} />
      {camps.map((camp) => (
        <CampActions key={camp.id} settlement={settlement} map={map} camp={camp} />
      ))}
      {camps.length === 0 && (
        <p className="text-roman-stone/50 text-xs">
          Sídlo nezná žádný tábor, na který by dosáhlo. Skryté odhalí průzkum okolí nebo jejich
          první nájezd.
        </p>
      )}
      <SurveyAction settlement={settlement} map={map} />
    </div>
  );
}
