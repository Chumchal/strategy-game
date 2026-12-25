"use client";

import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { useSettings } from "@/core/contexts/SettingsContext";
import { RadioGroup } from "@/shared/ui/RadioGroup";
import { Slider } from "@/shared/ui/Slider";
import { ToggleSwitch } from "@/shared/ui/ToggleSwitch";
import { Button } from "@/shared/ui/Button";
import { ATTACK_LEVELS } from "@/config/military";
import type { AttackLevel, GameSpeed } from "@/core/types/settings";

const SPEED_OPTIONS: { label: string; value: GameSpeed }[] = [
  { label: "1x", value: 1 },
  { label: "2x", value: 2 },
  { label: "3x", value: 3 },
];

const ATTACK_LEVEL_ORDER: AttackLevel[] = ["off", "low", "normal", "high"];
const ATTACK_OPTIONS = ATTACK_LEVEL_ORDER.map((value) => ({
  label: ATTACK_LEVELS[value].label,
  value,
}));

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, updateSettings } = useSettings();
  const attackLevel = settings.attackLevel ?? (settings.attacksDisabled ? "off" : "normal");

  useEscapeKey(onClose);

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
      <div className="bg-roman-dark-lighter border-roman-stone-dark flex w-full max-w-md flex-col gap-6 border-2 p-8">
        <h2 className="text-roman-gold text-center text-2xl font-semibold tracking-wide">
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

        <div className="flex flex-col gap-1">
          <RadioGroup
            label="Útoky na sídla"
            options={ATTACK_OPTIONS}
            value={attackLevel}
            onChange={(v) => updateSettings({ attackLevel: v })}
          />
          <p className="text-roman-stone/50 text-xs">{ATTACK_LEVELS[attackLevel].description}</p>
        </div>

        <div className="flex flex-col gap-1">
          <ToggleSwitch
            label={"Přesouvání sídel"}
            checked={settings.settlementMovingEnabled ?? false}
            onChange={(checked) => updateSettings({ settlementMovingEnabled: checked })}
          />
          <p className="text-roman-stone/50 text-xs">
            Založená sídla půjde na mapě zdarma přesunout; cesty, které do nich vedou, zaniknou.
          </p>
        </div>

        <div className="mt-2 flex justify-center">
          <Button variant="secondary" onClick={onClose}>
            {"Zpět"}
          </Button>
        </div>
      </div>
    </div>
  );
}
