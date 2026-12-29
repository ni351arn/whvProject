"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function OfflineIndicator() {
  // The server snapshot is "online", so hydration matches; the real value follows right after.
  const isOffline = useSyncExternalStore(subscribe, () => !navigator.onLine, () => false);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="fixed left-1/2 top-[calc(0.75rem+env(safe-area-inset-top))] z-[70] flex w-[calc(100%-5.5rem)] max-w-md -translate-x-1/2 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-card px-3 py-2 text-center text-xs font-medium text-destructive shadow-elevated backdrop-blur-xl motion-safe:animate-[fade-slide-in_180ms_ease-out_both]"
    >
      <WifiOff className="size-3.5 shrink-0" />
      <span>Offline — changes will save locally.</span>
    </div>
  );
}
