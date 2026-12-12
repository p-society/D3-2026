"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { usePlayer } from "@/lib/player-context";

const WORLD_ACCENTS: Record<string, { primary: string; secondary: string }> = {
  "/": { primary: "#fbbf24", secondary: "#38bdf8" },
  "/events": { primary: "#2563eb", secondary: "#ffe600" },
  "/about": { primary: "#f97316", secondary: "#ef4444" },
  "/merch": { primary: "#3b82f6", secondary: "#60a5fa" },
  "/sponsors": { primary: "#39ff14", secondary: "#a855f7" },
  "/partners": { primary: "#ff007f", secondary: "#22c55e" },
  "/contact": { primary: "#00f0ff", secondary: "#ff007f" },
  "/schedule": { primary: "#00f0ff", secondary: "#ffe600" },
  "/gallery": { primary: "#ffe600", secondary: "#ff007f" },
};

export function ArcadeAtmosphere() {
  const pathname = usePathname();
  const { state } = usePlayer();

  // MarioWorld and ItemShopWorld already render their own full-bleed sky/store canvases
  const isCustomFullWorld = pathname === "/" || pathname === "/merch";
  const colors = WORLD_ACCENTS[pathname] ?? {
    primary: "#00f0ff",
    secondary: "#ff007f",
  };

  if (isCustomFullWorld) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Deep Arcade Cabinet Radial Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${colors.primary}1f 0%, #070316 48%, #020108 100%)`,
        }}
      />

      {/* Twinkling Pixel Starfield */}
      <div
        className="absolute inset-0 opacity-55"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 20px 30px, #ffffff, transparent), radial-gradient(1.5px 1.5px at 90px 140px, #00f0ff, transparent), radial-gradient(2px 2px at 170px 60px, #ffe600, transparent), radial-gradient(1.5px 1.5px at 250px 190px, #ff7bf5, transparent), radial-gradient(1px 1px at 310px 90px, #ffffff, transparent)",
          backgroundSize: "340px 240px",
        }}
      />

      {/* Distant 8-Bit Pixel City Skyline Silhouette */}
      <div
        className="absolute inset-x-0 bottom-[26vh] h-28 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to top, #0c0624 0%, transparent 100%), repeating-linear-gradient(90deg, #130b36 0px, #130b36 28px, transparent 28px, transparent 40px, #1e114d 40px, #1e114d 72px, transparent 72px, transparent 92px)",
        }}
      />

      {/* Perspective Synthwave / OutRun Neon Horizon Grid */}
      <div
        className="absolute inset-x-[-25%] bottom-0 h-[32vh] opacity-40"
        style={{
          transform: "perspective(420px) rotateX(62deg)",
          transformOrigin: "bottom center",
          backgroundImage: `linear-gradient(to right, ${colors.primary}55 1px, transparent 1px), linear-gradient(to bottom, ${colors.secondary}55 1px, transparent 1px)`,
          backgroundSize: "48px 36px",
          animation: state.reducedMotion
            ? undefined
            : "arcadeGridScroll 4s linear infinite",
        }}
      />

      {/* Horizon Neon Glow Line */}
      <div
        className="absolute inset-x-0 bottom-[26vh] h-[2px] opacity-60"
        style={{
          background: `linear-gradient(90deg, transparent, ${colors.primary}, ${colors.secondary}, transparent)`,
          boxShadow: `0 0 24px ${colors.primary}`,
        }}
      />

      {/* Subtle CRT Cabinet Bezel Vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 110px rgba(0, 0, 0, 0.85)",
        }}
      />
    </div>
  );
}
