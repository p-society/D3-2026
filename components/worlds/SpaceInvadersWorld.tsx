"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { SPONSOR_WAVE_IDS } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import {
  Mail,
  ExternalLink,
  Sparkles,
  Zap,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

// ============================================================================
// EXACT 1978 SPACE INVADERS FORMATION (5 ROWS x 11 COLS)
// ============================================================================
const GRID_COLS = 11;
const GRID_ROWS = 5;
const TOTAL_ENEMIES = GRID_COLS * GRID_ROWS; // 55 classic invaders

type AlienKind = "squid" | "crab_green" | "crab_cyan" | "octopus_magenta";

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
    row === 0
      ? "squid"
      : row === 1
      ? "crab_green"
      : row === 2 || row === 3
      ? "crab_cyan"
      : "octopus_magenta";
  return { id: idx, row, col, kind };
});

// Collectible coins hidden inside the 11x5 formation
const SPACE_COINS = [
  { id: "sponsors-coin-a", row: 1, col: 2 },
  { id: "sponsors-coin-b", row: 1, col: 8 },
  { id: "sponsors-coin-c", row: 3, col: 3 },
  { id: "sponsors-coin-d", row: 3, col: 7 },
];

interface Bullet {
  id: number;
  xPct: number;
  yPct: number;
}

function PixelAlien({
  kind,
}: {
  kind: AlienKind;
  size?: number;
}) {
  if (kind === "squid") {
    return (
      <svg
        viewBox="0 0 8 8"
        className="w-[min(82%,26px)] max-h-[85%] h-auto"
        shapeRendering="crispEdges"
      >
        <path
          d="M3 0h2v1H3V0zM2 1h4v1H2V1zM1 2h6v1H1V2zM0 3h2v1H0V3zm3 0h2v1H3V3zm3 0h2v1H6V3zM0 4h8v1H0V4zM2 5h1v1H2V5zm3 0h1v1H5V5zM1 6h1v1H1V6zm2 0h2v1H3V6zm3 0h1v1H6V6zM0 7h1v1H0V7zm2 0h1v1H2V7zm3 0h1v1H5V7zm2 0h1v1H7V7z"
          fill="#00ff00"
        />
      </svg>
    );
  }
  if (kind === "crab_green" || kind === "crab_cyan") {
    const color = kind === "crab_green" ? "#00ff00" : "#00ffff";
    return (
      <svg
        viewBox="0 0 11 8"
        className="w-[min(85%,30px)] max-h-[85%] h-auto"
        shapeRendering="crispEdges"
      >
        <path
          d="M2 0h1v1H2V0zm6 0h1v1H8V0zM3 1h1v1H3V1zm4 0h1v1H7V1zM2 2h7v1H2V2zM1 3h2v1H1V3zm3 0h3v1H4V3zm4 0h2v1H8V3zM0 4h11v1H0V4zM0 5h1v2H0V5zm2 0h7v1H2V5zm8 0h1v2h-1V5zM2 6h1v1H2V6zm6 0h1v1H8V6zM3 7h2v1H3V7zm3 0h2v1H6V7z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 12 8"
      className="w-[min(85%,30px)] max-h-[85%] h-auto"
      shapeRendering="crispEdges"
    >
      <path
        d="M4 0h4v1H4V0zM1 1h10v1H1V1zM0 2h12v1H0V2zM0 3h3v1H0V3zm5 0h2v1H5V3zm4 0h3v1H9V3zM0 4h12v1H0V4zM3 5h2v1H3V5zm4 0h2v1H7V5zM2 6h2v1H2V6zm3 0h2v1H5V6zm3 0h2v1H8V6zM0 7h2v1H0V7zm10 0h2v1h-2V7z"
        fill="#ff00ff"
      />
    </svg>
  );
}

// Exact 1978 Cyan Cannon + Red Laser Tip from screenshot
function PixelSpaceship() {
  return (
    <svg
      viewBox="0 0 15 10"
      className="w-[clamp(38px,10vw,54px)] h-auto"
      shapeRendering="crispEdges"
      aria-label="1978 Laser Cannon"
    >
      <rect x="7" y="0" width="1" height="3" fill="#ff0000" />
      <rect x="6" y="3" width="3" height="2" fill="#00ffff" />
      <rect x="1" y="5" width="13" height="2" fill="#00ffff" />
      <rect x="0" y="7" width="15" height="3" fill="#00ffff" />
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

  const [destroyedIds, setDestroyedIds] = useState<number[]>([]);
  const [shipX, setShipX] = useState(50);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [ufoX, setUfoX] = useState(12);
  const [ufoHit, setUfoHit] = useState(false);
  const [marchOffset, setMarchOffset] = useState(0);

  const playfieldRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const shipXRef = useRef(50);
  const bulletIdRef = useRef(1);
  const destroyedRef = useRef<number[]>([]);
  const ufoXRef = useRef(12);
  const ufoHitRef = useRef(false);

  const remainingEnemies = TOTAL_ENEMIES - destroyedIds.length;
  const allCleared = remainingEnemies === 0;

  useEffect(() => {
    destroyedRef.current = destroyedIds;
  }, [destroyedIds]);

  useEffect(() => {
    if (state.reducedMotion || allCleared) return;
    let dir = 1;
    let marchDir = 1;
    const t = window.setInterval(() => {
      setUfoX((prev) => {
        let next = prev + dir * 1.4;
        if (next > 92) {
          dir = -1;
          next = 92;
        } else if (next < 8) {
          dir = 1;
          next = 8;
        }
        ufoXRef.current = next;
        return next;
      });
      setMarchOffset((prev) => {
        const next = prev + marchDir * 0.45;
        if (next > 1.8) marchDir = -1;
        if (next < -1.8) marchDir = 1;
        return next;
      });
    }, 90);
    return () => window.clearInterval(t);
  }, [state.reducedMotion, allCleared]);

  const moveShip = useCallback((dx: number) => {
    setShipX((prev) => {
      const next = Math.min(95, Math.max(5, prev + dx));
      shipXRef.current = next;
      return next;
    });
  }, []);

  const setShipToClientX = useCallback((clientX: number) => {
    const el = playfieldRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.min(95, Math.max(5, ((clientX - rect.left) / rect.width) * 100));
    shipXRef.current = pct;
    setShipX(pct);
  }, []);

  const fireShot = useCallback(() => {
    if (destroyedRef.current.length >= TOTAL_ENEMIES) return;
    setBullets((prev) => [
      ...prev.slice(-14),
      { id: bulletIdRef.current++, xPct: shipXRef.current, yPct: 86 },
    ]);
  }, []);

  // Arrow / A-D keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        e.preventDefault();
        moveShip(-5);
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        moveShip(5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moveShip]);

  // Continuous auto-firing yellow laser stream
  useEffect(() => {
    if (allCleared) return;
    const fireInterval = window.setInterval(() => {
      setBullets((prev) => [
        ...prev.slice(-14),
        { id: bulletIdRef.current++, xPct: shipXRef.current, yPct: 86 },
      ]);
    }, 170);
    return () => window.clearInterval(fireInterval);
  }, [allCleared]);

  // Bullet collision against 11x5 enemy grid
  useEffect(() => {
    const tick = window.setInterval(() => {
      setBullets((prev) => {
        if (prev.length === 0) return prev;
        const nextBullets: Bullet[] = [];

        for (const b of prev) {
          const ny = b.yPct - 4.4;
          if (ny < 3) continue;

          let hit = false;

          if (!ufoHitRef.current && ny <= 8 && Math.abs(b.xPct - ufoXRef.current) < 5.5) {
            ufoHitRef.current = true;
            setUfoHit(true);
            collectCoin("sponsors-mystery-ufo", 15);
            playSfx("powerup");
            hit = true;
          }

          for (const cell of ENEMY_GRID) {
            if (destroyedRef.current.includes(cell.id)) continue;
            const cellCenterX = ((cell.col + 0.5) / GRID_COLS) * 100;
            const cellCenterY = 7 + ((cell.row + 0.5) / GRID_ROWS) * 74;

            if (
              Math.abs(b.xPct - cellCenterX) < 4.9 &&
              Math.abs(ny - cellCenterY) < 7.6
            ) {
              playSfx("laser");
              const nextCount = destroyedRef.current.length + 1;
              setDestroyedIds((curr) =>
                curr.includes(cell.id) ? curr : [...curr, cell.id]
              );

              const waveIdx = Math.min(
                SPONSOR_WAVE_IDS.length - 1,
                Math.floor(((nextCount - 1) / TOTAL_ENEMIES) * SPONSOR_WAVE_IDS.length)
              );
              clearSponsorWave(SPONSOR_WAVE_IDS[waveIdx], 5);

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
    }, 28);

    return () => window.clearInterval(tick);
  }, [clearSponsorWave, collectCoin, hasCollectedCoin, playSfx]);

  const handleClearAll = () => {
    playSfx("blip");
    setDestroyedIds(ENEMY_GRID.map((e) => e.id));
    clearAllSponsorWaves();
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white pt-14 sm:pt-16 relative overflow-x-hidden">
      {/* Deep-Space CRT Nebula + Starfield Void */}
      <div
        className="fixed inset-0 pointer-events-none opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 28%, rgba(0,255,255,0.08), transparent 35%), radial-gradient(circle at 82% 72%, rgba(255,0,255,0.08), transparent 35%), radial-gradient(1.5px 1.5px at 24px 36px, #ffffff, transparent), radial-gradient(1.5px 1.5px at 110px 140px, #00ff00, transparent), radial-gradient(1.5px 1.5px at 180px 70px, #00ffff, transparent), radial-gradient(1.5px 1.5px at 70px 190px, #ff00ff, transparent), radial-gradient(2px 2px at 150px 210px, #ffff00, transparent)",
          backgroundSize: "100% 100%, 100% 100%, 240px 240px, 240px 240px, 240px 240px, 240px 240px, 240px 240px",
        }}
      />
      {/* Pixel Ringed Planet (Top-Left) */}
      <svg
        viewBox="0 0 36 22"
        width={68}
        height={42}
        shapeRendering="crispEdges"
        className="fixed left-4 top-24 opacity-45 pointer-events-none hidden md:block"
        aria-hidden="true"
      >
        <rect x="12" y="4" width="12" height="14" fill="#00ffff" />
        <rect x="10" y="6" width="16" height="10" fill="#00ffff" />
        <rect x="14" y="6" width="4" height="3" fill="#00ff00" />
        <rect x="2" y="10" width="32" height="2" fill="#ff00ff" />
        <rect x="5" y="12" width="26" height="1" fill="#ffff00" />
      </svg>
      {/* Pixel Crescent Moon (Top-Right) */}
      <svg
        viewBox="0 0 16 16"
        width={38}
        height={38}
        shapeRendering="crispEdges"
        className="fixed right-6 top-24 opacity-45 pointer-events-none hidden md:block"
        aria-hidden="true"
      >
        <rect x="5" y="2" width="6" height="12" fill="#ffff00" />
        <rect x="3" y="4" width="4" height="8" fill="#ffff00" />
        <rect x="8" y="4" width="5" height="8" fill="#000000" />
      </svg>
      {/* Pixel Rocket (Mid-Left) */}
      <svg
        viewBox="0 0 14 20"
        width={28}
        height={40}
        shapeRendering="crispEdges"
        className="fixed left-5 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none hidden lg:block"
        aria-hidden="true"
      >
        <rect x="6" y="1" width="2" height="3" fill="#ff0000" />
        <rect x="5" y="4" width="4" height="8" fill="#ffffff" />
        <rect x="6" y="6" width="2" height="2" fill="#00ffff" />
        <rect x="3" y="9" width="2" height="4" fill="#ff0000" />
        <rect x="9" y="9" width="2" height="4" fill="#ff0000" />
        <rect x="5" y="13" width="4" height="3" fill="#ffff00" />
      </svg>
      {/* Pixel Asteroid Cluster (Mid-Right) */}
      <svg
        viewBox="0 0 18 14"
        width={40}
        height={30}
        shapeRendering="crispEdges"
        className="fixed right-5 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none hidden lg:block"
        aria-hidden="true"
      >
        <rect x="4" y="2" width="8" height="7" fill="#64748b" />
        <rect x="3" y="4" width="10" height="4" fill="#94a3b8" />
        <rect x="6" y="4" width="2" height="2" fill="#334155" />
        <rect x="13" y="9" width="4" height="3" fill="#64748b" />
      </svg>
      {/* Pixel Satellite (Bottom-Left) */}
      <svg
        viewBox="0 0 20 12"
        width={48}
        height={28}
        shapeRendering="crispEdges"
        className="fixed left-6 bottom-20 opacity-45 pointer-events-none hidden lg:block"
        aria-hidden="true"
      >
        <rect x="8" y="3" width="4" height="6" fill="#00ff00" />
        <rect x="2" y="4" width="5" height="4" fill="#00ffff" />
        <rect x="13" y="4" width="5" height="4" fill="#00ffff" />
        <rect x="9" y="1" width="2" height="2" fill="#ffff00" />
      </svg>
      {/* Pixel Shooting Star / Comet (Bottom-Right) */}
      <svg
        viewBox="0 0 24 10"
        width={56}
        height={24}
        shapeRendering="crispEdges"
        className="fixed right-8 bottom-24 opacity-45 pointer-events-none hidden lg:block"
        aria-hidden="true"
      >
        <rect x="16" y="2" width="6" height="6" fill="#ffff00" />
        <rect x="10" y="4" width="6" height="2" fill="#ff00ff" />
        <rect x="4" y="5" width="6" height="1" fill="#00ffff" />
      </svg>

      {/* SINGLE-SCREEN 1978 SPACE INVADERS ARENA */}
      <section className="relative w-full h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] flex flex-col justify-between px-2.5 sm:px-6 pt-2 sm:pt-3 pb-2 sm:pb-3 z-10">
        {/* Top 1978 Space Invaders Arcade Scoreboard */}
        <div className="max-w-7xl mx-auto w-full bg-black border-2 border-[#00ff00] px-2.5 sm:px-4 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
          <div className="flex items-center gap-3 sm:gap-5 font-pixel text-[8px] sm:text-[10px]">
            <div>
              <p className="text-white">SCORE&lt;1&gt;</p>
              <p className="text-[#00ff00]">
                {String((TOTAL_ENEMIES - remainingEnemies) * 20).padStart(4, "0")}
              </p>
            </div>
            <div>
              <p className="text-white">HI-SCORE</p>
              <p className="text-[#ffff00]">1100</p>
            </div>
            <div className="hidden sm:block">
              <p className="text-white">INVADERS</p>
              <p className="text-[#ff00ff]">×{String(remainingEnemies).padStart(2, "0")}</p>
            </div>
            <p className="hidden lg:block text-[#00ffff] text-[8px]">
              DRAG / CLICK / ARROWS TO AIM &amp; REVEAL SPONSORS
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearAll}
              disabled={allCleared}
              className={`px-4 py-1.5 font-pixel text-[9px] font-bold border-2 flex items-center gap-1.5 ${
                allCleared
                  ? "bg-zinc-900 text-zinc-500 border-zinc-700 cursor-default"
                  : "bg-[#ffff00] hover:bg-[#fde047] text-black border-white cursor-pointer"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{allCleared ? "ALL CLEARED" : "CLEAR ALL"}</span>
            </button>
          </div>
        </div>

        {/* PLAYFIELD: Fits cleanly inside one computer screen, mouse/touch drag moves cannon X-axis */}
        <div
          ref={playfieldRef}
          onPointerDown={(e) => {
            isDraggingRef.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore if pointer capture is unsupported
            }
            setShipToClientX(e.clientX);
            fireShot();
          }}
          onPointerMove={(e) => {
            if (isDraggingRef.current) {
              setShipToClientX(e.clientX);
            }
          }}
          onPointerUp={(e) => {
            isDraggingRef.current = false;
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {
              // Ignore
            }
          }}
          onPointerCancel={() => {
            isDraggingRef.current = false;
          }}
          onTouchStart={(e) => {
            if (e.touches.length > 0) {
              isDraggingRef.current = true;
              setShipToClientX(e.touches[0].clientX);
              fireShot();
            }
          }}
          onTouchMove={(e) => {
            if (e.touches.length > 0) {
              isDraggingRef.current = true;
              setShipToClientX(e.touches[0].clientX);
            }
          }}
          onTouchEnd={() => {
            isDraggingRef.current = false;
          }}
          className="relative max-w-7xl mx-auto w-full flex-1 min-h-0 overflow-hidden border-2 border-[#00ff00]/60 border-b-4 border-b-[#00ff00] bg-black cursor-grab active:cursor-grabbing select-none touch-none"
        >
          {/* UNDERNEATH: Sponsor Showcase (Hidden under opaque black invader cells until cleared!) */}
          <div className="absolute inset-0 flex flex-col items-center p-[clamp(0.4rem,1.5dvh,1.5rem)] text-center bg-[#020308] overflow-y-auto overflow-x-hidden">
            <div className="my-auto w-full flex flex-col items-center">
            <p className="font-pixel text-[clamp(7px,min(2.2vw,1.6dvh),12px)] text-[#00ff00] tracking-widest mb-[clamp(2px,0.8dvh,8px)]">
              D³ FEST &apos;26 // SPONSORS &amp; ALLIES SHOWCASE
            </p>
            <h1 className="font-pixel text-[clamp(0.9rem,min(4.2vw,4dvh),2.75rem)] leading-tight text-white mb-[clamp(6px,2dvh,24px)]">
              OUR <span className="text-[#ffff00]">2026</span> SPONSORS
            </h1>

            <div className="w-full max-w-5xl grid grid-cols-2 sm:grid-cols-4 gap-[clamp(0.35rem,1.4dvh,1.25rem)] items-stretch justify-items-center">
              <div className="flex flex-col items-center justify-center gap-[clamp(2px,0.8dvh,8px)] p-[clamp(0.3rem,1.2dvh,0.85rem)] border-2 border-[#00ff00]/50 bg-black w-full">
                <div className="relative w-full max-w-[150px] h-[clamp(1.75rem,min(10vw,9dvh),5.5rem)]">
                  <Image
                    src="/assets/eventopia.png"
                    alt="Eventopia — Outreach Partner"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[clamp(6.5px,min(2vw,1.3dvh),10px)] text-[#00ff00] leading-tight">
                  OUTREACH PARTNER
                </span>
              </div>

              <div className="flex flex-col items-center justify-center gap-[clamp(2px,0.8dvh,8px)] p-[clamp(0.3rem,1.2dvh,0.85rem)] border-2 border-[#00ffff]/50 bg-black w-full">
                <div className="relative w-full max-w-[130px] h-[clamp(1.75rem,min(10vw,9dvh),5.5rem)]">
                  <Image
                    src="/assets/techsoc.jpg"
                    alt="TechSoc IIIT-BH"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[clamp(6.5px,min(2vw,1.3dvh),10px)] text-[#00ffff] leading-tight">
                  TECHSOC IIIT-BH
                </span>
              </div>

              <div className="flex flex-col items-center justify-center gap-[clamp(2px,0.8dvh,8px)] p-[clamp(0.3rem,1.2dvh,0.85rem)] border-2 border-[#ff00ff]/50 bg-black w-full">
                <div className="relative w-full max-w-[130px] h-[clamp(1.75rem,min(10vw,9dvh),5.5rem)]">
                  <Image
                    src="/assets/tars.jpg"
                    alt="TARS IIIT-BH"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[clamp(6.5px,min(2vw,1.3dvh),10px)] text-[#ff00ff] leading-tight">
                  TARS IIIT-BH
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-[clamp(0.3rem,1.2dvh,1rem)] border-2 border-[#ffff00]/60 bg-black w-full">
                <Sparkles className="w-[clamp(14px,3dvh,28px)] h-[clamp(14px,3dvh,28px)] text-[#ffff00] mb-[clamp(2px,0.8dvh,8px)]" />
                <span className="font-pixel text-[clamp(6.5px,min(2vw,1.3dvh),10px)] text-white leading-snug">
                  TITLE &amp; TRACK SPONSORS
                </span>
                <span className="font-vt323 text-[clamp(0.85rem,min(3.5vw,2.5dvh),1.25rem)] text-[#00ff00] leading-tight mt-0.5">
                  LINEUP REVEALING SOON
                </span>
              </div>
            </div>
            </div>
          </div>

          {/* Solid Opaque Black Top Strip behind Mystery UFO */}
          {!allCleared && (
            <div className="absolute inset-x-0 top-0 h-[7%] bg-black z-15 pointer-events-none" />
          )}

          {/* Mystery Red UFO at Top */}
          {!ufoHit && !allCleared && (
            <div
              className="absolute top-1 -translate-x-1/2 z-30 pointer-events-none transition-all duration-75"
              style={{ left: `${ufoX}%` }}
              title="Mystery UFO (+15 Coins)"
            >
              <svg viewBox="0 0 16 7" width={46} height={20} shapeRendering="crispEdges">
                <rect x="5" y="0" width="6" height="2" fill="#ff0000" />
                <rect x="2" y="2" width="12" height="2" fill="#ff0000" />
                <rect x="0" y="4" width="16" height="2" fill="#ff0000" />
                <rect x="3" y="3" width="2" height="1" fill="#ffff00" />
                <rect x="7" y="3" width="2" height="1" fill="#ffff00" />
                <rect x="11" y="3" width="2" height="1" fill="#ffff00" />
              </svg>
            </div>
          )}

          {/* OPAQUE 1978 11x5 INVADER GRID (Hides sponsor section cleanly until destroyed!) */}
          <div
            className="absolute inset-x-0 top-[7%] bottom-[19%] grid gap-0 z-20 transition-transform duration-75"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
              transform: `translateX(${marchOffset}%)`,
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
                      : "bg-black"
                  }`}
                >
                  {!isDead && (
                    <div className="flex flex-col items-center gap-0.5">
                      <PixelAlien kind={cell.kind} size={28} />
                      {hasCoin && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ffff00] border border-amber-700" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Solid Opaque Black Bottom Strip behind Bunkers & Cannon until cleared */}
          {!allCleared && (
            <div className="absolute inset-x-0 bottom-0 h-[19%] bg-black z-15 pointer-events-none" />
          )}

          {/* Classic 1978 Yellow Vertical Laser Bolts */}
          {bullets.map((b) => (
            <div
              key={b.id}
              className="absolute -translate-x-1/2 w-1 h-4 bg-[#ffff00] pointer-events-none z-30"
              style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
            />
          ))}

          {/* 4 Classic 1978 RED Pixel Shield Bunkers */}
          <div className="absolute inset-x-[clamp(1rem,6vw,6rem)] bottom-[clamp(2.2rem,5.5dvh,3rem)] flex justify-between pointer-events-none z-25">
            {[0, 1, 2, 3].map((b) => (
              <div
                key={b}
                className="w-[clamp(32px,10vw,80px)] h-[clamp(14px,3dvh,28px)] bg-[#ff0000]"
                style={{
                  clipPath:
                    "polygon(15% 0, 85% 0, 100% 25%, 100% 100%, 72% 100%, 62% 62%, 38% 62%, 28% 100%, 0 100%, 0 25%)",
                }}
              />
            ))}
          </div>

          {/* 1978 Cyan + Red Cannon at Bottom (Moves on X-axis via mouse drag/click/keys) */}
          <div
            className="absolute -translate-x-1/2 bottom-2 pointer-events-none z-30 transition-[left] duration-75 ease-out"
            style={{ left: `${shipX}%` }}
          >
            <PixelSpaceship />
          </div>
        </div>

        {/* Mobile Touch Arrow Buttons */}
        <div className="flex sm:hidden items-center justify-center gap-4 mt-2 shrink-0">
          <button
            type="button"
            onClick={() => moveShip(-8)}
            aria-label="Move Left"
            className="p-2.5 bg-black border-2 border-[#00ffff] text-[#00ffff] flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => moveShip(8)}
            aria-label="Move Right"
            className="p-2.5 bg-black border-2 border-[#00ffff] text-[#00ffff] flex items-center justify-center"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* SPONSORSHIP INQUIRY & BROCHURE */}
      <section className='max-w-6xl mx-auto px-3 sm:px-6 pt-8 pb-20 relative z-10'>
        {/* 1978 Arcade Command Console: Become a Sponsor */}
        <div className="bg-black border-2 border-[#00ff00] p-6 sm:p-8 mb-10">
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#00ff00]/40 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <PixelAlien kind="crab_green" size={26} />
              <h2 className="font-pixel text-sm sm:text-lg text-[#00ff00]">
                INSERT COIN // SPONSOR {FEST_CONFIG.name}
              </h2>
            </div>
            <span className="hidden sm:inline font-pixel text-[8px] text-[#ffff00]">
              CREDIT 01
            </span>
          </div>

          <p className="font-vt323 text-xl text-white leading-relaxed mb-5">
            Connect with <span className="text-[#00ffff]">{FEST_CONFIG.stats.participants}</span> passionate engineers, developers, designers, and innovators across <span className="text-[#ffff00]">{FEST_CONFIG.stats.colleges}</span> colleges. Partner with East India&apos;s premier techfest at {FEST_CONFIG.organization}.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 font-vt323 text-xl">
            {FEST_CONFIG.contactEmails.map((email) => (
              <a
                key={email}
                href={`mailto:${email}?subject=Sponsorship%20Inquiry%20-%20D3%20Fest%202026`}
                onClick={() => playSfx("coin")}
                className="flex items-center gap-2.5 p-3 bg-black border-2 border-[#00ffff]/50 hover:border-[#ffff00] hover:text-[#ffff00] transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-[#00ff00] shrink-0" />
                <span>{email}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="https://drive.google.com/file/d/1Hz0RGBkxDozDNlI-VT3h-9-4tyr4WYaF/view?usp=drivesdk"
              target="_blank"
              rel="noreferrer"
              onClick={() => playSfx("powerup")}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#ff00ff] hover:bg-[#f0abfc] text-black font-pixel text-[10px] font-bold border-2 border-white"
            >
              <span>SPONSORSHIP BROCHURE</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="mt-5 p-3 bg-black border border-[#ff0000]/70 flex items-center gap-2.5 text-zinc-200 font-vt323 text-base">
            <ShieldAlert className="w-4 h-4 text-[#ff0000] shrink-0" />
            <span>
              All corporate sponsorship slots, title rights, and track bounties are managed by the IIIT Bhubaneswar Technical Society.
            </span>
          </div>
        </div>

        {/* 1978 Arcade Portal -> Partners */}
        <div className="flex justify-center">
          <Link
            href="/partners"
            onClick={() => playSfx("powerup")}
            className="flex items-center gap-3 sm:gap-4 px-4 sm:px-7 py-3 sm:py-4 bg-black hover:bg-[#00ff00]/10 border-4 border-[#00ffff] hover:border-[#ffff00] transition-all max-w-full"
          >
            <PixelSpaceship />
            <div>
              <p className="font-pixel text-[10px] text-[#00ff00]">NEXT: PARTNERS &amp; ALLIES</p>
              <p className="font-vt323 text-xl text-white">
                Explore Societies &amp; Community Partners →
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
