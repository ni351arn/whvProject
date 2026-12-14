"use client";

import { CheckCircle2, Info, X } from "lucide-react";

interface ToastProps {
  message: string;
  tone?: "success" | "info";
  onClose: () => void;
}

export function Toast({ message, tone = "success", onClose }: ToastProps) {
  const Icon = tone === "success" ? CheckCircle2 : Info;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] left-1/2 z-[110] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-elevated motion-safe:animate-[fade-slide-in_180ms_ease-out_both]"
    >
      <Icon className={tone === "success" ? "size-4 shrink-0 text-success" : "size-4 shrink-0 text-primary"} />
      <span className="flex-1">{message}</span>
      <button type="button" aria-label="Close notification" onClick={onClose} className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent">
        <X className="size-4" />
      </button>
    </div>
  );
}
