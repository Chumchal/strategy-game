"use client";

import { createContext, useContext, useState } from "react";

interface BuildPlacementContextValue {
  pendingBuildKey: string | null;
  setPendingBuildKey: (key: string | null) => void;
}

const BuildPlacementContext = createContext<BuildPlacementContextValue | null>(null);

export function BuildPlacementProvider({ children }: { children: React.ReactNode }) {
  const [pendingBuildKey, setPendingBuildKey] = useState<string | null>(null);

  return (
    <BuildPlacementContext.Provider value={{ pendingBuildKey, setPendingBuildKey }}>
      {children}
    </BuildPlacementContext.Provider>
  );
}

export function useBuildPlacement(): BuildPlacementContextValue {
  const ctx = useContext(BuildPlacementContext);
  if (!ctx) throw new Error("useBuildPlacement must be used within BuildPlacementProvider");
  return ctx;
}
