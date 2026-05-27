"use client";

import { GridPanel } from "@/features/grids/components/GridPanel";
import { mainGridConfig } from "@/config/buildings/grid";

export function BuildingsGridPanel({ settlementId }: { settlementId: string }) {
  return <GridPanel settlementId={settlementId} gridConfig={mainGridConfig} />;
}
