"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/core/contexts/SettingsContext";
import { useGame } from "@/core/contexts/GameContext";
import { Button } from "@/shared/ui/Button";
import { TextInput } from "@/shared/ui/TextInput";
import { SettingsPanel } from "@/shared/menu/SettingsPanel";
import { ConfirmModal } from "@/shared/menu/ConfirmModal";
import { SavesDialog } from "@/features/saves";
import type { SaveSlotId } from "@/features/saves";

export function MainMenu() {
  const { player, updatePlayer } = useSettings();
  const { hasActiveGame, startNewGame, resetGame, saveGame, loadSave, deleteSave } = useGame();
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savesOpen, setSavesOpen] = useState(false);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  const handleNewGame = () => {
    if (hasActiveGame) {
      setConfirmOpen(true);
    } else {
      startNewGame(player.name);
      router.push("/game");
    }
  };

  const handleConfirmReset = () => {
    resetGame();
    startNewGame(player.name);
    router.push("/game");
  };

  const handleContinue = () => {
    router.push("/game");
  };

  const handleLoadSave = (slotId: SaveSlotId) => {
    loadSave(slotId);
    setSavesOpen(false);
    router.push("/game");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 p-8">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-5xl font-bold text-roman-gold tracking-[0.3em] uppercase">
          Roma Aeterna
        </h1>
        <p className="text-roman-stone text-lg italic">
          {"Buduj své impérium, římský občane"}
        </p>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-4">
        <TextInput
          label={"Jméno hráče"}
          value={player.name}
          placeholder={"Tvoje jméno..."}
          onChange={(name) => updatePlayer({ name })}
        />

        <div className="flex flex-col gap-3 mt-4">
          <Button variant="primary" onClick={handleNewGame}>
            {"Nová hra"}
          </Button>

          <Button
            variant="primary"
            disabled={!mounted || !hasActiveGame}
            onClick={handleContinue}
          >
            {"Pokračovat"}
          </Button>

          <Button
            variant="primary"
            onClick={() => setSavesOpen(true)}
          >
            {"Uložené hry"}
          </Button>

          <Button
            variant="primary"
            onClick={() => setSettingsOpen(true)}
          >
            {"Nastavení"}
          </Button>
        </div>
      </div>

      {savesOpen && (
        <SavesDialog
          hasActiveGame={hasActiveGame}
          onClose={() => setSavesOpen(false)}
          onSave={(id) => { saveGame(id); }}
          onLoad={handleLoadSave}
          onDelete={(id) => { deleteSave(id); }}
        />
      )}

      {settingsOpen && (
        <SettingsPanel onClose={() => setSettingsOpen(false)} />
      )}

      {confirmOpen && (
        <ConfirmModal
          message={"Hra již probíhá. Chceš začít znovu a ztratit veškerý postup?"}
          onConfirm={handleConfirmReset}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}
