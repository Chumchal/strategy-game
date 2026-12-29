"use client";

import { CirclePause, CirclePlay } from "lucide-react";
import { REVOLT, THREATS, UNITS } from "@/config/military";
import { useGame } from "@/core/contexts/GameContext";
import { UNIT_KEYS } from "@/core/types/game";
import type { GameState, Settlement } from "@/core/types/game";
import { getSatisfactionColor } from "@/features/satisfaction/components/satisfactionColors";
import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { Modal } from "@/shared/ui/Modal";
import { formatResourceAmounts, formatWholeNumber } from "@/shared/utils/format";
import {
  EMPTY_MILITARY_STATS,
  getActiveArmy,
  getArmyFoodConsumption,
  getArmyUpkeep,
  getDefenseStrength,
  getGarrisonedArmy,
  getMilitaryEffects,
  getUnitStrength,
} from "../utils/armyUtils";
import { getExpectedThreat, getTargetSecurity, isThreatened } from "../utils/threatUtils";
import { formatCountdown, formatDecimalAmounts } from "../utils/formatUtils";
import { isManagedByLegate } from "../utils/legateUtils";
import { BanditCampsSection } from "./BanditCampsSection";
import { ExpeditionSection } from "./ExpeditionSection";
import { GarrisonGuests, GarrisonSection } from "./GarrisonSection";
import { LegateSummary } from "./LegateSummary";
import { MobilizationSection } from "./MobilizationSection";
import { TriumphSection } from "./TriumphSection";
import { PatrolSection } from "./PatrolSection";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-roman-stone-dark mb-1.5 text-xs tracking-wider uppercase">{children}</p>
  );
}

function StatRow({
  label,
  value,
  title,
}: {
  label: string;
  value: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2" title={title}>
      <span className="text-roman-stone/70 text-xs">{label}</span>
      <span className="text-roman-stone text-sm font-semibold">{value}</span>
    </div>
  );
}

// Stav hrozby: ohlášený útok s odpočtem, hrozící povstání, jinak klid
function ThreatStatus({
  settlement,
  settlements,
}: {
  settlement: Settlement;
  settlements: Settlement[];
}) {
  const { threat, revoltPressure } = settlement.military;
  if (!threat) {
    if (revoltPressure > 0) {
      return (
        <div className="rounded border border-amber-700/60 bg-amber-950/30 p-2 text-xs text-amber-300">
          Otroci strádají a reptají. Pokud jejich spokojenost nestoupne nad{" "}
          {REVOLT.satisfactionBelow} %, vzbouří se asi za{" "}
          {formatCountdown(THREATS.revolt.firstDelay - revoltPressure)}.
        </div>
      );
    }
    return (
      <p className="text-xs text-green-400/80">Klid. Zvědové v okolí nehlásí žádné nebezpečí.</p>
    );
  }
  const { label, arrivalLabel } = THREATS[threat.kind];
  const defense = getDefenseStrength(settlement, settlements, threat.kind);
  const isStronger = defense >= threat.strength;
  return (
    <div className="rounded border border-red-800/60 bg-red-950/30 p-2">
      <p className="text-sm font-semibold text-red-300">
        {label} {arrivalLabel} {formatCountdown(threat.secondsLeft)}
      </p>
      <p className="text-roman-stone/70 mt-0.5 text-xs">
        Síla ~{threat.strength}, obrana{" "}
        <span className={isStronger ? "text-green-400" : "text-red-400"}>
          {formatWholeNumber(defense)}
        </span>
        {isStronger ? " – útok by měl být odražen." : " – obrana nestačí!"}
        {threat.kind === "revolt" && " Hradby nepomáhají, pretoriáni bojují dvojnásobně."}
      </p>
    </div>
  );
}

// Jednotky sídla: ve službě, kapacita budov, síla a žold
function UnitTable({ settlement }: { settlement: Settlement }) {
  const { toggleRecruitPaused } = useGame();
  const effects = getMilitaryEffects(settlement);
  const active = getActiveArmy(settlement, effects);
  const garrisoned = getGarrisonedArmy(settlement);
  const units = UNIT_KEYS.filter(
    (unit) => effects.totalCapacity[unit] > 0 || settlement.military.army[unit] > 0
  );

  if (units.length === 0) {
    return (
      <p className="text-roman-stone/50 text-xs">
        Sídlo nemá žádné jednotky. Postav vojenskou budovu (Strážnice, Kasárna…) a vojáci se začnou
        sami verbovat.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {units.map((unit) => {
        const config = UNITS[unit];
        const army = settlement.military.army[unit];
        const onLeave = army - active[unit];
        const away = Math.min(active[unit], settlement.military.expedition?.units[unit] ?? 0);
        const stationed = garrisoned[unit];
        const progress = settlement.military.recruitProgress[unit];
        const recruitPaused = settlement.military.recruitPaused?.[unit] ?? false;
        const upkeep = formatResourceAmounts(config.upkeep);
        return (
          <div key={unit} className="flex flex-col gap-0.5" title={config.description}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-roman-stone text-sm">
                {config.label}{" "}
                <span className="text-roman-stone/40 text-xs italic">{config.latin}</span>
              </span>
              <span className="text-roman-gold flex items-center gap-2 text-sm font-semibold">
                <button
                  onClick={() => toggleRecruitPaused(settlement.id, unit)}
                  title={recruitPaused ? "Obnovit nábor" : "Pozastavit nábor"}
                  className={`transition-colors ${recruitPaused ? "text-amber-400/80 hover:text-amber-300" : "text-roman-stone/35 hover:text-amber-400/70"}`}
                >
                  {recruitPaused ? <CirclePlay size={16} /> : <CirclePause size={16} />}
                </button>
                <span>
                  {army}
                  <span className="text-roman-stone/50 text-xs font-normal">
                    {" "}
                    / {effects.capacity[unit]}
                  </span>
                </span>
              </span>
            </div>
            <div className="text-roman-stone/50 flex justify-between gap-2 text-[11px]">
              <span>
                Síla {getUnitStrength(unit, effects).toFixed(1)} · jídlo {config.food}/s
                {upkeep && ` · žold ${upkeep}/min`}
              </span>
              <span>
                {away > 0 && <span className="text-roman-gold/80">{away} na výpravě </span>}
                {stationed > 0 && <span className="text-sky-400/80">{stationed} v posádce </span>}
                {onLeave > 0 && <span className="text-amber-400/80">{onLeave} na dovolené </span>}
                {recruitPaused && <span className="text-amber-400/80">nábor pozastaven</span>}
              </span>
            </div>
            {progress !== undefined && (
              <div className="bg-roman-stone-dark/30 h-1 overflow-hidden rounded">
                <div
                  className={`h-full ${recruitPaused ? "bg-roman-stone/40" : "bg-red-500/60"}`}
                  style={{ width: `${Math.min(100, progress * 100)}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BuildingBonuses({ settlement }: { settlement: Settlement }) {
  const effects = getMilitaryEffects(settlement);
  const rows = [
    effects.defenseBonus > 0 && `Obrana sídla +${Math.round(effects.defenseBonus * 100)} %`,
    effects.unitStrengthBonus > 0 &&
      `Síla jednotek +${Math.round(effects.unitStrengthBonus * 100)} %`,
    effects.warningBonus > 0 && `Varování před útokem +${effects.warningBonus} s`,
    effects.securityBonus > 0 && `Bezpečnost +${effects.securityBonus}`,
    effects.lossReduction > 0 && `Ztráty v boji −${Math.round(effects.lossReduction * 100)} %`,
    effects.recruitSpeedBonus > 0 &&
      `Nábor rychlejší o ${Math.round(effects.recruitSpeedBonus * 100)} %`,
  ].filter(Boolean) as string[];
  if (rows.length === 0) return null;

  return (
    <div>
      <SectionTitle>Bonusy budov</SectionTitle>
      {rows.map((row) => (
        <p key={row} className="text-xs text-green-400/80">
          {row}
        </p>
      ))}
    </div>
  );
}

// Útoky v ostatních sídlech, aby je hráč nepřehlédl
function OtherThreats({ gameState, current }: { gameState: GameState; current: Settlement }) {
  const { selectSettlement } = useGame();
  const threatened = gameState.settlements.filter((s) => s.id !== current.id && s.military.threat);
  if (threatened.length === 0) return null;
  return (
    <div>
      <SectionTitle>Hrozby v dalších sídlech</SectionTitle>
      {threatened.map((s) => (
        <button
          key={s.id}
          onClick={() => selectSettlement(s.id)}
          className="block text-left text-xs text-red-300 hover:text-red-200"
        >
          {s.name}: {s.military.threat ? THREATS[s.military.threat.kind].label : ""} za{" "}
          {formatCountdown(s.military.threat?.secondsLeft ?? 0)}
        </button>
      ))}
    </div>
  );
}

// Přehled vojska vybraného sídla
export function MilitaryPanel({ onClose }: { onClose: () => void }) {
  const { gameState, selectedSettlement } = useGame();
  useEscapeKey(onClose);
  if (!gameState || !selectedSettlement) return null;

  const settlement = selectedSettlement;
  const threatened = isThreatened(settlement);
  const security = settlement.military.security;
  const target = getTargetSecurity(settlement, gameState.settlements);
  const barbarianThreat = isThreatened(settlement, "barbarians");
  const upkeep = formatDecimalAmounts(getArmyUpkeep(settlement));
  const stats = { ...EMPTY_MILITARY_STATS, ...gameState.militaryStats };

  return (
    <Modal title={`Vojsko – ${settlement.name}`} maxWidthClass="max-w-[75vw]" onClose={onClose}>
      <div className="grid h-[75vh] grid-cols-1 gap-6 overflow-y-auto p-5 lg:grid-cols-3">
        {/* Přehled: hrozba, obrana, jednotky a zásobování */}
        <div className="flex flex-col gap-4">
          {!threatened ? (
            <p className="text-roman-stone/60 text-xs">
              Osadě zatím nic nehrozí. Bandité začnou sídlo ohrožovat od věku{" "}
              {THREATS.bandits.minAge}; tehdy půjde postavit Strážnici.
            </p>
          ) : (
            <>
              <ThreatStatus settlement={settlement} settlements={gameState.settlements} />

              <div className="flex flex-col gap-1">
                <StatRow
                  label="Síla obrany"
                  value={formatWholeNumber(getDefenseStrength(settlement, gameState.settlements))}
                />
                <GarrisonGuests settlement={settlement} settlements={gameState.settlements} />
                <StatRow
                  label="Obvyklá síla nájezdu"
                  title="Skutečný útok může být až o 30 % silnější nebo slabší"
                  value={formatWholeNumber(getExpectedThreat(settlement))}
                />
                {barbarianThreat && (
                  <StatRow
                    label="Obvyklá síla barbarů"
                    title="Barbaři útočí vzácně, vždy jen na jedno sídlo. Pomáhá Hraniční val."
                    value={
                      <>
                        {formatWholeNumber(getExpectedThreat(settlement, "barbarians"))}
                        <span className="text-roman-stone/50 ml-1 text-xs font-normal">
                          (obrana{" "}
                          {formatWholeNumber(
                            getDefenseStrength(settlement, gameState.settlements, "barbarians")
                          )}
                          )
                        </span>
                      </>
                    }
                  />
                )}
                <StatRow
                  label="Bezpečnost"
                  title="Vysoká bezpečnost zvyšuje spokojenost a oddaluje nájezdy"
                  value={
                    <span className={getSatisfactionColor(security)}>
                      {formatWholeNumber(security)} %
                      <span className="text-roman-stone/50 ml-1 text-xs font-normal">
                        {Math.abs(target - security) < 0.5 ? "" : target > security ? "▲" : "▼"}
                      </span>
                    </span>
                  }
                />
              </div>
            </>
          )}

          <LegateSummary settlement={settlement} gameState={gameState} />

          <div>
            <SectionTitle>Jednotky</SectionTitle>
            <UnitTable settlement={settlement} />
          </div>

          <div className="flex flex-col gap-1">
            <SectionTitle>Zásobování</SectionTitle>
            <StatRow
              label="Jídlo pro vojsko"
              value={`${getArmyFoodConsumption(settlement).toFixed(1)}/s`}
            />
            {upkeep && <StatRow label="Žold" value={`${upkeep} /min`} />}
            {gameState.unpaidReported && (
              <p className="text-xs text-red-400">
                Chybí peníze na žold: nábor stojí a vojáci dezertují.
              </p>
            )}
          </div>

          <BuildingBonuses settlement={settlement} />
        </div>

        {/* Činnost vojska: mobilizace, hlídky, tábory banditů a výpravy */}
        <div className="flex flex-col gap-4">
          {threatened ? (
            <>
              <div>
                <SectionTitle>Mobilizace plebejců</SectionTitle>
                <MobilizationSection
                  settlement={settlement}
                  isManaged={isManagedByLegate(settlement, gameState.settlements, "mobilize")}
                />
              </div>
              <div>
                <SectionTitle>Hlídky</SectionTitle>
                <PatrolSection
                  settlement={settlement}
                  isManaged={isManagedByLegate(settlement, gameState.settlements, "patrol")}
                />
              </div>
              <div>
                <SectionTitle>Tábory banditů</SectionTitle>
                <BanditCampsSection settlement={settlement} gameState={gameState} />
              </div>
              <div>
                <SectionTitle>Výpravy</SectionTitle>
                <ExpeditionSection settlement={settlement} />
              </div>
            </>
          ) : (
            <p className="text-roman-stone/50 text-xs">
              Mobilizace, hlídky a výpravy budou k dispozici od věku {THREATS.bandits.minAge}.
            </p>
          )}
        </div>

        {/* Ostatní sídla, sláva a souhrn */}
        <div className="flex flex-col gap-4">
          {threatened && gameState.settlements.length > 1 && (
            <div>
              <SectionTitle>Posádka v jiném sídle</SectionTitle>
              <GarrisonSection settlement={settlement} settlements={gameState.settlements} />
            </div>
          )}

          <div>
            <SectionTitle>Sláva a triumf</SectionTitle>
            <TriumphSection settlement={settlement} gameState={gameState} />
          </div>

          <OtherThreats gameState={gameState} current={settlement} />

          <div className="border-roman-stone-dark/30 text-roman-stone/50 border-t pt-2 text-xs">
            Odražené útoky: <span className="text-green-400">{stats.battlesWon}</span> · Prohrané:{" "}
            <span className="text-red-400">{stats.battlesLost}</span> · Výpravy:{" "}
            <span className="text-roman-gold">{stats.expeditionsDone}</span> · Zničené tábory:{" "}
            <span className="text-roman-gold">{stats.campsDestroyed ?? 0}</span>
            {stats.barbariansRepelled > 0 && <> · Barbaři: {stats.barbariansRepelled}</>}
            {stats.revoltsSuppressed > 0 && <> · Povstání: {stats.revoltsSuppressed}</>}
          </div>
        </div>
      </div>
    </Modal>
  );
}
