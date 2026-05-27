"use client";

import { GridPanel } from "@/features/grids/components/GridPanel";
import { cityGridConfig } from "@/config/buildings/cityGrid";

export function CityGridPanel({ settlementId }: { settlementId: string }) {
  return <GridPanel settlementId={settlementId} gridConfig={cityGridConfig} />;
}
