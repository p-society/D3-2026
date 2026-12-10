"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { SPONSOR_WAVE_IDS } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import {
  Rocket,
  Mail,
  ExternalLink,
  Sparkles,
  Zap,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

const GRID_COLS = 8;
const GRID_ROWS = 4;
const TOTAL_ENEMIES = GRID_COLS * GRID_ROWS; // 32 individual enemies covering the whole space

type AlienKind = "squid" | "ufo" | "bug" | "fighter";

interface EnemyCell {
  id: number;
  row: number;
  col: number;
  kind: AlienKind;
}

const ENEMY_GRID: EnemyCell[] = Array.from({ length: TOTAL_ENEMIES }, (_, idx) => {
  const row = Math.floor(idx / GRID_COLS);
  const col = idx % GRID_COLS;
  const kind: AlienKind =
    row === 0 ? "squid" : row === 1 ? "ufo" : row === 2 ? "bug" : "fighter";
  return { id: idx, row, col, kind };
});

// Collectible coins scattered inside the formation
const SPACE_COINS = [
  { id: "sponsors-coin-a", row: 1, col: 2 },
  { id: "sponsors-coin-b", row: 1, col: 5 },
  { id: "sponsors-coin-c", row: 2, col: 1 },
  { id: "sponsors-coin-d", row: 2, col: 6 },
];

interface Bullet {
  id: number;
  xPct: number;
  yPct: number;
}

function PixelAlien({ kind }: { kind: AlienKind }) {
  if (kind === "squid") {
    return (
      <svg viewBox="0 0 11 8" width={36} height={26} shapeRendering="crispEdges">
        <path
          d="M4 0h3v1H4V0zM3 1h5v1H3V1zM2 2h7v2H2V2zM3 3h1v1H3V3zm4 0h1v1H7V3zM1 4h9v1H1V4zM2 5h1v2H2V5zm3 0h1v2H5V5zm3 0h1v2H8V5zM1 7h1v1H1V7zm8 0h1v1H9V7z"
          fill="#ef4444"
        />
        <rect x="3" y="3" width="1" height="1" fill="#ffffff" />
        <rect x="7" y="3" width="1" height="1" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === "ufo") {
    return (
      <svg viewBox="0 0 12 8" width={38} height={26} shapeRendering="crispEdges">
        <rect x="4" y="0" width="4" height="2" fill="#38bdf8" />
        <rect x="2" y="2" width="8" height="3" fill="#a855f7" />
        <rect x="5" y="2" width="2" height="2" fill="#39ff14" />
        <rect x="1" y="5" width="10" height="1" fill="#e2e8f0" />
        <rect x="2" y="6" width="2" height="2" fill="#f97316" />
        <rect x="8" y="6" width="2" height="2" fill="#f97316" />
      </svg>
    );
  }
  if (kind === "bug") {
    return (
      <svg viewBox="0 0 11 8" width={36} height={26} shapeRendering="crispEdges">
        <path
          d="M2 0h1v1H2V0zm6 0h1v1H8V0zM3 1h1v1H3V1zm4 0h1v1H7V1zM2 2h7v1H2V2zM1 3h2v1H1V3zm3 0h3v1H4V3zm4 0h2v1H8V3zM0 4h11v1H0V4zM0 5h1v2H0V5zm2 0h7v1H2V5zm8 0h1v2h-1V5zM2 6h1v1H2V6zm6 0h1v1H8V6zM3 7h2v1H3V7zm3 0h2v1H6V7z"
          fill="#22c55e"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 10 8" width={34} height={26} shapeRendering="crispEdges">
      <rect x="2" y="0" width="2" height="2" fill="#facc15" />
      <rect x="6" y="0" width="2" height="2" fill="#facc15" />
      <rect x="1" y="2" width="8" height="4" fill="#eab308" />
      <rect x="3" y="3" width="1" height="1" fill="#0f172a" />
      <rect x="6" y="3" width="1" height="1" fill="#0f172a" />
      <rect x="0" y="6" width="10" height="2" fill="#fde047" />
    </svg>
  );
}

function PixelSpaceship() {
  return (
    <svg viewBox="0 0 14 12" width={54} height={46} shapeRendering="crispEdges" aria-label="Spaceship">
      <rect x="6" y="0" width="2" height="2" fill="#e2e8f0" />
      <rect x="5" y="2" width="4" height="3" fill="#f8fafc" />
      <rect x="6" y="3" width="2" height="2" fill="#38bdf8" />
      <rect x="3" y="5" width="8" height="4" fill="#3b82f6" />
      <rect x="1" y="7" width="12" height="3" fill="#2563eb" />
      <rect x="5" y="6" width="4" height="3" fill="#ef4444" />
      <rect x="6" y="10" width="2" height="2" fill="#f97316" />
    </svg>
  );
}

export function SpaceInvadersWorld() {
  const {
    state,
    clearSponsorWave,
    clearAllSponsorWaves,
    collectCoin,
    hasCollectedCoin,
  } = usePlayer();
  const { playSfx } = useRetroAudio();

  // Resets on every page visit so enemy ships reappear when reopening /sponsors
  const [destroyedIds, setDestroyedIds] = useState<number[]>([]);
  const [shipX, setShipX] = useState(50);
  const [bullets, setBullets] = useState<Bullet[]>([]);

  const shipXRef = useRef(50);
  const bulletIdRef = useRef(1);
  const destroyedRef = useRef<number[]>([]);
  destroyedRef.current = destroyedIds;

  const remainingEnemies = TOTAL_ENEMIES - destroyedIds.length;
  const allCleared = remainingEnemies === 0;

  const moveShip = useCallback((dx: number) => {
    setShipX((prev) => {
      const next = Math.min(95, Math.max(5, prev + dx));
      shipXRef.current = next;
      return next;
    });
  }, []);

  // Arrow keys ONLY for controlling the spaceship
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        moveShip(-5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        moveShip(5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moveShip]);

  // Continuous auto-firing chevron laser stream
  useEffect(() => {
    if (allCleared) return;
    const fireInterval = window.setInterval(() => {
      setBullets((prev) => [
        ...prev.slice(-14),
        { id: bulletIdRef.current++, xPct: shipXRef.current, yPct: 86 },
      ]);
    }, 180);
    return () => window.clearInterval(fireInterval);
  }, [allCleared]);

  // Bullet collision against the 8x4 enemy grid covering the whole space
  useEffect(() => {
    const tick = window.setInterval(() => {
      setBullets((prev) => {
        if (prev.length === 0) return prev;
        const nextBullets: Bullet[] = [];

        for (const b of prev) {
          const ny = b.yPct - 4.2;
          if (ny < 4) continue;

          let hit = false;

          // Check enemy cells (grid occupies top 8%..72% vertically, 0%..100% horizontally)
          for (const cell of ENEMY_GRID) {
            if (destroyedRef.current.includes(cell.id)) continue;
            const cellCenterX = ((cell.col + 0.5) / GRID_COLS) * 100;
            const cellCenterY = 12 + cell.row * 16;

            if (
              Math.abs(b.xPct - cellCenterX) < 6.2 &&
              Math.abs(ny - cellCenterY) < 7.5
            ) {
              playSfx("laser");
              const nextCount = destroyedRef.current.length + 1;
              setDestroyedIds((curr) =>
                curr.includes(cell.id) ? curr : [...curr, cell.id]
              );

              // Map progress across the 5 waves for coin/achievement tracking
              const waveIdx = Math.min(
                SPONSOR_WAVE_IDS.length - 1,
                Math.floor(((nextCount - 1) / TOTAL_ENEMIES) * SPONSOR_WAVE_IDS.length)
              );
              clearSponsorWave(SPONSOR_WAVE_IDS[waveIdx], 5);

              // Collect coin if cell holds one
              const coin = SPACE_COINS.find(
                (c) => c.row === cell.row && c.col === cell.col
              );
              if (coin && !hasCollectedCoin(coin.id)) {
                collectCoin(coin.id, 3);
              }

              hit = true;
              break;
            }
          }

          if (!hit) {
            nextBullets.push({ ...b, yPct: ny });
          }
        }
        return nextBullets;
      });
    }, 30);

    return () => window.clearInterval(tick);
  }, [clearSponsorWave, collectCoin, hasCollectedCoin, playSfx]);

  const handleClearAll = () => {
    playSfx("blip");
    setDestroyedIds(ENEMY_GRID.map((e) => e.id));
    clearAllSponsorWaves();
  };

  return (
    <div className="min-h-screen bg-[#130924] text-white pt-14 sm:pt-16 relative overflow-hidden">
      {/* Cosmic Pixel Stars & Planets Background (matching reference vibe) */}
      <div
        className="fixed inset-0 pointer-events-none opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(2px 2px at 24px 36px, #fff, transparent), radial-gradient(2px 2px at 110px 140px, #38bdf8, transparent), radial-gradient(2px 2px at 180px 70px, #f472b6, transparent), radial-gradient(1.5px 1.5px at 70px 190px, #fde047, transparent)",
          backgroundSize: "220px 220px",
        }}
      />
      {/* Pixel Planets */}
      <div className="fixed left-6 top-32 w-12 h-12 rounded-full bg-[#38bdf8] border-2 border-[#22c55e] opacity-40 pointer-events-none" />
      <div className="fixed right-8 top-28 w-10 h-10 rounded-full bg-[#c084fc] opacity-40 pointer-events-none" />
      <div className="fixed left-12 bottom-36 w-12 h-12 rounded-full bg-[#ef4444] opacity-35 pointer-events-none" />
      <div className="fixed right-12 bottom-28 w-12 h-12 rounded-full bg-[#cbd5e1] opacity-35 pointer-events-none" />

      {/* FULL-SPACE INTERACTIVE ARENA */}
      <section className="relative w-full min-h-[82vh] flex flex-col justify-between px-3 sm:px-6 pt-5 pb-6 z-10">
        {/* Top Arcade Status Bar */}
        <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-xs text-[#22c55e]">
              ×{String(remainingEnemies).padStart(3, "0")}
            </span>
            <span className="font-vt323 text-lg text-purple-200">
              Use Arrow Keys (← / →) to steer the auto-firing ship!
            </span>
          </div>

          <button
            type="button"
            onClick={handleClearAll}
            disabled={allCleared}
            className={`px-4 py-2 font-pixel text-[10px] font-bold border-2 flex items-center gap-1.5 ${
              allCleared
                ? "bg-zinc-900 text-zinc-500 border-zinc-700 cursor-default"
                : "bg-[#ffe600] hover:bg-[#fde047] text-black border-white cursor-pointer"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{allCleared ? "ALL CLEARED" : "CLEAR ALL"}</span>
          </button>
        </div>

        {/* FULL-SPACE PLAYFIELD: Big Sponsor Showcase Underneath + 8x4 Enemy Grid Covering It */}
        <div className="relative max-w-7xl mx-auto w-full flex-1 min-h-[540px] sm:min-h-[600px] overflow-hidden">
          {/* UNDERNEATH: Full-Space Sponsor Showcase & Logos (revealed piece by piece!) */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-8 text-center">
            <p className="font-pixel text-[10px] sm:text-xs text-[#39ff14] tracking-widest mb-2">
              D³ FEST &apos;26 // SPONSORS &amp; ALLIES SHOWCASE
            </p>
            <h1 className="font-pixel text-2xl sm:text-5xl text-white mb-6">
              OUR <span className="text-[#ffe600]">2026</span> SPONSORS
            </h1>

            {/* Big Sponsor Logos & Slots Display */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 items-center justify-items-center mb-6">
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-40 h-24 sm:w-48 sm:h-28">
                  <Image
                    src="/assets/eventopia.png"
                    alt="Eventopia — Outreach Partner"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[8px] text-[#ffe600]">
                  OUTREACH PARTNER
                </span>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="relative w-32 h-24 sm:w-40 sm:h-28">
                  <Image
                    src="/assets/logo.png"
                    alt="TechSoc IIIT-BH"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[8px] text-[#00f0ff]">
                  TECHSOC IIIT-BH
                </span>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="relative w-32 h-24 sm:w-40 sm:h-28">
                  <Image
                    src="/D3logo.png"
                    alt="D3 Fest 2026"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[8px] text-[#ff7bf5]">
                  ARS IIIT-BH
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-4">
                <Sparkles className="w-8 h-8 text-[#39ff14] mb-2" />
                <span className="font-pixel text-[9px] text-white">
                  2026 TITLE &amp; TRACK SPONSORS
                </span>
                <span className="font-vt323 text-lg text-[#ffe600]">
                  LINEUP REVEALING SOON
                </span>
              </div>
            </div>
          </div>

          {/* COVERING THE WHOLE SPACE: 8x4 Enemy Ship Grid */}
          <div
            className="absolute inset-x-0 top-6 bottom-24 grid gap-2 sm:gap-3 z-20"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
          >
            {ENEMY_GRID.map((cell) => {
              const isDead = destroyedIds.includes(cell.id);
              const hasCoin = SPACE_COINS.find(
                (c) => c.row === cell.row && c.col === cell.col && !hasCollectedCoin(c.id)
              );

              return (
                <div
                  key={cell.id}
                  className={`flex items-center justify-center transition-all duration-150 ${
                    isDead
                      ? "opacity-0 pointer-events-none scale-75"
                      : "bg-[#130924]/92"
                  }`}
                >
                  {!isDead && (
                    <div className="flex flex-col items-center gap-1">
                      <PixelAlien kind={cell.kind} />
                      {hasCoin && (
                        <span className="w-3 h-3 rounded-full bg-[#ffe600] border border-amber-700" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Cyan Chevron Laser Stream */}
          {bullets.map((b) => (
            <div
              key={b.id}
              className="absolute -translate-x-1/2 font-pixel text-[10px] text-[#38bdf8] leading-none pointer-events-none z-30"
              style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
            >
              ^
            </div>
          ))}

          {/* Controllable Spaceship at Bottom */}
          <div
            className="absolute -translate-x-1/2 bottom-2 pointer-events-none z-30 transition-all duration-75"
            style={{ left: `${shipX}%` }}
          >
            <PixelSpaceship />
          </div>
        </div>

        {/* Mobile Touch Arrow Buttons */}
        <div className="flex sm:hidden items-center justify-center gap-4 mt-3">
          <button
            type="button"
            onClick={() => moveShip(-8)}
            className="px-5 py-2.5 bg-black/80 border-2 border-[#38bdf8] text-[#38bdf8] font-pixel text-xs flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> LEFT
          </button>
          <button
            type="button"
            onClick={() => moveShip(8)}
            className="px-5 py-2.5 bg-black/80 border-2 border-[#38bdf8] text-[#38bdf8] font-pixel text-xs flex items-center gap-1"
          >
            RIGHT <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Sponsorship Brochure & Direct Pitch Section Below */}
      <section className="max-w-6xl mx-auto px-3 sm:px-6 pb-20 relative z-10">
        <div className="bg-black/85 border-2 border-[#ffe600] p-6 sm:p-8 mb-10">
          <div className="flex items-center gap-2.5 border-b border-white/15 pb-3 mb-4">
            <Sparkles className="w-5 h-5 text-[#ffe600]" />
            <h2 className="font-pixel text-base sm:text-xl text-[#ffe600]">
              INTERESTED IN SPONSORING {FEST_CONFIG.name}?
            </h2>
          </div>

          <p className="font-vt323 text-xl text-zinc-200 leading-relaxed mb-5">
            Connect with {FEST_CONFIG.stats.participants} passionate engineers, developers, designers, and innovators across {FEST_CONFIG.stats.colleges} colleges. Partner with East India&apos;s premier techfest at {FEST_CONFIG.organization}.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 font-vt323 text-xl">
            {FEST_CONFIG.contactEmails.map((email) => (
              <a
                key={email}
                href={`mailto:${email}?subject=Sponsorship%20Inquiry%20-%20D3%20Fest%202026`}
                onClick={() => playSfx("coin")}
                className="flex items-center gap-2.5 p-3 bg-[#080d14] border border-white/20 hover:border-[#39ff14] hover:text-[#39ff14]"
              >
                <Mail className="w-4 h-4 text-[#39ff14] shrink-0" />
                <span>{email}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
              target="_blank"
              rel="noreferrer"
              onClick={() => playSfx("powerup")}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#ff7bf5] text-black font-pixel text-[10px] font-bold border-2 border-white"
            >
              <span>DOWNLOAD SPONSORSHIP BROCHURE</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="mailto:dcube_techfest@iiit-bh.ac.in?subject=Sponsorship%20Inquiry%20-%20D3%20Fest%202026"
              onClick={() => playSfx("coin")}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#00f0ff] text-black font-pixel text-[10px] font-bold border-2 border-white"
            >
              <span>SEND DIRECT PITCH</span>
              <Mail className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="mt-5 p-3 bg-[#080d14] border border-white/10 flex items-center gap-2.5 text-zinc-400 font-vt323 text-base">
            <ShieldAlert className="w-4 h-4 text-[#ffe600] shrink-0" />
            <span>
              All corporate sponsorship slots, title rights, and track bounties are managed by the IIIT Bhubaneswar Technical Society.
            </span>
          </div>
        </div>

        {/* Space Portal -> Partners */}
        <div className="flex justify-center">
          <Link
            href="/partners"
            onClick={() => playSfx("powerup")}
            className="flex items-center gap-4 px-7 py-4 bg-[#07140d] hover:bg-[#0d2618] border-4 border-[#39ff14] shadow-[0_0_25px_rgba(57,255,20,0.3)] transition-all"
          >
            <Rocket className="w-7 h-7 text-[#39ff14]" />
            <div>
              <p className="font-pixel text-[10px] text-[#39ff14]">HYPERSPACE PORTAL</p>
              <p className="font-vt323 text-xl text-white">
                Warp to World 06: Character Select (Partners) →
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
