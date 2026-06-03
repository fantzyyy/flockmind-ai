import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "sonner";
import BottomNav from "./components/BottomNav";
import ErrorBoundary from "./components/ErrorBoundary";
import OfflineSyncBanner from "./components/OfflineSyncBanner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});



export const metadata: Metadata = {
  title: "Flockmind — Sistem Manajemen Peternakan Cerdas",
  description: "Sistem manajemen peternakan ayam berbasis AI. Input laporan harian dengan bahasa natural, ekstraksi otomatis, dan dashboard monitoring real-time.",
  keywords: ["peternakan", "ayam", "manajemen", "AI", "flockmind", "laporan harian"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html
        lang="id"
        className={`${geistSans.variable} h-full antialiased`}
      >
      <body className="min-h-full flex flex-col bg-[#001F3F]">
        <OfflineSyncBanner />
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
        <BottomNav />
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "rgba(0, 31, 63, 0.95)",
              border: "1px solid rgba(0, 229, 255, 0.2)",
              color: "#ffffff",
              backdropFilter: "blur(12px)",
            },
          }}
        />
      </body>
    </html>
  );
}
