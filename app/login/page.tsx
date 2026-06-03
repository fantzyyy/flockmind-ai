"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, Loader2, Eye, EyeOff, Feather } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setIsLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      setError(
        authError.message === "Invalid login credentials"
          ? "Email atau password salah. Silakan coba lagi."
          : authError.message
      );
      setIsLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#001F3F] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute rounded-full" style={{ top: "-15%", right: "-10%", width: 450, height: 450, background: "radial-gradient(circle, rgba(0,229,255,0.18) 0%, transparent 70%)", filter: "blur(100px)" }} />
        <div className="absolute rounded-full" style={{ bottom: "-10%", left: "-15%", width: 400, height: 400, background: "radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)", filter: "blur(90px)" }} />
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
            Flockmind
          </h1>
          <p className="text-sm text-white/35">Masuk ke sistem manajemen peternakan</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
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
                placeholder="••••••••"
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

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading || !email.trim() || !password.trim()}
            className="w-full h-[52px] rounded-xl font-bold text-sm flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-[0.97] disabled:active:scale-100 disabled:cursor-not-allowed mt-2"
            style={{
              background: isLoading
                ? "rgba(0,229,255,0.06)"
                : "linear-gradient(135deg, rgba(0,229,255,0.15) 0%, rgba(0,229,255,0.08) 100%)",
              border: "1px solid rgba(0,229,255,0.2)",
              boxShadow:
                !isLoading && email && password
                  ? "0 0 30px rgba(0,229,255,0.15)"
                  : "none",
              opacity: !email.trim() || !password.trim() ? 0.5 : 1,
            }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#00E5FF]" />
                <span className="text-white/70">Sedang masuk...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-[#00E5FF]" />
                <span className="text-white">Masuk</span>
              </>
            )}
          </button>
        </form>

        {/* Register Link */}
        <p className="text-center text-xs text-white/30">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="text-[#00E5FF] font-semibold hover:underline"
          >
            Daftar di sini
          </Link>
        </p>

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
