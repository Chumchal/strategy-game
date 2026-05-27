"use client";

import { useEffect, useCallback } from "react";
import { useSettings } from "@/core/contexts/SettingsContext";
import { RadioGroup } from "@/shared/ui/RadioGroup";
import { Slider } from "@/shared/ui/Slider";
import { ToggleSwitch } from "@/shared/ui/ToggleSwitch";
import { Button } from "@/shared/ui/Button";
import type { GameSpeed } from "@/core/types/settings";


const SPEED_OPTIONS: { label: string; value: GameSpeed }[] = [
  { label: "1x", value: 1 },
  { label: "2x", value: 2 },
  { label: "3x", value: 3 },
];

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, updateSettings } = useSettings();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleFullscreenToggle = (checked: boolean) => {
    updateSettings({ fullscreen: checked });
    try {
      if (checked) {
        document.documentElement.requestFullscreen();
      } else if (document.fullscreenElement) {
        document.exitFullscreen();
      }
    } catch {
      // Fullscreen API not available
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-roman-dark-lighter border-2 border-roman-stone-dark p-8 flex flex-col gap-6">
        <h2 className="text-2xl font-semibold text-roman-gold tracking-wide text-center">
          {"Nastavení"}
        </h2>

        <RadioGroup
          label="Rychlost hry"
          options={SPEED_OPTIONS}
          value={settings.gameSpeed}
          onChange={(v) => updateSettings({ gameSpeed: v })}
        />

        <Slider
          label="Hlasitost hudby"
          value={settings.musicVolume}
          onChange={(v) => updateSettings({ musicVolume: v })}
        />

        <Slider
          label={"Hlasitost efektů"}
          value={settings.sfxVolume}
          onChange={(v) => updateSettings({ sfxVolume: v })}
        />

        <ToggleSwitch
          label={"Celá obrazovka"}
          checked={settings.fullscreen}
          onChange={handleFullscreenToggle}
        />

        <ToggleSwitch
          label={"Světlý mód"}
          checked={settings.theme === "light"}
          onChange={(checked) => updateSettings({ theme: checked ? "light" : "dark" })}
        />

        <div className="mt-2 flex justify-center">
          <Button variant="secondary" onClick={onClose}>
            {"Zpět"}
          </Button>
        </div>
      </div>
    </div>
  );
}
