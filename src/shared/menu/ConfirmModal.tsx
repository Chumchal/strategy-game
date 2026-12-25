"use client";

import { useEscapeKey } from "@/core/hooks/useEscapeKey";
import { Button } from "@/shared/ui/Button";

interface ConfirmModalProps {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  message,
  confirmLabel = "Ano, začít znovu",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEscapeKey(onCancel);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="bg-roman-dark-lighter border-roman-stone-dark flex w-full max-w-sm flex-col gap-6 border-2 p-8">
        <p className="text-roman-stone text-center text-lg">{message}</p>
        <div className="flex flex-col gap-3">
          <Button variant="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {"Zrušit"}
          </Button>
        </div>
      </div>
    </div>
  );
}
