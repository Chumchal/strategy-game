"use client";

import { useEffect, useCallback } from "react";
import { Button } from "@/shared/ui/Button";

interface ConfirmModalProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({ message, onConfirm, onCancel }: ConfirmModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    },
    [onCancel]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-sm bg-roman-dark-lighter border-2 border-roman-stone-dark p-8 flex flex-col gap-6">
        <p className="text-roman-stone text-center text-lg">{message}</p>
        <div className="flex flex-col gap-3">
          <Button variant="primary" onClick={onConfirm}>
            {"Ano, začít znovu"}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {"Zrušit"}
          </Button>
        </div>
      </div>
    </div>
  );
}
