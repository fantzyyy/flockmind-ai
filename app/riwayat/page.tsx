"use client";

import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { RefreshCw, AlertTriangle, CheckCircle2, Calendar, ChevronDown, ChevronUp } from "lucide-react";

interface DailyLog {
  id: string;
  created_at: string;
  blok_kandang: string;
  umur_minggu: number;
  konsumsi_pakan_kg: number;
  mortalitas_ekor: number;
  suhu_kandang_c: number;
  status_vaksin_obat: string | null;
  gejala_klinis: string | null;
  status_anomali: boolean;
}

export default function RiwayatPage() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: supabaseError } = await supabase
        .from("pullet_daily_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (supabaseError) throw supabaseError;
      if (data) setLogs(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gagal mengambil data";
      console.error("Error fetching logs:", err);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Group logs by date
  const groupedLogs: Record<string, DailyLog[]> = {};
  logs.forEach((log) => {
    const dateKey = new Date(log.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    if (!groupedLogs[dateKey]) groupedLogs[dateKey] = [];
    groupedLogs[dateKey].push(log);
  });

  return (
    <div className="min-h-screen bg-[#001F3F] text-white relative overflow-hidden font-sans" style={{ paddingBottom: 80 }}>
      {/* ── Ambient Glow ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute rounded-full" style={{ top: "-10%", right: "-10%", width: 400, height: 400, background: "radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)", filter: "blur(100px)" }} />
        <div className="absolute rounded-full" style={{ bottom: "-8%", left: "-15%", width: 350, height: 350, background: "radial-gradient(circle, rgba(0,229,255,0.08) 0%, transparent 70%)", filter: "blur(90px)" }} />
      </div>

      {/* ── Header ── */}
      <div className="relative z-10 px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_flockmind.png" alt="Logo" className="w-8 h-8 rounded-lg object-contain" style={{ filter: "drop-shadow(0 0 6px rgba(0,229,255,0.4))" }} />
            <h1 className="text-xl font-extrabold tracking-tight" style={{ background: "linear-gradient(135deg, #ffffff 30%, #00E5FF 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Riwayat Laporan
            </h1>
          </div>
          <button
            onClick={fetchLogs}
            disabled={isLoading}
            className="p-2.5 rounded-xl transition-all"
            style={{ background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.2)" }}
          >
            <RefreshCw className={`w-4 h-4 text-[#00E5FF] ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
        <p className="text-white/40 text-sm">Semua laporan yang telah disimpan ke database.</p>
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 px-6 space-y-5 pb-6">
        {/* Error */}
        {error && (
          <div className="p-3 rounded-xl flex items-center gap-2" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-xs text-red-300">{error}</p>
          </div>
        )}

        {/* Loading */}
        {isLoading && logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-[#00E5FF] mb-3" />
            <p className="text-sm text-white/40">Memuat riwayat...</p>
          </div>
        )}

        {/* Empty */}
        {!isLoading && logs.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Calendar className="w-12 h-12 text-white/15 mb-3" />
            <p className="text-sm text-white/30">Belum ada laporan yang tersimpan.</p>
            <p className="text-xs text-white/20 mt-1">Kirimkan laporan pertama dari halaman Input.</p>
          </div>
        )}

        {/* Grouped Logs */}
        {Object.entries(groupedLogs).map(([dateLabel, dateLogs]) => (
          <div key={dateLabel}>
            {/* Date header */}
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-3.5 h-3.5 text-[#00E5FF]/50" />
              <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">{dateLabel}</h3>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
              <span className="text-[10px] text-white/20 font-mono">{dateLogs.length} laporan</span>
            </div>

            {/* Log cards */}
            <div className="space-y-2.5">
              {dateLogs.map((log) => {
                const isExpanded = expandedId === log.id;
                const time = new Date(log.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

                return (
                  <div
                    key={log.id}
                    className="rounded-xl overflow-hidden transition-all duration-300"
                    style={{
                      background: log.status_anomali
                        ? "linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(20,5,10,0.85) 100%)"
                        : "rgba(0, 20, 45, 0.85)",
                      border: log.status_anomali
                        ? "1px solid rgba(239,68,68,0.2)"
                        : "1px solid rgba(255,255,255,0.06)",
                      backdropFilter: "blur(16px)",
                    }}
                  >
                    {/* Card Header (always visible) */}
                    <button
                      onClick={() => toggleExpand(log.id)}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-sm" style={{ color: "#b0ecff" }}>
                            {log.blok_kandang}
                          </span>
                          {log.status_anomali ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase" style={{ background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.25)" }}>
                              <AlertTriangle className="w-2.5 h-2.5" /> Anomali
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase" style={{ background: "rgba(34,197,94,0.1)", color: "#86efac", border: "1px solid rgba(34,197,94,0.2)" }}>
                              <CheckCircle2 className="w-2.5 h-2.5" /> Normal
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-white/35">
                          <span>{time}</span>
                          <span>•</span>
                          <span>{log.umur_minggu} mgg</span>
                          <span>•</span>
                          <span>{log.konsumsi_pakan_kg} kg</span>
                          <span>•</span>
                          <span>{log.suhu_kandang_c}°C</span>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-white/25 shrink-0 ml-2" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-white/25 shrink-0 ml-2" />
                      )}
                    </button>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                        <DetailRow label="Umur Ayam" value={`${log.umur_minggu} minggu`} />
                        <DetailRow label="Konsumsi Pakan" value={`${log.konsumsi_pakan_kg} kg`} />
                        <DetailRow label="Mortalitas" value={`${log.mortalitas_ekor} ekor`} warn={log.mortalitas_ekor > 2} />
                        <DetailRow label="Suhu Kandang" value={`${log.suhu_kandang_c} °C`} warn={log.suhu_kandang_c < 26 || log.suhu_kandang_c > 30} />
                        {log.status_vaksin_obat && <DetailRow label="Vaksin/Obat" value={log.status_vaksin_obat} />}
                        {log.gejala_klinis && <DetailRow label="Gejala Klinis" value={log.gejala_klinis} warn />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DetailRow({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[11px] text-white/35">{label}</span>
      <span className="text-xs font-medium" style={{ color: warn ? "#fca5a5" : "rgba(255,255,255,0.65)" }}>
        {value}
      </span>
    </div>
  );
}
