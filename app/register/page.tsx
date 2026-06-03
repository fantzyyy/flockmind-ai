"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, Loader2, Eye, EyeOff, Feather } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();

    const { error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    // Supabase may auto-confirm or require email confirmation depending on settings
    setSuccess(true);
    setIsLoading(false);

    // Auto-redirect after 2 seconds (for auto-confirm setups)
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#001F3F] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute rounded-full" style={{ top: "-15%", left: "-10%", width: 450, height: 450, background: "radial-gradient(circle, rgba(0,229,255,0.18) 0%, transparent 70%)", filter: "blur(100px)" }} />
        <div className="absolute rounded-full" style={{ bottom: "-10%", right: "-15%", width: 400, height: 400, background: "radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)", filter: "blur(90px)" }} />
      </div>

      <div className="w-full max-w-sm relative z-10 space-y-8">
        {/* Logo & Title */}
        <div className="text-center space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo_flockmind.png"
            alt="Flockmind"
            className="w-16 h-16 mx-auto rounded-2xl object-contain"
            style={{ filter: "drop-shadow(0 0 12px rgba(0,229,255,0.4))" }}
          />
          <h1
            className="text-3xl font-extrabold tracking-tight"
            style={{
              background: "linear-gradient(135deg, #ffffff 30%, #00E5FF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Daftar Akun
          </h1>
          <p className="text-sm text-white/35">Buat akun baru untuk menggunakan Flockmind</p>
        </div>

        {/* Success State */}
        {success ? (
          <div className="text-center space-y-4 py-6">
            <div
              className="w-16 h-16 mx-auto rounded-full flex items-center justify-center"
              style={{
                background: "rgba(34,197,94,0.12)",
                border: "1px solid rgba(34,197,94,0.25)",
                boxShadow: "0 0 30px rgba(34,197,94,0.15)",
              }}
            >
              <UserPlus className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Akun Berhasil Dibuat!</h3>
            <p className="text-sm text-white/40">Anda akan diarahkan ke halaman utama...</p>
          </div>
        ) : (
          /* Register Form */
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Error */}
            {error && (
              <div
                className="p-3 rounded-xl text-xs font-medium text-red-300"
                style={{
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.25)",
                }}
              >
                {error}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                disabled={isLoading}
                className="w-full h-12 px-4 rounded-xl text-sm text-white/90 placeholder:text-white/20 focus:outline-none transition-all disabled:opacity-40"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  required
                  disabled={isLoading}
                  className="w-full h-12 px-4 pr-12 rounded-xl text-sm text-white/90 placeholder:text-white/20 focus:outline-none transition-all disabled:opacity-40"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/25 hover:text-white/50 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                Konfirmasi Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang password"
                required
                disabled={isLoading}
                className="w-full h-12 px-4 rounded-xl text-sm text-white/90 placeholder:text-white/20 focus:outline-none transition-all disabled:opacity-40"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !email.trim() || !password.trim() || !confirmPassword.trim()}
              className="w-full h-[52px] rounded-xl font-bold text-sm flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-[0.97] disabled:active:scale-100 disabled:cursor-not-allowed mt-2"
              style={{
                background: isLoading
                  ? "rgba(34,197,94,0.06)"
                  : "linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(34,197,94,0.08) 100%)",
                border: "1px solid rgba(34,197,94,0.25)",
                boxShadow:
                  !isLoading && email && password && confirmPassword
                    ? "0 0 25px rgba(34,197,94,0.12)"
                    : "none",
                opacity: !email.trim() || !password.trim() || !confirmPassword.trim() ? 0.5 : 1,
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-green-400" />
                  <span className="text-white/70">Mendaftarkan...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-green-400" />
                  <span className="text-white">Daftar</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Login Link */}
        {!success && (
          <p className="text-center text-xs text-white/30">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="text-[#00E5FF] font-semibold hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 pt-4">
          <Feather className="w-3 h-3 text-white/15" />
          <p className="text-[10px] text-white/15 tracking-widest uppercase">
            Powered by Flockmind AI
          </p>
        </div>
      </div>
    </div>
  );
}
