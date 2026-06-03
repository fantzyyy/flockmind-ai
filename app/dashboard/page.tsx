"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import {
  RefreshCw, AlertTriangle, Activity, Thermometer,
  Package, Skull, Feather, Sun, Moon, Filter, Download,
} from "lucide-react";
import { Urbanist } from "next/font/google";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from "recharts";

const urbanist = Urbanist({ subsets: ["latin"] });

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

// ── Theme Definitions ────────────────────────────────────────────────
const themes = {
  dark: {
    bg: "#001F3F",
    cardBg: "rgba(0, 20, 45, 0.85)",
    cardAlertBg: "rgba(20, 5, 10, 0.85)",
    cardBorder: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(0,229,255,0.08) 50%, rgba(255,255,255,0.03) 100%)",
    tableBg: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(0,229,255,0.03) 50%, rgba(255,255,255,0.02) 100%)",
    tableBorder: "1px solid rgba(255,255,255,0.08)",
    tableHeaderBorder: "1px solid rgba(255,255,255,0.06)",
    headerBorder: "1px solid rgba(0,229,255,0.1)",
    titleGradient: "linear-gradient(135deg, #ffffff 30%, #00E5FF 100%)",
    titleColor: "#ffffff",
    subtitleColor: "rgba(255,255,255,0.35)",
    tableTitle: "linear-gradient(90deg, #ffffff 0%, #b0ecff 100%)",
    tableTitleColor: "#ffffff",
    useGradientText: true,
    thColor: "rgba(0,229,255,0.45)",
    tdColor: "rgba(255,255,255,0.6)",
    tdBold: "#b0ecff",
    tdMuted: "rgba(255,255,255,0.5)",
    tdValue: "rgba(255,255,255,0.7)",
    emptyColor: "rgba(255,255,255,0.3)",
    metricLabel: "rgba(255,255,255,0.4)",
    metricValue: "#ffffff",
    rowStripe: "rgba(255,255,255,0.015)",
    rowHover: "rgba(0,229,255,0.04)",
    rowAnomaliBg: "rgba(239,68,68,0.06)",
    rowAnomaliHover: "rgba(239,68,68,0.1)",
    rowBorder: "1px solid rgba(255,255,255,0.04)",
    refreshBg: "rgba(0,229,255,0.08)",
    refreshBorder: "1px solid rgba(0,229,255,0.2)",
    refreshColor: "#00E5FF",
    badgeBg: "rgba(0,229,255,0.1)",
    badgeBorder: "1px solid rgba(0,229,255,0.2)",
    badgeColor: "#00E5FF",
    normalBg: "rgba(34,197,94,0.12)",
    normalColor: "#86efac",
    normalBorder: "1px solid rgba(34,197,94,0.2)",
    anomaliBg: "rgba(239,68,68,0.15)",
    anomaliColor: "#fca5a5",
    anomaliBorder: "1px solid rgba(239,68,68,0.25)",
    gejalaColor: "#fca5a5",
    vaksinColor: "#93c5fd",
    dashColor: "rgba(255,255,255,0.2)",
    alertBg: "linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.04) 100%)",
    alertBorder: "1px solid rgba(239, 68, 68, 0.25)",
    alertLeftBorder: "3px solid rgba(239, 68, 68, 0.7)",
    alertIconBg: "rgba(239,68,68,0.15)",
    alertTitle: "#fca5a5",
    alertText: "rgba(252, 165, 165, 0.8)",
    errorBg: "rgba(239, 68, 68, 0.1)",
    errorBorder: "1px solid rgba(239, 68, 68, 0.3)",
    errorText: "#fca5a5",
    footerColor: "rgba(255,255,255,0.15)",
    orbA: "rgba(0,229,255,0.15)",
    orbB: "rgba(0,229,255,0.1)",
    orbC: "rgba(0,229,255,0.04)",
    logoFilter: "drop-shadow(0 0 8px rgba(0,229,255,0.4))",
    toggleBg: "rgba(0,229,255,0.08)",
    toggleBorder: "1px solid rgba(0,229,255,0.2)",
    toggleColor: "#00E5FF",
    cardGlow: 0.15,
    chartGrid: "rgba(255,255,255,0.06)",
    chartText: "rgba(255,255,255,0.4)",
    chartLine: "#00E5FF",
    chartBar: "rgba(0,229,255,0.6)",
    chartAreaFill: "rgba(0,229,255,0.08)",
    chartMortality: "#f87171",
    chartMortalityFill: "rgba(248,113,113,0.08)",
    chartTemp: "#fb923c",
    chartTempFill: "rgba(251,146,60,0.08)",
    filterBg: "rgba(255,255,255,0.04)",
    filterBorder: "1px solid rgba(255,255,255,0.08)",
    filterColor: "rgba(255,255,255,0.6)",
    filterActiveBg: "rgba(0,229,255,0.1)",
    filterActiveBorder: "1px solid rgba(0,229,255,0.3)",
    filterActiveColor: "#00E5FF",
    chartTooltipBg: "rgba(0, 20, 45, 0.95)",
    chartTooltipBorder: "1px solid rgba(0,229,255,0.2)",
    chartTooltipColor: "#fff",
  },
  light: {
    bg: "#F0F4F8",
    cardBg: "rgba(255, 255, 255, 0.9)",
    cardAlertBg: "rgba(255, 245, 245, 0.95)",
    cardBorder: "linear-gradient(135deg, rgba(0,31,63,0.08) 0%, rgba(0,180,220,0.12) 50%, rgba(0,31,63,0.04) 100%)",
    tableBg: "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(240,248,255,0.9) 100%)",
    tableBorder: "1px solid rgba(0,31,63,0.08)",
    tableHeaderBorder: "1px solid rgba(0,31,63,0.06)",
    headerBorder: "1px solid rgba(0,31,63,0.08)",
    titleGradient: "linear-gradient(135deg, #002D56 20%, #0097D4 100%)",
    titleColor: "#001F3F",
    subtitleColor: "#555555",
    tableTitle: "linear-gradient(90deg, #002D56 0%, #0097D4 100%)",
    tableTitleColor: "#1a1a1a",
    useGradientText: false,
    thColor: "#666666",
    tdColor: "#333333",
    tdBold: "#111111",
    tdMuted: "#555555",
    tdValue: "#222222",
    emptyColor: "#999999",
    metricLabel: "#555555",
    metricValue: "#111111",
    rowStripe: "rgba(0,31,63,0.02)",
    rowHover: "rgba(0,180,220,0.06)",
    rowAnomaliBg: "rgba(239,68,68,0.04)",
    rowAnomaliHover: "rgba(239,68,68,0.08)",
    rowBorder: "1px solid rgba(0,31,63,0.04)",
    refreshBg: "rgba(0,0,0,0.04)",
    refreshBorder: "1px solid rgba(0,0,0,0.15)",
    refreshColor: "#222222",
    badgeBg: "rgba(0,0,0,0.06)",
    badgeBorder: "1px solid rgba(0,0,0,0.12)",
    badgeColor: "#333333",
    normalBg: "rgba(34,197,94,0.08)",
    normalColor: "#16a34a",
    normalBorder: "1px solid rgba(34,197,94,0.15)",
    anomaliBg: "rgba(239,68,68,0.08)",
    anomaliColor: "#dc2626",
    anomaliBorder: "1px solid rgba(239,68,68,0.15)",
    gejalaColor: "#dc2626",
    vaksinColor: "#1e40af",
    dashColor: "#cccccc",
    alertBg: "linear-gradient(135deg, rgba(239,68,68,0.06) 0%, rgba(239,68,68,0.02) 100%)",
    alertBorder: "1px solid rgba(239, 68, 68, 0.15)",
    alertLeftBorder: "3px solid rgba(239, 68, 68, 0.6)",
    alertIconBg: "rgba(239,68,68,0.08)",
    alertTitle: "#b91c1c",
    alertText: "rgba(185, 28, 28, 0.7)",
    errorBg: "rgba(239, 68, 68, 0.06)",
    errorBorder: "1px solid rgba(239, 68, 68, 0.2)",
    errorText: "#b91c1c",
    footerColor: "#aaaaaa",
    orbA: "rgba(0,180,220,0.08)",
    orbB: "rgba(0,180,220,0.06)",
    orbC: "rgba(0,180,220,0.03)",
    logoFilter: "drop-shadow(0 0 6px rgba(0,0,0,0.15))",
    toggleBg: "rgba(0,0,0,0.05)",
    toggleBorder: "1px solid rgba(0,0,0,0.12)",
    toggleColor: "#001F3F",
    cardGlow: 0.08,
    chartGrid: "rgba(0,0,0,0.06)",
    chartText: "rgba(0,0,0,0.4)",
    chartLine: "#0097D4",
    chartBar: "rgba(0,151,212,0.6)",
    chartAreaFill: "rgba(0,151,212,0.08)",
    chartMortality: "#dc2626",
    chartMortalityFill: "rgba(220,38,38,0.06)",
    chartTemp: "#ea580c",
    chartTempFill: "rgba(234,88,12,0.06)",
    filterBg: "rgba(0,0,0,0.03)",
    filterBorder: "1px solid rgba(0,0,0,0.08)",
    filterColor: "#555555",
    filterActiveBg: "rgba(0,151,212,0.08)",
    filterActiveBorder: "1px solid rgba(0,151,212,0.3)",
    filterActiveColor: "#0077B6",
    chartTooltipBg: "rgba(255,255,255,0.97)",
    chartTooltipBorder: "1px solid rgba(0,0,0,0.1)",
    chartTooltipColor: "#111",
  },
};

const THEME_KEY = "flockmind_dashboard_theme";

export default function DashboardPage() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [filterKandang, setFilterKandang] = useState<string>("all");
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 50;

  const [metrics, setMetrics] = useState({
    totalPakan: 0, totalKematian: 0, rataSuhu: 0, totalAnomali: 0,
  });

  const t = isDark ? themes.dark : themes.light;

  // ── Load theme preference ──
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved !== null) setIsDark(saved === "dark");
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  };

  const calculateMetrics = (data: DailyLog[]) => {
    let totalPakan = 0, totalKematian = 0, totalSuhu = 0, totalAnomali = 0;
    data.forEach((log) => {
      totalPakan += Number(log.konsumsi_pakan_kg) || 0;
      totalKematian += Number(log.mortalitas_ekor) || 0;
      totalSuhu += Number(log.suhu_kandang_c) || 0;
      if (log.status_anomali) totalAnomali += 1;
    });
    setMetrics({ totalPakan, totalKematian, rataSuhu: data.length > 0 ? totalSuhu / data.length : 0, totalAnomali });
  };

  // ── Export CSV ──
  const exportCSV = () => {
    if (filteredLogs.length === 0) return;
    const headers = ["Tanggal", "Blok Kandang", "Umur (minggu)", "Pakan (kg)", "Mortalitas (ekor)", "Suhu (°C)", "Vaksin/Obat", "Gejala Klinis", "Status Anomali"];
    const rows = filteredLogs.map(log => [
      new Date(log.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      log.blok_kandang,
      log.umur_minggu,
      log.konsumsi_pakan_kg,
      log.mortalitas_ekor,
      log.suhu_kandang_c,
      log.status_vaksin_obat || "-",
      log.gejala_klinis || "-",
      log.status_anomali ? "ANOMALI" : "NORMAL",
    ]);
    const csvContent = "\uFEFF" + [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const dateStr = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-");
    link.download = `flockmind_laporan_${filterKandang === "all" ? "semua" : filterKandang}_${dateStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: supabaseError } = await supabase
        .from("pullet_daily_logs").select("*").order("created_at", { ascending: false }).limit(200);
      if (supabaseError) throw supabaseError;
      if (data) { setLogs(data); calculateMetrics(data); }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gagal mengambil data dari Supabase";
      console.error("Error fetching logs:", err);
      setError(message);
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // ── Derived data ──
  const kandangList = useMemo(() => {
    const set = new Set(logs.map(l => l.blok_kandang));
    return Array.from(set).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (filterKandang === "all") return logs;
    return logs.filter(l => l.blok_kandang === filterKandang);
  }, [logs, filterKandang]);

  const paginatedLogs = useMemo(() => {
    const start = page * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, page]);

  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE);

  // ── Chart data (chronological, last 30 entries) ──
  const chartData = useMemo(() => {
    const source = filterKandang === "all" ? logs : logs.filter(l => l.blok_kandang === filterKandang);
    return source.slice(0, 30).reverse().map(log => ({
      date: new Date(log.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      pakan: log.konsumsi_pakan_kg,
      mortalitas: log.mortalitas_ekor,
      suhu: log.suhu_kandang_c,
    }));
  }, [logs, filterKandang]);

  if (isLoading && logs.length === 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${urbanist.className}`}
        style={{ background: t.bg, transition: "background 0.5s ease" }}>
        <div className="relative">
          <div className="absolute -inset-4 rounded-full"
            style={{ background: `radial-gradient(circle, ${t.orbA} 0%, transparent 70%)`, animation: "pulse 2s ease-in-out infinite" }} />
          <RefreshCw className="w-10 h-10 animate-spin relative z-10" style={{ color: t.refreshColor }} />
        </div>
        <h2 className="text-xl font-bold mt-6 tracking-tight"
          style={t.useGradientText
            ? { background: t.titleGradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }
            : { color: t.titleColor }
          }>
          Memuat Command Center...
        </h2>
        <style jsx>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.3)} }`}</style>
      </div>
    );
  }

  const hasRecentAnomaly = logs.some((log) => log.status_anomali);

  return (
    <div className={`min-h-screen relative overflow-hidden ${urbanist.className}`}
      style={{ background: t.bg, transition: "background 0.5s ease", paddingBottom: 80 }}>

      {/* ── Ambient Glow Orbs ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ transition: "opacity 0.5s ease" }}>
        <div className="absolute rounded-full" style={{ top: "-8%", right: "-5%", width: 500, height: 500, background: `radial-gradient(circle, ${t.orbA} 0%, transparent 70%)`, filter: "blur(100px)" }} />
        <div className="absolute rounded-full" style={{ bottom: "-5%", left: "-10%", width: 450, height: 450, background: `radial-gradient(circle, ${t.orbB} 0%, transparent 70%)`, filter: "blur(100px)" }} />
        <div className="absolute rounded-full" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 600, height: 600, background: `radial-gradient(circle, ${t.orbC} 0%, transparent 70%)`, filter: "blur(80px)" }} />
      </div>

      {/* ── Main Content ── */}
      <div className="relative z-10 p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* ══ Header ══ */}
          <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 pb-6"
            style={{ borderBottom: t.headerBorder, transition: "border-color 0.5s ease" }}>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo_flockmind.png" alt="Flockmind Logo"
                className="w-10 h-10 rounded-xl object-contain hidden md:block"
                style={{ filter: t.logoFilter, transition: "filter 0.5s ease" }} />
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight"
                  style={t.useGradientText
                    ? { background: t.titleGradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }
                    : { color: t.titleColor }
                  }>
                  Command Center
                </h1>
                <p className="text-sm font-medium mt-0.5" style={{ color: t.subtitleColor, transition: "color 0.5s ease" }}>
                  Pemantauan dan Analisis Kandang Real-time
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all duration-500"
                style={{ background: t.toggleBg, border: t.toggleBorder, color: t.toggleColor }}>
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
              </button>
              <button onClick={fetchLogs} disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-500 disabled:opacity-40"
                style={{ background: t.refreshBg, border: t.refreshBorder, color: t.refreshColor }}>
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                <span>{isLoading ? "Menyegarkan..." : "Segarkan Data"}</span>
              </button>
            </div>
          </header>

          {/* ══ Error Banner ══ */}
          {error && (
            <div className="p-4 rounded-xl flex items-center gap-3"
              style={{ background: t.errorBg, border: t.errorBorder }}>
              <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: t.errorText }} />
              <p className="font-semibold text-sm" style={{ color: t.errorText }}>{error}</p>
            </div>
          )}

          {/* ══ Anomaly Alert ══ */}
          {hasRecentAnomaly && (
            <div className="p-5 rounded-2xl flex items-start gap-4"
              style={{ background: t.alertBg, border: t.alertBorder, borderLeft: t.alertLeftBorder, transition: "all 0.5s ease" }}>
              <div className="p-2 rounded-lg flex-shrink-0" style={{ background: t.alertIconBg }}>
                <AlertTriangle className="w-5 h-5" style={{ color: t.alertTitle }} />
              </div>
              <div>
                <h3 className="font-bold text-base" style={{ color: t.alertTitle }}>Peringatan Kritis!</h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: t.alertText }}>
                  Terdapat laporan anomali (suhu ekstrem, mortalitas tinggi, atau gejala klinis) pada riwayat kandang.
                </p>
              </div>
            </div>
          )}

          {/* ══ Filter Bar ══ */}
          {kandangList.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4" style={{ color: t.subtitleColor }} />
              <button
                onClick={() => { setFilterKandang("all"); setPage(0); }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={filterKandang === "all" ? { background: t.filterActiveBg, border: t.filterActiveBorder, color: t.filterActiveColor } : { background: t.filterBg, border: t.filterBorder, color: t.filterColor }}
              >Semua</button>
              {kandangList.map(k => (
                <button key={k}
                  onClick={() => { setFilterKandang(k); setPage(0); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={filterKandang === k ? { background: t.filterActiveBg, border: t.filterActiveBorder, color: t.filterActiveColor } : { background: t.filterBg, border: t.filterBorder, color: t.filterColor }}
                >{k}</button>
              ))}
            </div>
          )}

          {/* ══ Metric Cards ══ */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard t={t} title="Total Konsumsi Pakan" value={`${metrics.totalPakan.toLocaleString()} kg`}
              icon={<Package className="w-5 h-5" />} accentColor="59, 130, 246" />
            <MetricCard t={t} title="Total Kematian" value={`${metrics.totalKematian.toLocaleString()} ekor`}
              icon={<Skull className="w-5 h-5" />} accentColor="245, 158, 11" />
            <MetricCard t={t} title="Rata-rata Suhu" value={`${metrics.rataSuhu.toFixed(1)} °C`}
              icon={<Thermometer className="w-5 h-5" />} accentColor="249, 115, 22" />
            <MetricCard t={t} title="Total Anomali" value={metrics.totalAnomali.toString()}
              icon={<Activity className="w-5 h-5" />}
              accentColor={metrics.totalAnomali > 0 ? "239, 68, 68" : "34, 197, 94"}
              isAlert={metrics.totalAnomali > 0} />
          </div>

          {/* ══ Charts Section ══ */}
          {chartData.length > 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Feed Consumption Chart */}
              <ChartCard t={t} title="Tren Konsumsi Pakan (kg)">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} width={35} />
                    <Tooltip contentStyle={{ background: t.chartTooltipBg, border: t.chartTooltipBorder, borderRadius: 12, color: t.chartTooltipColor, fontSize: 12 }} />
                    <Bar dataKey="pakan" fill={t.chartBar} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Mortality Trend Chart */}
              <ChartCard t={t} title="Tren Mortalitas (ekor)">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} width={25} />
                    <Tooltip contentStyle={{ background: t.chartTooltipBg, border: t.chartTooltipBorder, borderRadius: 12, color: t.chartTooltipColor, fontSize: 12 }} />
                    <Area type="monotone" dataKey="mortalitas" stroke={t.chartMortality} fill={t.chartMortalityFill} strokeWidth={2} dot={{ r: 3, fill: t.chartMortality }} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Temperature Chart */}
              <ChartCard t={t} title="Tren Suhu Kandang (°C)">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: t.chartText }} axisLine={false} tickLine={false} width={30} domain={["dataMin - 2", "dataMax + 2"]} />
                    <Tooltip contentStyle={{ background: t.chartTooltipBg, border: t.chartTooltipBorder, borderRadius: 12, color: t.chartTooltipColor, fontSize: 12 }} />
                    {/* Safe zone reference lines rendered as a subtle band */}
                    <Line type="monotone" dataKey="suhu" stroke={t.chartTemp} strokeWidth={2.5} dot={{ r: 3, fill: t.chartTemp }} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}

          {/* ══ Data Table ══ */}
          <section className="rounded-2xl overflow-hidden" style={{ background: t.tableBg, border: t.tableBorder, transition: "all 0.5s ease" }}>
            <div className="px-6 py-5 flex justify-between items-center" style={{ borderBottom: t.tableHeaderBorder }}>
              <div className="flex items-center gap-2.5">
                <Feather className="w-5 h-5" style={{ color: isDark ? "#00E5FF" : "#0077B6" }} />
                <h2 className="text-lg font-bold"
                  style={t.useGradientText
                    ? { background: t.tableTitle, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }
                    : { color: t.tableTitleColor }
                  }>
                  Log Harian Kandang
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={exportCSV} disabled={filteredLogs.length === 0}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider transition-all disabled:opacity-30"
                  style={{ background: t.filterActiveBg, color: t.filterActiveColor, border: t.filterActiveBorder }}>
                  <Download className="w-3 h-3" />
                  Export CSV
                </button>
                <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider"
                  style={{ background: t.badgeBg, color: t.badgeColor, border: t.badgeBorder }}>
                  {filteredLogs.length} Laporan
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr style={{ borderBottom: t.tableHeaderBorder }}>
                    {["Tanggal", "Blok", "Umur", "Pakan (kg)", "Mati", "Suhu (°C)", "Gejala / Vaksin", "Status"].map((label, i) => (
                      <th key={label} className="px-4 py-3.5 whitespace-nowrap text-[11px] font-semibold tracking-[0.12em] uppercase"
                        style={{ color: t.thColor, textAlign: i >= 3 && i <= 5 ? "right" : i === 7 ? "center" : "left" }}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.length === 0 ? (
                    <tr><td colSpan={8} className="p-10 text-center font-medium" style={{ color: t.emptyColor }}>
                      Belum ada data laporan yang tersimpan.
                    </td></tr>
                  ) : paginatedLogs.map((log, idx) => (
                    <tr key={log.id} className="transition-colors duration-200"
                      style={{
                        background: log.status_anomali ? t.rowAnomaliBg : idx % 2 === 0 ? "transparent" : t.rowStripe,
                        borderBottom: t.rowBorder,
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = log.status_anomali ? t.rowAnomaliHover : t.rowHover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = log.status_anomali ? t.rowAnomaliBg : idx % 2 === 0 ? "transparent" : t.rowStripe; }}>
                      <td className="px-4 py-3.5 text-sm font-medium whitespace-nowrap" style={{ color: t.tdColor }}>
                        {new Date(log.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-sm" style={{ color: t.tdBold }}>{log.blok_kandang}</td>
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: t.tdMuted }}>{log.umur_minggu} mgg</td>
                      <td className="px-4 py-3.5 text-right text-sm font-medium" style={{ color: t.tdValue }}>{log.konsumsi_pakan_kg}</td>
                      <td className="px-4 py-3.5 text-right text-sm font-medium" style={{ color: t.tdValue }}>{log.mortalitas_ekor}</td>
                      <td className="px-4 py-3.5 text-right text-sm font-medium" style={{ color: t.tdValue }}>{log.suhu_kandang_c}</td>
                      <td className="px-4 py-3.5 text-sm max-w-[200px] truncate"
                        title={log.gejala_klinis || log.status_vaksin_obat || "-"}>
                        {log.gejala_klinis ? <span className="font-semibold" style={{ color: t.gejalaColor }}>{log.gejala_klinis}</span>
                          : log.status_vaksin_obat ? <span style={{ color: t.vaksinColor }}>{log.status_vaksin_obat}</span>
                            : <span style={{ color: t.dashColor }}>-</span>}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {log.status_anomali ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                            style={{ background: t.anomaliBg, color: t.anomaliColor, border: t.anomaliBorder }}>
                            <AlertTriangle className="w-3 h-3" /> Anomali
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                            style={{ background: t.normalBg, color: t.normalColor, border: t.normalBorder }}>
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4" style={{ borderTop: t.tableHeaderBorder }}>
                <span className="text-xs" style={{ color: t.subtitleColor }}>
                  Halaman {page + 1} dari {totalPages}
                </span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-30"
                    style={{ background: t.filterBg, border: t.filterBorder, color: t.filterColor }}>
                    ← Sebelumnya
                  </button>
                  <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-30"
                    style={{ background: t.filterBg, border: t.filterBorder, color: t.filterColor }}>
                    Selanjutnya →
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* ══ Footer ══ */}
          <div className="flex items-center justify-center pt-4 pb-2">
            <p className="text-[10px] tracking-[0.25em] uppercase" style={{ color: t.footerColor }}>Powered by Flockmind AI</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MetricCard ───────────────────────────────────────────────────────
function MetricCard({ t, title, value, icon, accentColor, isAlert = false }: {
  t: typeof themes.dark; title: string; value: string | number;
  icon: React.ReactNode; accentColor: string; isAlert?: boolean;
}) {
  return (
    <div className="relative p-[1px] rounded-2xl overflow-hidden"
      style={{
        background: isAlert
          ? `linear-gradient(135deg, rgba(${accentColor},0.3) 0%, rgba(${accentColor},0.05) 100%)`
          : t.cardBorder,
        transition: "all 0.5s ease",
      }}>
      <div className="relative p-5 rounded-[15px] flex items-start justify-between h-full overflow-hidden"
        style={{ background: isAlert ? t.cardAlertBg : t.cardBg, backdropFilter: "blur(20px)", transition: "background 0.5s ease" }}>
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, rgba(${accentColor},${t.cardGlow}) 0%, transparent 70%)`, filter: "blur(20px)" }} />
        <div className="relative z-10">
          <p className="text-xs font-semibold mb-1.5 tracking-wide" style={{ color: t.metricLabel, transition: "color 0.5s ease" }}>{title}</p>
          <h3 className="text-2xl font-black tracking-tight"
            style={{ color: isAlert ? `rgb(${accentColor})` : t.metricValue, transition: "color 0.5s ease" }}>{value}</h3>
        </div>
        <div className="relative z-10 p-2.5 rounded-xl"
          style={{ background: `rgba(${accentColor}, 0.12)`, color: `rgb(${accentColor})`, border: `1px solid rgba(${accentColor}, 0.15)` }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ── ChartCard ────────────────────────────────────────────────────────
function ChartCard({ t, title, children }: {
  t: typeof themes.dark; title: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl p-[1px] overflow-hidden" style={{ background: t.cardBorder, transition: "all 0.5s ease" }}>
      <div className="rounded-[15px] p-5" style={{ background: t.cardBg, backdropFilter: "blur(20px)", transition: "background 0.5s ease" }}>
        <h3 className="text-xs font-semibold mb-4 tracking-wide" style={{ color: t.metricLabel }}>{title}</h3>
        {children}
      </div>
    </div>
  );
}
