"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { WifiOff, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

// ── Types ──
interface PendingReport {
  id: string;
  extractedData: Record<string, unknown>;
  timestamp: number;
  retryCount: number;
}

const QUEUE_KEY = "flockmind_offline_queue";

// ── Helpers ──
function getQueue(): PendingReport[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setQueue(queue: PendingReport[]) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function addToOfflineQueue(extractedData: Record<string, unknown>) {
  const queue = getQueue();
  queue.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    extractedData,
    timestamp: Date.now(),
    retryCount: 0,
  });
  setQueue(queue);
  // Dispatch event so banner component reacts
  window.dispatchEvent(new Event("offline-queue-updated"));
}

export function getOfflineQueueCount(): number {
  return getQueue().length;
}

// ── Component ──
export default function OfflineSyncBanner() {
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<"success" | "error" | null>(null);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshCount = useCallback(() => {
    setPendingCount(getQueue().length);
  }, []);

  // ── Listen for queue changes ──
  useEffect(() => {
    refreshCount();
    const handler = () => refreshCount();
    window.addEventListener("offline-queue-updated", handler);
    window.addEventListener("online", handler);
    return () => {
      window.removeEventListener("offline-queue-updated", handler);
      window.removeEventListener("online", handler);
    };
  }, [refreshCount]);

  // ── Auto-sync when online ──
  useEffect(() => {
    const trySync = async () => {
      const queue = getQueue();
      if (queue.length === 0 || isSyncing || !navigator.onLine) return;

      setIsSyncing(true);
      setSyncResult(null);
      const failed: PendingReport[] = [];

      for (const item of queue) {
        try {
          const res = await fetch("/api/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ extractedData: item.extractedData }),
          });

          if (!res.ok) {
            failed.push({ ...item, retryCount: item.retryCount + 1 });
          }
        } catch {
          // Network error — keep in queue
          failed.push({ ...item, retryCount: item.retryCount + 1 });
        }
      }

      setQueue(failed);
      refreshCount();
      setIsSyncing(false);

      if (failed.length === 0 && queue.length > 0) {
        setSyncResult("success");
        setTimeout(() => setSyncResult(null), 3000);
      } else if (failed.length > 0) {
        setSyncResult("error");
        setTimeout(() => setSyncResult(null), 4000);
      }
    };

    // Try immediately
    trySync();

    // Then try every 30 seconds
    syncIntervalRef.current = setInterval(trySync, 30000);

    // Also try on network reconnect
    const onlineHandler = () => trySync();
    window.addEventListener("online", onlineHandler);

    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
      window.removeEventListener("online", onlineHandler);
    };
  }, [isSyncing, refreshCount]);

  // Don't render if nothing pending and no result to show
  if (pendingCount === 0 && !syncResult && !isSyncing) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] px-4 pt-2 pointer-events-none">
      <div
        className="max-w-md mx-auto rounded-xl px-4 py-3 flex items-center gap-3 pointer-events-auto transition-all duration-500"
        style={{
          background: syncResult === "success"
            ? "rgba(34,197,94,0.15)"
            : syncResult === "error"
              ? "rgba(239,68,68,0.15)"
              : "rgba(251,146,60,0.15)",
          border: syncResult === "success"
            ? "1px solid rgba(34,197,94,0.3)"
            : syncResult === "error"
              ? "1px solid rgba(239,68,68,0.3)"
              : "1px solid rgba(251,146,60,0.3)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Icon */}
        {isSyncing ? (
          <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
        ) : syncResult === "success" ? (
          <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
        ) : syncResult === "error" ? (
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
        ) : (
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
        )}

        {/* Message */}
        <p className="text-xs font-medium flex-1" style={{
          color: syncResult === "success" ? "#86efac"
            : syncResult === "error" ? "#fca5a5"
              : "#fcd34d"
        }}>
          {isSyncing
            ? "Mengirim laporan tertunda..."
            : syncResult === "success"
              ? "Semua laporan tertunda berhasil dikirim! ✓"
              : syncResult === "error"
                ? `${pendingCount} laporan gagal dikirim. Akan retry otomatis.`
                : `${pendingCount} laporan menunggu koneksi internet.`
          }
        </p>
      </div>
    </div>
  );
}
