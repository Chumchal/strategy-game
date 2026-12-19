"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { getMarketLevel, canAccessBribes, canAccessLoans } from "../utils/tradingUtils";
import { TradeDialog } from "./TradeDialog";
import { BribeDialog } from "./BribeDialog";
import { LoanDialog } from "./LoanDialog";

type OpenDialog = "trade" | "bribe" | "loan" | null;

// Ikona: Tržiště (váhy)
function TradeIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v1m0 16v1M4.22 4.22l.707.707M18.364 18.364l.707.707M3 12H2m20 0h-1M4.22 19.778l.707-.707M18.364 5.636l.707-.707"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 10h4m0 0h4M7 10l-2 4h8l-2-4M11 10V7"
      />
    </svg>
  );
}

// Ikona: Úplatky (mince s šipkou)
function BribeIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="12" cy="12" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 6l-2-2M16 6l2-2" />
    </svg>
  );
}

// Ikona: Půjčky (svitek)
function LoanIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
      />
    </svg>
  );
}

export function TradingIcons() {
  const { gameState, selectedSettlement } = useGame();
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  if (!gameState || !selectedSettlement) return null;

  const marketLevel = getMarketLevel(selectedSettlement);
  if (marketLevel === 0) return null;

  const showBribes = canAccessBribes(selectedSettlement);
  const showLoans = canAccessLoans(selectedSettlement);
  const debt = gameState.debt ?? 0;

  const btnBase =
    "relative flex flex-1 flex-col items-center gap-1 py-2 text-xs border transition-colors";
  const btnActive = "border-roman-gold/60 text-roman-gold bg-roman-gold/10";
  const btnIdle =
    "border-roman-stone-dark/40 text-roman-stone/60 hover:border-roman-gold/40 hover:text-roman-gold/80 hover:bg-roman-stone/5";

  return (
    <>
      <div className="flex items-stretch gap-1.5">
        {/* Obchod – vždy viditelný při tržnici lv1+ */}
        <button
          onClick={() => setOpenDialog("trade")}
          title="Tržiště – směna surovin"
          className={`${btnBase} ${openDialog === "trade" ? btnActive : btnIdle}`}
        >
          <TradeIcon />
          <span>Obchod</span>
        </button>

        {/* Úplatky – lv3 + radnice lv2 */}
        {showBribes && (
          <button
            onClick={() => setOpenDialog("bribe")}
            title="Úplatky – zlato za vliv"
            className={`${btnBase} ${openDialog === "bribe" ? btnActive : btnIdle}`}
          >
            <BribeIcon />
            <span>Úplatky</span>
          </button>
        )}

        {/* Půjčky – lv3 + radnice lv3; badge při aktivním dluhu */}
        {showLoans && (
          <button
            onClick={() => setOpenDialog("loan")}
            title="Půjčky – vliv za zlato"
            className={`${btnBase} ${openDialog === "loan" ? btnActive : debt > 0 ? "border-red-800/60 text-red-400 hover:bg-red-900/10" : btnIdle}`}
          >
            <LoanIcon />
            <span>Půjčky</span>
            {debt > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-700 text-white text-[10px] flex items-center justify-center leading-none">
                {debt > 99 ? "99+" : debt}
              </span>
            )}
          </button>
        )}
      </div>

      {openDialog === "trade" && (
        <TradeDialog marketLevel={marketLevel} onClose={() => setOpenDialog(null)} />
      )}
      {openDialog === "bribe" && <BribeDialog onClose={() => setOpenDialog(null)} />}
      {openDialog === "loan" && <LoanDialog onClose={() => setOpenDialog(null)} />}
    </>
  );
}
