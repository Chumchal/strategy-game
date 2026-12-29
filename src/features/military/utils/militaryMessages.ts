import { EXPEDITIONS, THREATS, UNITS } from "@/config/military";
import { UNIT_KEYS } from "@/core/types/game";
import type {
  Army,
  BanditCamp,
  ExpeditionId,
  Legate,
  MessageConfig,
  Settlement,
  Threat,
} from "@/core/types/game";
import { formatResourceAmounts } from "@/shared/utils/format";
import { getCampName } from "./banditCampUtils";
import type { RaidResult } from "./banditCampUtils";
import type { ExpeditionResult } from "./expeditionUtils";
import { formatCountdown } from "./formatUtils";
import { getLegateRank } from "./legateBonusUtils";
import { hasLosses } from "./threatUtils";
import type { BattleResult } from "./threatUtils";

function formatLosses(losses: Army): string {
  return UNIT_KEYS.filter((unit) => losses[unit] > 0)
    .map((unit) => `${losses[unit]} × ${UNITS[unit].label}`)
    .join(", ");
}

const WARNING_TEXTS: Record<Threat["kind"], (strength: number) => string> = {
  bandits: (strength) => `Zvědové hlásí tlupu banditů o síle přibližně ${strength}.`,
  barbarians: (strength) =>
    `Za hranicí se shromáždil barbarský kmen o síle přibližně ${strength}. Tohle nebude obyčejný nájezd.`,
  revolt: (strength) =>
    `Otroci jsou na pokraji vzpoury a chystají se chopit zbraní (síla přibližně ${strength}). Proti povstání nepomáhají hradby, nejlépe zasáhnou pretoriáni. Zlepšením jejich spokojenosti už povstání nezastavíš.`,
};

/**
 * Zpráva o blížícím se útoku. U banditů se dialog sám otevře jen poprvé, dál stačí pruh s odpočtem;
 * barbaři a povstání jsou vzácné a nebezpečné, proto se otevře vždy.
 * @param {Settlement} settlement - Ohrožené sídlo.
 * @param {Threat} threat - Ohlášený útok.
 * @param {number} defense - Současná síla obrany proti tomuto útoku.
 * @returns {MessageConfig} - Zpráva pro hráče.
 */
export function getWarningMessage(
  settlement: Settlement,
  threat: Threat,
  defense: number
): MessageConfig {
  const { label, arrivalLabel } = THREATS[threat.kind];
  return {
    title: `${label} – sídlo ${settlement.name}`,
    text: `${WARNING_TEXTS[threat.kind](threat.strength)} Obrana sídla má sílu ${Math.floor(defense)}. ${label} ${arrivalLabel} ${Math.round(threat.secondsLeft)} s. Posil posádku, pošli sem vojáky z jiného sídla nebo odvolej hlídky.`,
    autoOpen: threat.kind !== "bandits" || settlement.military.attacks === 0,
    video: threat.kind === "bandits" ? undefined : "badNews_01.mp4",
  };
}

const WIN_TITLES: Record<Threat["kind"], string> = {
  bandits: "Bandité odraženi od sídla",
  barbarians: "Barbaři poraženi u sídla",
  revolt: "Povstání potlačeno v sídle",
};

const LOSS_TITLES: Record<Threat["kind"], string> = {
  bandits: "Bandité vyplenili sídlo",
  barbarians: "Barbaři vyplenili sídlo",
  revolt: "Otroci se vzbouřili v sídle",
};

export function getBattleMessage(
  settlement: Settlement,
  kind: Threat["kind"],
  result: BattleResult,
  damagedNames: string[]
): MessageConfig {
  const strength = `Obrana ${Math.floor(result.defense)} proti útoku ${result.attack}.`;
  const allLosses = [result.losses, ...result.garrisonLosses.map((g) => g.losses)];
  const losses = allLosses.some(hasLosses)
    ? ` Padlo: ${allLosses.filter(hasLosses).map(formatLosses).join(", ")}.`
    : "";
  const resources = formatResourceAmounts(result.resources);

  if (result.won) {
    const extras = [
      resources && `Kořist: ${resources}.`,
      result.captives > 0 && `Zajatci (otroci): ${result.captives}.`,
      result.gloria > 0 && `Sláva +${result.gloria}.`,
      kind === "revolt" && "Pořádek je obnoven, ale otroky je třeba lépe zajistit.",
    ].filter(Boolean);
    return {
      title: `${WIN_TITLES[kind]} ${settlement.name}`,
      text: `${strength}${losses} ${extras.join(" ")}`.trim(),
      autoOpen: kind !== "bandits",
    };
  }

  const extras = [
    resources && `Ztráty: ${resources}.`,
    result.fled > 0 && `Uteklo ${result.fled} otroků.`,
    damagedNames.length > 0 &&
      `Poškozené budovy: ${damagedNames.join(", ")}; oprav je v jejich detailu.`,
  ].filter(Boolean);
  return {
    title: `${LOSS_TITLES[kind]} ${settlement.name}`,
    text: `${strength}${losses} ${extras.join(" ")} Obyvatelé jsou otřeseni. Posil obranu, než přijde další útok.`,
    video: "badNews_01.mp4",
  };
}

export function getExpeditionMessage(
  settlement: Settlement,
  id: ExpeditionId,
  result: ExpeditionResult
): MessageConfig {
  const label = EXPEDITIONS[id].label;
  const strength = `Síla oddílu ${Math.floor(result.strength)} proti ${result.difficulty}.`;
  const losses = hasLosses(result.losses) ? ` Padlo: ${formatLosses(result.losses)}.` : "";
  if (!result.success) {
    return {
      title: `Výprava ze sídla ${settlement.name} se nezdařila`,
      text: `${label}: oddíl neuspěl a vrátil se s prázdnou. ${strength}${losses} Příště pošli silnější oddíl.`,
      autoOpen: false,
    };
  }
  const reward = formatResourceAmounts(result.reward);
  const { gloria } = EXPEDITIONS[id];
  const captives = result.population.otroci ? ` Zajatci v sídle: ${result.population.otroci}.` : "";
  return {
    title: `Výprava ze sídla ${settlement.name} uspěla`,
    text: `${label}: ${strength}${losses}${reward ? ` Kořist: ${reward}.` : ""}${captives}${gloria > 0 ? ` Sláva +${gloria}.` : ""}`,
    autoOpen: false,
  };
}

export const UNPAID_MESSAGE: MessageConfig = {
  title: "Vojáci nedostávají žold",
  text: "V pokladně chybí stříbro nebo zlato na žold. Nábor se zastavil a placení vojáci začínají dezertovat. Doplň zásoby, nebo pozastav část vojenských budov.",
};

export function getTriumphMessage(settlement: Settlement): MessageConfig {
  return {
    title: `Triumf v sídle ${settlement.name}!`,
    text: "Vítězné legie pochodují pod triumfálním obloukem, lid jásá a senát tě zahrnuje poctami. Spokojenost všech obyvatel sídla na čas stoupá.",
  };
}

// Nový tábor: odhalený se hlásí krátce, o doupěti vůdce se šíří zvěsti, i když je skryté
export function getCampFoundMessage(
  settlement: Settlement,
  camp: BanditCamp
): MessageConfig | undefined {
  if (camp.leader) {
    return {
      title: `Vůdce banditů ${camp.leader}`,
      text: `Kupci šeptají, že se v okolí sídla ${settlement.name} usadil obávaný vůdce banditů ${camp.leader} se silnou tlupou. Jeho doupě je dobře ukryté; najde ho průzkum okolí, nebo se prozradí sám, až zaútočí.`,
    };
  }
  if (camp.hidden) return undefined;
  return {
    title: `Tábor banditů u sídla ${settlement.name}`,
    text: "Pastýři zahlédli v okolí nový tábor banditů. Najdeš ho na mapě říše; čím déle ho necháš být, tím bude silnější.",
    autoOpen: false,
  };
}

export function getCampRaidMessage(
  settlement: Settlement,
  camp: BanditCamp,
  result: RaidResult
): MessageConfig {
  const strength = `Síla oddílu ${Math.floor(result.strength)} proti ${result.campStrength}.`;
  const losses = hasLosses(result.losses) ? ` Padlo: ${formatLosses(result.losses)}.` : "";
  if (!result.success) {
    return {
      title: `Útok ze sídla ${settlement.name} na ${camp.leader ? `doupě vůdce ${camp.leader}` : "tábor banditů"} selhal`,
      text: `${strength}${losses} Bandité se ubránili, ale jsou oslabení. Oddíl se vrací domů; příště pošli silnější.`,
      autoOpen: false,
    };
  }
  const reward = formatResourceAmounts(result.reward);
  return {
    title: camp.leader
      ? `Vůdce banditů ${camp.leader} dopaden!`
      : `Tábor banditů zničen oddílem ze sídla ${settlement.name}`,
    text: `${strength}${losses}${reward ? ` Kořist: ${reward}.` : ""} Sláva +${result.gloria}. Oddíl se vrací domů.`,
    autoOpen: !!camp.leader,
  };
}

export function getReconMessage(
  settlement: Settlement,
  camp: BanditCamp,
  lost: boolean
): MessageConfig {
  return {
    title: `Jezdci ze sídla ${settlement.name} prozkoumali tábor`,
    text: `${getCampName(camp)} má sílu ${Math.round(camp.strength)}.${lost ? " Jeden jezdec se nevrátil." : ""} Údaj najdeš na mapě; tábor ale dál sílí.`,
    autoOpen: false,
  };
}

export function getSurveyMessage(settlement: Settlement, found: BanditCamp[]): MessageConfig {
  const leader = found.find((camp) => camp.leader);
  return {
    title: `Průzkum okolí sídla ${settlement.name}`,
    text:
      found.length === 0
        ? "Oddíl prošel okolí a žádný skrytý tábor nenašel."
        : `Oddíl objevil skryté tábory banditů: ${found.length}.${leader ? ` Mezi nimi je i doupě vůdce ${leader.leader}!` : ""} Najdeš je na mapě říše.`,
    autoOpen: !!leader,
  };
}

export function getMissingCampMessage(settlement: Settlement): MessageConfig {
  return {
    title: `Oddíl ze sídla ${settlement.name} tábor nenašel`,
    text: "Tábor, ke kterému oddíl mířil, už nebyl na místě. Vojáci se vracejí bez boje.",
    autoOpen: false,
  };
}

export function getLegatePromotionMessage(
  legate: Legate,
  { label, bonus }: ReturnType<typeof getLegateRank>
): MessageConfig {
  return {
    title: `${legate.name} povýšen: ${label}`,
    text: `Vítězství legáta neušla pozornosti senátu. Obrana sídla, kde velí, i oddíl, který vede, jsou teď silnější o ${Math.round(bonus * 100)} %.`,
    autoOpen: false,
  };
}

export function getLegateInjuryMessage(
  settlement: Settlement,
  legate: Legate,
  seconds: number,
  hasHospital: boolean
): MessageConfig {
  return {
    title: `Legát ${legate.name} zraněn`,
    text: `Po porážce vojska sídla ${settlement.name} se legát léčí. Do služby se vrátí za ${formatCountdown(seconds)}${hasHospital ? ", vojenský lazaret mu léčení zkrátil" : "; s vojenským lazaretem by to bylo dřív"}. Přišel také o část zkušenosti.`,
    autoOpen: false,
  };
}

export function getLegateDeathMessage(settlement: Settlement, legate: Legate): MessageConfig {
  return {
    title: `Legát ${legate.name} padl`,
    text: `Vojsko sídla ${settlement.name} utrpělo drtivou porážku a legát v boji zahynul. Nového můžeš najmout v Kůrii, zkušenost ale bude sbírat od začátku.`,
    video: "badNews_01.mp4",
  };
}
