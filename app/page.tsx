"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Send, Loader2, Feather, Check, RotateCcw, AlertTriangle, Pencil, Brain, Activity, Thermometer, ShieldCheck, TrendingUp, Egg, HeartPulse, Leaf, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import LoadingScreen from "./components/LoadingScreen";
import { addToOfflineQueue } from "./components/OfflineSyncBanner";

// ── Types ──
interface ExtractedData {
  blok_kandang: string;
  umur_minggu: number;
  konsumsi_pakan_kg: number;
  mortalitas_ekor: number;
  suhu_kandang_c: number;
  status_vaksin_obat: string | null;
  gejala_klinis: string | null;
  status_anomali: boolean;
}

type PagePhase = "input" | "extracting" | "preview" | "saving" | "success";

const DRAFT_KEY = "flockmind_draft";

export default function WorkerInputPage() {
  const [report, setReport] = useState("");
  const [phase, setPhase] = useState<PagePhase>("input");
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [currentDate, setCurrentDate] = useState("");
  const [showSplash, setShowSplash] = useState(true);
  const [contentReady, setContentReady] = useState(false);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    setTimeout(() => setContentReady(true), 50);
  }, []);

  // ── Load draft from localStorage ──
  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      setReport(saved);
    }
  }, []);

  // ── Auto-save draft (debounced 500ms) ──
  useEffect(() => {
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      if (report.trim()) {
        localStorage.setItem(DRAFT_KEY, report);
      } else {
        localStorage.removeItem(DRAFT_KEY);
      }
    }, 500);
    return () => {
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    };
  }, [report]);

  useEffect(() => {
    const date = new Date();
    setCurrentDate(
      date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  // ── Step 1: Extract via AI ──
  const handleExtract = async () => {
    if (!report.trim()) return;
    setPhase("extracting");

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportText: report }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Gagal memproses laporan.");
      }

      setExtractedData(result.extracted);
      setPhase("preview");
    } catch (error) {
      console.error("Extract error:", error);
      toast.error(error instanceof Error ? error.message : "Gagal memproses laporan.", { duration: 5000 });
      setPhase("input");
    }
  };

  // ── Step 2: Confirm & Save (with offline fallback) ──
  const handleSave = async () => {
    if (!extractedData) return;
    setPhase("saving");

    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extractedData }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Gagal menyimpan data.");
      }

      localStorage.removeItem(DRAFT_KEY);
      setPhase("success");
      toast.success("Data berhasil disimpan ke database!", { duration: 4000 });

      // Reset after 2.5 seconds
      setTimeout(() => {
        setReport("");
        setExtractedData(null);
        setPhase("input");
      }, 2500);
    } catch (error) {
      console.error("Save error:", error);

      // ── Offline Fallback: save to queue if network fails ──
      if (error instanceof TypeError) {
        // TypeError = fetch itself failed (no network)
        addToOfflineQueue(extractedData as unknown as Record<string, unknown>);
        localStorage.removeItem(DRAFT_KEY);
        setPhase("success");
        toast.info("Tidak ada internet. Laporan disimpan ke antrian offline dan akan dikirim otomatis saat sinyal kembali.", { duration: 6000 });
        setTimeout(() => {
          setReport("");
          setExtractedData(null);
          setPhase("input");
        }, 2500);
      } else {
        toast.error(error instanceof Error ? error.message : "Gagal menyimpan data.", { duration: 5000 });
        setPhase("preview");
      }
    }
  };

  // ── Back to edit ──
  const handleBackToEdit = () => {
    setPhase("input");
    setExtractedData(null);
  };

  const isProcessing = phase === "extracting" || phase === "saving";

  return (
    <>
      {showSplash && <LoadingScreen onFinish={handleSplashFinish} />}

      <div
        className="min-h-screen bg-[#001F3F] text-white flex flex-col font-sans w-full relative overflow-x-hidden"
        style={{
          opacity: contentReady ? 1 : 0,
          transform: contentReady ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.6s ease-out, transform 0.6s ease-out",
        }}
      >
        {/* ── Ambient Glow Orbs ── */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute rounded-full" style={{ top: "-15%", right: "-20%", width: 420, height: 420, background: "radial-gradient(circle, rgba(0,229,255,0.25) 0%, transparent 70%)", filter: "blur(80px)" }} />
          <div className="absolute rounded-full" style={{ bottom: "-10%", left: "-25%", width: 380, height: 380, background: "radial-gradient(circle, rgba(0,229,255,0.18) 0%, transparent 70%)", filter: "blur(90px)" }} />
          <div className="absolute rounded-full" style={{ top: "40%", left: "50%", transform: "translateX(-50%)", width: 260, height: 260, background: "radial-gradient(circle, rgba(0,229,255,0.08) 0%, transparent 70%)", filter: "blur(60px)" }} />
        </div>

        {/* ═══════════ TOP HEADER (FULL WIDTH) ═══════════ */}
        <header className="relative z-20 flex items-center justify-between px-6 lg:px-10 pt-6 pb-4 shrink-0 w-full">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_flockmind.png" alt="Flockmind Logo" className="w-11 h-11 lg:w-14 lg:h-14 rounded-xl object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.5)]" />
            <div>
              <h1
                className="font-extrabold text-2xl lg:text-4xl tracking-tight"
                style={{ background: "linear-gradient(135deg, #ffffff 30%, #00E5FF 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
              >
                Flockmind
              </h1>
              <p className="text-[10px] lg:text-xs text-white/30 tracking-widest uppercase font-medium mt-0.5">
                Smart Poultry Monitoring
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] lg:text-[11px] text-white/30 uppercase tracking-wider font-medium">Hari Ini</p>
            <p className="text-xs lg:text-sm font-medium text-white/60 leading-tight mt-0.5 max-w-[180px]">
              {currentDate}
            </p>
          </div>
        </header>

        {/* ═══════════ 3-COLUMN LAYOUT ═══════════ */}
        <div className="relative z-10 flex-1 flex flex-col lg:flex-row w-full max-w-[1440px] mx-auto px-4 lg:px-10 pb-24 gap-6">

          {/* ── LEFT SIDEBAR (Desktop Only) ── */}
          <aside className="hidden lg:flex flex-col gap-5 w-[320px] shrink-0 animate-in mt-6">

            {/* About Flockmind Card */}
            <CollapsibleCard
              icon={<Brain className="w-4 h-4 text-[#00E5FF]" />}
              iconBg="rgba(0,229,255,0.12)"
              iconBorder="rgba(0,229,255,0.2)"
              title="Apa itu Flockmind?"
              gradient="linear-gradient(135deg, rgba(0,229,255,0.15) 0%, rgba(255,255,255,0.06) 100%)"
              defaultOpen
            >
              <p className="text-[13px] text-white/45 leading-relaxed">
                Flockmind adalah platform monitoring peternakan ayam berbasis <span className="text-[#00E5FF]/80 font-medium">Artificial Intelligence</span> yang membantu pekerja kandang mencatat laporan harian secara natural — cukup ketik seperti bercerita, AI akan mengekstrak datanya secara otomatis.
              </p>
              <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-[10px] text-white/25 uppercase tracking-wider mb-3">Fitur Utama</p>
                <div className="space-y-2.5">
                  <FeatureItem icon={<Activity className="w-3.5 h-3.5" />} text="Deteksi anomali otomatis" />
                  <FeatureItem icon={<ShieldCheck className="w-3.5 h-3.5" />} text="Rekam vaksinasi & obat" />
                  <FeatureItem icon={<TrendingUp className="w-3.5 h-3.5" />} text="Dashboard performa real-time" />
                  <FeatureItem icon={<Brain className="w-3.5 h-3.5" />} text="NLP untuk input bahasa bebas" />
                </div>
              </div>
            </CollapsibleCard>

            {/* Quick Guide Card */}
            <CollapsibleCard
              icon={<Feather className="w-4 h-4 text-[#00E5FF]" />}
              iconBg="rgba(0,229,255,0.08)"
              iconBorder="rgba(0,229,255,0.15)"
              title="Panduan Cepat"
              gradient="linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(0,229,255,0.06) 100%)"
            >
              <div className="space-y-3">
                <GuideStep num="1" text="Ketik laporan dengan bahasa sehari-hari di kolom input." />
                <GuideStep num="2" text='Tekan "Proses dengan AI" untuk mengekstrak data.' />
                <GuideStep num="3" text="Periksa hasil ekstraksi, lalu simpan ke database." />
              </div>
              <div className="mt-4 p-3 rounded-xl" style={{ background: "rgba(0,229,255,0.05)", border: "1px solid rgba(0,229,255,0.1)" }}>
                <p className="text-[11px] text-[#00E5FF]/70 leading-relaxed">
                  💡 <span className="font-medium">Tip:</span> Data tersimpan otomatis sebagai draft. Jika koneksi terputus, laporan akan dikirim ulang saat online.
                </p>
              </div>
            </CollapsibleCard>

          </aside>

          {/* ── CENTER COLUMN (Main Content) ── */}
          <div className="flex-1 flex flex-col min-w-0 max-w-xl mx-auto lg:mx-0 w-full">

            {/* ── Section Title ── */}
            <div className="relative z-10 pt-1 pb-3 shrink-0">
              <div className="flex items-center gap-2 mb-1">
                <Feather className="w-5 h-5 text-[#00E5FF]" />
                <h2 className="text-xl lg:text-2xl font-extrabold tracking-tight" style={{ background: "linear-gradient(90deg, #ffffff 0%, #b0ecff 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {phase === "input" || phase === "extracting" ? "Laporan Harian" : "Konfirmasi Data"}
                </h2>
              </div>
              <p className="text-white/45 text-sm leading-relaxed">
                {phase === "input" || phase === "extracting"
                  ? "Masukkan data aktivitas operasional kandang hari ini."
                  : "Periksa hasil ekstraksi AI sebelum disimpan ke database."}
              </p>
            </div>

            {/* ═══════════ INPUT PHASE ═══════════ */}
            {(phase === "input" || phase === "extracting") && (
              <>
                <main className="flex-1 flex flex-col pt-2 pb-2 relative z-10">
                  <div className="relative flex-1 flex flex-col rounded-3xl p-[1px] overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(0,229,255,0.08) 50%, rgba(255,255,255,0.04) 100%)" }}>
                    <div className="relative flex-1 flex flex-col rounded-[23px] overflow-hidden" style={{ background: "rgba(0, 31, 63, 0.80)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }}>
                      {/* Silhouette watermark */}
                      <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: "url('/bg-ayam.jpg')", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat", opacity: 0.04, filter: "grayscale(100%)", mixBlendMode: "luminosity" }} />

                      <textarea
                        value={report}
                        onChange={(e) => setReport(e.target.value)}
                        disabled={isProcessing}
                        placeholder={`Ketik detail laporan di sini...\n\nContoh: Kandang B, umur 12 minggu, pakan 3 karung, mati 2 ekor, suhu 32 derajat.`}
                        className="relative z-10 flex-1 w-full min-h-[220px] lg:min-h-[280px] p-5 bg-transparent resize-none text-base leading-relaxed transition-all duration-300 disabled:opacity-40 focus:outline-none"
                        style={{ color: "#b0ecff", caretColor: "#00E5FF" }}
                      />

                      <div className="relative z-10 flex items-center justify-between px-5 pb-4 pt-1 shrink-0">
                        <span className="text-[11px] text-white/25 tracking-wider uppercase">
                          {report.trim() ? "Draft tersimpan otomatis" : "Field Report"}
                        </span>
                        <span className="text-[11px] font-mono tracking-wider" style={{ color: report.length > 0 ? "#00E5FF" : "rgba(255,255,255,0.2)" }}>
                          {report.length} / 2000
                        </span>
                      </div>
                    </div>
                  </div>
                </main>

                {/* Submit Button */}
                <div className="relative z-10 pt-4 pb-2 shrink-0">
                  <button
                    onClick={handleExtract}
                    disabled={isProcessing || !report.trim()}
                    className="group w-full h-[58px] rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-[0.97] disabled:active:scale-100 disabled:cursor-not-allowed"
                    style={{
                      background: isProcessing ? "rgba(0,229,255,0.08)" : !report.trim() ? "rgba(0,229,255,0.06)" : "linear-gradient(135deg, rgba(0,229,255,0.15) 0%, rgba(0,229,255,0.08) 100%)",
                      border: "1px solid rgba(0,229,255,0.2)",
                      boxShadow: report.trim() && !isProcessing ? "0 0 30px rgba(0,229,255,0.2), 0 0 60px rgba(0,229,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)" : "inset 0 1px 0 rgba(255,255,255,0.03)",
                      opacity: !report.trim() && !isProcessing ? 0.5 : 1,
                    }}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-[#00E5FF]" />
                        <span className="text-white/80">AI sedang membaca laporan...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-white drop-shadow-sm">Proses dengan AI</span>
                        <Send className="w-4 h-4 text-[#00E5FF] group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform duration-300" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* ═══════════ PREVIEW PHASE ═══════════ */}
            {(phase === "preview" || phase === "saving") && extractedData && (
              <>
                <main className="flex-1 flex flex-col pt-2 pb-2 relative z-10 gap-3">
                  {/* Anomaly Warning */}
                  {extractedData.status_anomali && (
                    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                      <p className="text-xs text-red-300 font-medium">Terdeteksi anomali pada data ini.</p>
                    </div>
                  )}

                  {/* Data Cards */}
                  <div className="rounded-2xl p-[1px] overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(0,229,255,0.08) 50%, rgba(255,255,255,0.04) 100%)" }}>
                    <div className="rounded-[15px] p-4 space-y-3" style={{ background: "rgba(0, 31, 63, 0.85)", backdropFilter: "blur(20px)" }}>
                      <PreviewRow label="Blok Kandang" value={extractedData.blok_kandang} />
                      <PreviewRow label="Umur Ayam" value={`${extractedData.umur_minggu} minggu`} />
                      <PreviewRow label="Konsumsi Pakan" value={`${extractedData.konsumsi_pakan_kg} kg`} highlight />
                      <PreviewRow label="Mortalitas" value={`${extractedData.mortalitas_ekor} ekor`} warn={extractedData.mortalitas_ekor > 2} />
                      <PreviewRow label="Suhu Kandang" value={`${extractedData.suhu_kandang_c} °C`} warn={extractedData.suhu_kandang_c < 26 || extractedData.suhu_kandang_c > 30} />
                      {extractedData.status_vaksin_obat && <PreviewRow label="Vaksin/Obat" value={extractedData.status_vaksin_obat} />}
                      {extractedData.gejala_klinis && <PreviewRow label="Gejala Klinis" value={extractedData.gejala_klinis} warn />}
                      <div className="flex items-center justify-between pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                        <span className="text-xs text-white/40">Status</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${extractedData.status_anomali ? "text-red-300" : "text-green-300"}`} style={{ background: extractedData.status_anomali ? "rgba(239,68,68,0.15)" : "rgba(34,197,94,0.12)", border: extractedData.status_anomali ? "1px solid rgba(239,68,68,0.25)" : "1px solid rgba(34,197,94,0.2)" }}>
                          {extractedData.status_anomali ? "⚠ ANOMALI" : "✓ NORMAL"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Original Text Reference */}
                  <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <p className="text-[10px] text-white/25 uppercase tracking-wider mb-1.5">Teks Asli Anda</p>
                    <p className="text-xs text-white/40 leading-relaxed line-clamp-3">{report}</p>
                  </div>
                </main>

                {/* Action Buttons */}
                <div className="relative z-10 pt-4 pb-2 shrink-0 space-y-3">
                  {/* Save Button */}
                  <button
                    onClick={handleSave}
                    disabled={phase === "saving"}
                    className="w-full h-[54px] rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-[0.97] disabled:active:scale-100"
                    style={{
                      background: phase === "saving" ? "rgba(34,197,94,0.08)" : "linear-gradient(135deg, rgba(34,197,94,0.18) 0%, rgba(34,197,94,0.08) 100%)",
                      border: "1px solid rgba(34,197,94,0.3)",
                      boxShadow: phase !== "saving" ? "0 0 25px rgba(34,197,94,0.15)" : "none",
                    }}
                  >
                    {phase === "saving" ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-green-400" />
                        <span className="text-white/80">Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5 text-green-400" />
                        <span className="text-white">Data Benar, Simpan</span>
                      </>
                    )}
                  </button>

                  {/* Back to Edit Button */}
                  <button
                    onClick={handleBackToEdit}
                    disabled={phase === "saving"}
                    className="w-full h-[44px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-30"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    <Pencil className="w-4 h-4 text-white/50" />
                    <span className="text-white/60">Koreksi / Edit Ulang</span>
                  </button>
                </div>
              </>
            )}

            {/* ═══════════ SUCCESS PHASE ═══════════ */}
            {phase === "success" && (
              <main className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
                <div className="flex flex-col items-center gap-4 animate-in fade-in-0 zoom-in-95">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", boxShadow: "0 0 40px rgba(34,197,94,0.2)" }}>
                    <Check className="w-10 h-10 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Tersimpan!</h3>
                  <p className="text-sm text-white/40 text-center">Data berhasil masuk ke database.<br />Anda dapat melihatnya di Dashboard.</p>
                  <button
                    onClick={() => { setReport(""); setExtractedData(null); setPhase("input"); }}
                    className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{ background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF" }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Buat Laporan Baru
                  </button>
                </div>
              </main>
            )}

            {/* Footer (center column) */}
            <p className="relative z-10 text-center text-[10px] text-white/20 pb-2 pt-4 tracking-widest uppercase">
              Powered by Flockmind AI
            </p>
          </div>

          {/* ── RIGHT SIDEBAR (Desktop Only) ── */}
          <aside className="hidden lg:flex flex-col gap-5 w-[320px] shrink-0 animate-in mt-6">

            {/* Pullet Info Card */}
            <CollapsibleCard
              icon={<Egg className="w-4 h-4 text-amber-400" />}
              iconBg="rgba(251,191,36,0.12)"
              iconBorder="rgba(251,191,36,0.2)"
              title="Tentang Ayam Pullet"
              gradient="linear-gradient(135deg, rgba(0,229,255,0.12) 0%, rgba(255,255,255,0.06) 100%)"
              defaultOpen
            >
              <p className="text-[13px] text-white/45 leading-relaxed">
                <span className="text-amber-300/80 font-medium">Pullet</span> adalah ayam dara yang belum bertelur, umumnya berusia 0–20 minggu. Fase ini sangat kritis karena menentukan kualitas produksi telur di masa mendatang.
              </p>
              <div className="mt-4 space-y-3">
                <InfoBadge icon={<Thermometer className="w-3.5 h-3.5" />} label="Suhu Ideal" value="26–30 °C" color="cyan" />
                <InfoBadge icon={<HeartPulse className="w-3.5 h-3.5" />} label="Mortalitas Normal" value="< 2% / minggu" color="green" />
                <InfoBadge icon={<Leaf className="w-3.5 h-3.5" />} label="Pakan / Hari" value="70–120 g / ekor" color="emerald" />
              </div>
            </CollapsibleCard>

            {/* Tips Card */}
            <CollapsibleCard
              icon={<ShieldCheck className="w-4 h-4 text-violet-400" />}
              iconBg="rgba(167,139,250,0.12)"
              iconBorder="rgba(167,139,250,0.2)"
              title="Tips Pencatatan"
              gradient="linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(0,229,255,0.06) 100%)"
            >
              <div className="space-y-3">
                <TipItem emoji="📝" text="Tulis laporan sealami mungkin — AI mengerti bahasa Indonesia sehari-hari." />
                <TipItem emoji="🔢" text="Sertakan angka spesifik: jumlah karung pakan, ekor mati, dan suhu." />
                <TipItem emoji="💊" text="Jangan lupa catat vaksinasi, obat, atau gejala sakit yang terlihat." />
                <TipItem emoji="⏰" text="Catat di jam yang sama setiap hari untuk data yang konsisten." />
              </div>
            </CollapsibleCard>

          </aside>
        </div>

        <style jsx>{`
          textarea::placeholder {
            color: rgba(255, 255, 255, 0.2);
          }
          textarea:focus {
            box-shadow: inset 0 0 0 1px rgba(0, 229, 255, 0.3), 0 0 20px rgba(0, 229, 255, 0.06);
            border-radius: 20px;
          }
        `}</style>
      </div>
    </>
  );
}

// ── Sub-Components ──

function PreviewRow({ label, value, highlight = false, warn = false }: {
  label: string;
  value: string;
  highlight?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <span className="text-xs text-white/40">{label}</span>
      <span
        className="text-sm font-semibold"
        style={{
          color: warn ? "#fca5a5" : highlight ? "#00E5FF" : "#b0ecff",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function FeatureItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0" style={{ background: "rgba(0,229,255,0.08)", color: "#00E5FF" }}>
        {icon}
      </div>
      <span className="text-[12px] text-white/50">{text}</span>
    </div>
  );
}

function GuideStep({ num, text }: { num: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold" style={{ background: "rgba(0,229,255,0.1)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.2)" }}>
        {num}
      </div>
      <p className="text-[12px] text-white/45 leading-relaxed pt-0.5">{text}</p>
    </div>
  );
}

function InfoBadge({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  const colors: Record<string, { bg: string; border: string; text: string }> = {
    cyan: { bg: "rgba(0,229,255,0.06)", border: "rgba(0,229,255,0.15)", text: "#00E5FF" },
    green: { bg: "rgba(34,197,94,0.06)", border: "rgba(34,197,94,0.15)", text: "#4ade80" },
    emerald: { bg: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.15)", text: "#34d399" },
  };
  const c = colors[color] || colors.cyan;
  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      <div className="flex items-center gap-2" style={{ color: c.text }}>
        {icon}
        <span className="text-[12px] text-white/40">{label}</span>
      </div>
      <span className="text-[13px] font-bold" style={{ color: c.text }}>{value}</span>
    </div>
  );
}

function TipItem({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="text-sm shrink-0 mt-0.5">{emoji}</span>
      <p className="text-[12px] text-white/45 leading-relaxed">{text}</p>
    </div>
  );
}

function CollapsibleCard({
  icon,
  iconBg,
  iconBorder,
  title,
  gradient,
  defaultOpen = false,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconBorder: string;
  title: string;
  gradient: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number>(0);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [children]);

  // Recalculate on resize
  useEffect(() => {
    const handleResize = () => {
      if (contentRef.current) {
        setContentHeight(contentRef.current.scrollHeight);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="rounded-2xl p-[1px]" style={{ background: gradient }}>
      <div className="rounded-[15px] overflow-hidden" style={{ background: "rgba(0,20,45,0.85)", backdropFilter: "blur(20px)" }}>
        {/* Header / Toggle */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full flex items-center justify-between p-4 cursor-pointer group transition-colors duration-200 hover:bg-white/[0.02]"
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-shadow duration-300"
              style={{
                background: iconBg,
                border: `1px solid ${iconBorder}`,
                boxShadow: isOpen ? `0 0 12px ${iconBg}` : "none",
              }}
            >
              {icon}
            </div>
            <h3 className="text-sm font-bold text-white/90">{title}</h3>
          </div>
          <ChevronDown
            className="w-4 h-4 text-white/30 transition-transform duration-300 ease-out group-hover:text-white/50"
            style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </button>

        {/* Collapsible Body */}
        <div
          className="overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            maxHeight: isOpen ? contentHeight : 0,
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div ref={contentRef} className="px-4 pb-5 pt-1">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}