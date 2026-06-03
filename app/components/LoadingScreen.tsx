"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";

// ─── Types ───────────────────────────────────────────────────────────
interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  phase: number;
  speed: number;
  connected: boolean;
}

// ─── Loading Screen Component ────────────────────────────────────────
export default function LoadingScreen({
  onFinish,
}: {
  onFinish: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"particles" | "converge" | "reveal">("particles");
  const [logoOpacity, setLogoOpacity] = useState(0);
  const [textReveal, setTextReveal] = useState(0);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  // ── Generate particles ──
  const initParticles = useCallback((width: number, height: number) => {
    const particles: Particle[] = [];
    const count = 80;
    const centerX = width / 2;
    const centerY = height / 2;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 4; // double helix
      const helixRadius = 100 + Math.sin(angle * 0.5) * 40;
      const helixX = centerX + Math.cos(angle) * helixRadius;
      const helixY = centerY - 150 + (i / count) * 300 + Math.sin(angle) * 20;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseX: helixX,
        baseY: helixY,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        radius: 1.5 + Math.random() * 2.5,
        opacity: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.5,
        connected: false,
      });
    }

    // Add ambient floating particles
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseX: Math.random() * width,
        baseY: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: 0.8 + Math.random() * 1.2,
        opacity: 0.15 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.7,
        connected: false,
      });
    }

    particlesRef.current = particles;
  }, []);

  // ── Canvas animation loop ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (particlesRef.current.length === 0) {
        initParticles(canvas.width, canvas.height);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    startTimeRef.current = Date.now();

    const drawConnection = (
      p1: Particle,
      p2: Particle,
      dist: number,
      maxDist: number,
      time: number
    ) => {
      const alpha = (1 - dist / maxDist) * 0.3;
      const pulse = Math.sin(time * 0.003 + p1.phase) * 0.5 + 0.5;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);

      // Curved connections for organic feel
      const midX = (p1.x + p2.x) / 2 + Math.sin(time * 0.002 + p1.phase) * 10;
      const midY = (p1.y + p2.y) / 2 + Math.cos(time * 0.002 + p2.phase) * 10;
      ctx.quadraticCurveTo(midX, midY, p2.x, p2.y);

      ctx.strokeStyle = `rgba(0, 229, 255, ${alpha * pulse})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    };

    const drawEnergyPulse = (
      x: number,
      y: number,
      time: number,
      idx: number
    ) => {
      const pulseRadius = 4 + Math.sin(time * 0.005 + idx) * 3;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, pulseRadius * 3);
      gradient.addColorStop(0, "rgba(0, 229, 255, 0.4)");
      gradient.addColorStop(0.5, "rgba(0, 229, 255, 0.1)");
      gradient.addColorStop(1, "transparent");

      ctx.beginPath();
      ctx.arc(x, y, pulseRadius * 3, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    };

    const animate = () => {
      const time = Date.now();
      const elapsed = time - startTimeRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;
      const maxConnectionDist = 120;

      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Floating motion
        p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.3;
        p.y += p.vy + Math.cos(time * 0.001 + p.phase) * 0.3;

        // If in converge phase, pull toward center
        if (elapsed > 2200 && i < 80) {
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2 - 30;
          const pullStrength = Math.min((elapsed - 2200) / 1500, 1) * 0.06;
          p.vx += (centerX - p.x) * pullStrength;
          p.vy += (centerY - p.y) * pullStrength;
          p.vx *= 0.92;
          p.vy *= 0.92;
        }

        // Boundary wrapping
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.y < -10) p.y = canvas.height + 10;
        if (p.y > canvas.height + 10) p.y = -10;

        // Draw energy pulse for some particles
        if (i % 5 === 0) {
          drawEnergyPulse(p.x, p.y, time, i);
        }

        // Draw particle
        const particleGlow = ctx.createRadialGradient(
          p.x, p.y, 0,
          p.x, p.y, p.radius * 2.5
        );
        particleGlow.addColorStop(0, `rgba(0, 229, 255, ${p.opacity})`);
        particleGlow.addColorStop(0.4, `rgba(0, 229, 255, ${p.opacity * 0.5})`);
        particleGlow.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = particleGlow;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity * 0.9})`;
        ctx.fill();
      }

      // Draw connections (neural network style)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxConnectionDist) {
            drawConnection(particles[i], particles[j], dist, maxConnectionDist, time);
          }
        }
      }

      // Draw scanning line effect
      const scanY = (Math.sin(time * 0.002) * 0.5 + 0.5) * canvas.height;
      const scanGradient = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      scanGradient.addColorStop(0, "transparent");
      scanGradient.addColorStop(0.5, "rgba(0, 229, 255, 0.04)");
      scanGradient.addColorStop(1, "transparent");
      ctx.fillStyle = scanGradient;
      ctx.fillRect(0, scanY - 30, canvas.width, 60);

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [initParticles]);

  // ── Progress & Phase Timeline ──
  useEffect(() => {
    const totalDuration = 3800; // total ms
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 100 / (totalDuration / 30);
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 30);

    // Phase transitions
    const t1 = setTimeout(() => setPhase("converge"), 1800);
    const t2 = setTimeout(() => {
      setPhase("reveal");
      setLogoOpacity(1);
    }, 2800);
    const t3 = setTimeout(() => setTextReveal(1), 3100);
    const t4 = setTimeout(() => onFinish(), 4200);

    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "#001F3F" }}
    >
      {/* ── Canvas: Particle Neural Network ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0"
        style={{
          opacity: phase === "reveal" ? 0.3 : 1,
          transition: "opacity 0.8s ease-out",
        }}
      />

      {/* ── Ambient Gradient Orbs ── */}
      <div className="absolute inset-0 pointer-events-none z-[1]">
        <div
          className="absolute rounded-full"
          style={{
            top: "10%",
            left: "20%",
            width: 300,
            height: 300,
            background:
              "radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)",
            filter: "blur(80px)",
            animation: "float1 6s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: "15%",
            right: "10%",
            width: 250,
            height: 250,
            background:
              "radial-gradient(circle, rgba(0,229,255,0.1) 0%, transparent 70%)",
            filter: "blur(70px)",
            animation: "float2 7s ease-in-out infinite",
          }}
        />
      </div>

      {/* ── Center Content ── */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Logo Container with morphing ring */}
        <div
          className="relative"
          style={{
            opacity: logoOpacity,
            transform: `scale(${logoOpacity === 1 ? 1 : 0.5})`,
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* Outer rotating ring */}
          <div
            className="absolute -inset-4 rounded-full"
            style={{
              border: "1px solid rgba(0,229,255,0.3)",
              animation: "spinSlow 8s linear infinite",
            }}
          />
          {/* Dashed ring */}
          <div
            className="absolute -inset-7 rounded-full"
            style={{
              border: "1px dashed rgba(0,229,255,0.15)",
              animation: "spinSlow 12s linear infinite reverse",
            }}
          />
          {/* Pulsing glow behind logo */}
          <div
            className="absolute -inset-3 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(0,229,255,0.25) 0%, transparent 70%)",
              animation: "pulse 2s ease-in-out infinite",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo_flockmind.png"
            alt="Flockmind Logo"
            className="w-20 h-20 rounded-2xl object-contain relative z-10"
            style={{
              filter: "drop-shadow(0 0 20px rgba(0,229,255,0.5))",
            }}
          />
        </div>

        {/* Brand Text */}
        <div
          className="flex flex-col items-center gap-1"
          style={{
            opacity: textReveal,
            transform: `translateY(${textReveal === 1 ? 0 : 15}px)`,
            transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <h1
            className="text-3xl font-extrabold tracking-tight"
            style={{
              fontFamily: "'Urbanist', sans-serif",
              background: "linear-gradient(135deg, #ffffff 30%, #00E5FF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Flockmind
          </h1>
          <p
            className="text-xs tracking-[0.35em] uppercase"
            style={{ color: "rgba(0,229,255,0.5)" }}
          >
            Intelligent Poultry System
          </p>
        </div>

        {/* ── Progress Indicator ── */}
        <div className="flex flex-col items-center gap-3 mt-4">
          {/* Segmented progress bar */}
          <div className="flex items-center gap-[3px]">
            {Array.from({ length: 30 }).map((_, i) => {
              const segmentProgress = (progress / 100) * 30;
              const isActive = i < segmentProgress;
              const isCurrent = Math.floor(segmentProgress) === i;

              return (
                <div
                  key={i}
                  className="h-[3px] rounded-full transition-all duration-150"
                  style={{
                    width: 6,
                    background: isActive
                      ? isCurrent
                        ? "#00E5FF"
                        : "rgba(0,229,255,0.6)"
                      : "rgba(255,255,255,0.08)",
                    boxShadow: isCurrent ? "0 0 8px rgba(0,229,255,0.8)" : "none",
                  }}
                />
              );
            })}
          </div>

          {/* Status text */}
          <p
            className="text-[11px] tracking-widest uppercase font-medium"
            style={{ color: "rgba(0,229,255,0.45)" }}
          >
            {phase === "particles" && "Menginisialisasi sistem..."}
            {phase === "converge" && "Menyinkronkan data..."}
            {phase === "reveal" && "Siap"}
          </p>
        </div>
      </div>

      {/* ── Bottom Decoration ── */}
      <div
        className="absolute bottom-8 flex flex-col items-center gap-2 z-10"
        style={{
          opacity: textReveal,
          transition: "opacity 0.5s ease-out 0.3s",
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: "#00E5FF",
              boxShadow: "0 0 6px rgba(0,229,255,0.6)",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <span
            className="text-[10px] tracking-[0.2em] uppercase"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            Powered by AI
          </span>
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: "#00E5FF",
              boxShadow: "0 0 6px rgba(0,229,255,0.6)",
              animation: "pulse 1.5s ease-in-out infinite 0.5s",
            }}
          />
        </div>
      </div>

      {/* ── Keyframes ── */}
      <style jsx>{`
        @keyframes float1 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(30px, -20px); }
        }
        @keyframes float2 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-20px, 15px); }
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
