"use client";

import { useState } from "react";
import { useGame } from "@/core/contexts/GameContext";
import { CountBadge, NavButton, NavIcon, NavIconPath } from "@/shared/ui/NavButton";
import { getMarketLevel, canAccessBribes, canAccessLoans } from "../utils/tradingUtils";
import { TradeDialog } from "./TradeDialog";
import { BribeDialog } from "./BribeDialog";
import { LoanDialog } from "./LoanDialog";

type OpenDialog = "trade" | "bribe" | "loan" | null;

// Ikona: Tržiště (váhy)
function TradeIcon() {
  return (
    <NavIcon>
      <NavIconPath d="M12 3v1m0 16v1M4.22 4.22l.707.707M18.364 18.364l.707.707M3 12H2m20 0h-1M4.22 19.778l.707-.707M18.364 5.636l.707-.707" />
      <NavIconPath d="M7 10h4m0 0h4M7 10l-2 4h8l-2-4M11 10V7" />
    </NavIcon>
  );
}

// Ikona: Úplatky (mince s šipkou)
function BribeIcon() {
  return (
    <NavIcon>
      <circle cx="12" cy="12" r="8" />
      <NavIconPath d="M12 8v4l3 3" />
      <NavIconPath d="M8 6l-2-2M16 6l2-2" />
    </NavIcon>
  );
}

// Ikona: Půjčky (svitek)
function LoanIcon() {
  return (
    <NavIcon>
      <NavIconPath d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </NavIcon>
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

  return (
    <>
      <div className="flex items-stretch gap-1.5">
        {/* Obchod – vždy viditelný při tržnici lv1+ */}
        <NavButton
          icon={<TradeIcon />}
          label="Obchod"
          title="Tržiště – směna surovin"
          isActive={openDialog === "trade"}
          onClick={() => setOpenDialog("trade")}
        />

        {showBribes && (
          <NavButton
            icon={<BribeIcon />}
            label="Úplatky"
            title="Úplatky – zlato za vliv"
            isActive={openDialog === "bribe"}
            onClick={() => setOpenDialog("bribe")}
          />
        )}

        {/* Půjčky – při aktivním dluhu červené s odznakem */}
        {showLoans && (
          <NavButton
            icon={<LoanIcon />}
            label="Půjčky"
            title="Půjčky – vliv za zlato"
            isActive={openDialog === "loan"}
            idleClassName={
              debt > 0 ? "border-red-800/60 text-red-400 hover:bg-red-900/10" : undefined
            }
            onClick={() => setOpenDialog("loan")}
          >
            {debt > 0 && (
              <CountBadge className="-right-1 bg-red-700">{debt > 99 ? "99+" : debt}</CountBadge>
            )}
          </NavButton>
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
