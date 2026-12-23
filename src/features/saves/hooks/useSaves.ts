"use client";

import { useState, useCallback } from "react";
import { getAllSaveSlots } from "../utils/savesUtils";
import type { SaveSlot } from "../types";

export function useSaves() {
  const [slots, setSlots] = useState<(SaveSlot | null)[]>(getAllSaveSlots);

  const refresh = useCallback(() => {
    setSlots(getAllSaveSlots());
  }, []);

  return { slots, refresh };
}
