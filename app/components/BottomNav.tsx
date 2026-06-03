"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Feather, BarChart3, ClipboardList, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

const navItems = [
  { href: "/", label: "Input", icon: Feather },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/riwayat", label: "Riwayat", icon: ClipboardList },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Don't show nav on login/register pages
  if (pathname === "/login" || pathname === "/register") return null;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: "rgba(0, 15, 32, 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(0, 229, 255, 0.1)",
      }}
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-300"
              style={{
                color: isActive ? "#00E5FF" : "rgba(255,255,255,0.35)",
                background: isActive ? "rgba(0,229,255,0.08)" : "transparent",
              }}
            >
              <Icon
                className="transition-all duration-300"
                style={{
                  width: isActive ? 22 : 20,
                  height: isActive ? 22 : 20,
                  filter: isActive ? "drop-shadow(0 0 6px rgba(0,229,255,0.5))" : "none",
                }}
              />
              <span
                className="text-[10px] font-semibold tracking-wider uppercase transition-all duration-300"
                style={{
                  opacity: isActive ? 1 : 0.7,
                }}
              >
                {item.label}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <div
                  className="absolute -bottom-0 w-8 h-[2px] rounded-full"
                  style={{
                    background: "linear-gradient(90deg, transparent, #00E5FF, transparent)",
                  }}
                />
              )}
            </Link>
          );
        })}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex flex-col items-center justify-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-300 disabled:opacity-30"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          <LogOut
            className="transition-all duration-300"
            style={{ width: 20, height: 20 }}
          />
          <span className="text-[10px] font-semibold tracking-wider uppercase" style={{ opacity: 0.7 }}>
            Keluar
          </span>
        </button>
      </div>

      {/* Safe area spacer for iOS */}
      <div className="h-[env(safe-area-inset-bottom)]" style={{ background: "rgba(0, 15, 32, 0.92)" }} />
    </nav>
  );
}
