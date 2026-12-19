"use client";

import { useState, useEffect, useCallback } from "react";
import { getAllSaveSlots } from "../utils/savesUtils";
import type { SaveSlot } from "../types";

export function useSaves() {
  const [slots, setSlots] = useState<(SaveSlot | null)[]>([null, null, null]);

  const refresh = useCallback(() => {
    setSlots(getAllSaveSlots());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { slots, refresh };
}
