"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { usePlayer } from "@/lib/player-context";
import { WORLDS, BONUS_PORTALS, type WorldDefinition } from "@/lib/arcade-data";
import { PixelAvatar } from "./PixelAvatar";
import { useRetroAudio } from "@/components/retro-audio";
import {
  Volume2,
  VolumeX,
  Trophy,
  ChevronDown,
  X,
  Map as MapIcon,
  Monitor,
  CalendarDays,
  FileText,
} from "lucide-react";

function getWorldForPath(pathname: string): WorldDefinition {
  if (pathname === "/") return WORLDS[0];
  const match = WORLDS.find((w) => w.href !== "/" && pathname.startsWith(w.href));
  return match ?? WORLDS[0];
}

export function GlobalHUD() {
  const pathname = usePathname();
  const currentWorld = getWorldForPath(pathname);
  const { state, hydrated, setProfileOpen, visitWorld, toggleCrt } = usePlayer();
  const { soundEnabled, toggleAudio, playSfx } = useRetroAudio();
  const [worldMenuOpen, setWorldMenuOpen] = useState(false);

  // Track world visit (only for the 7 core worlds)
  useEffect(() => {
    if (!hydrated) return;
    if (pathname === "/" || WORLDS.some((w) => w.href !== "/" && pathname.startsWith(w.href))) {
      visitWorld(currentWorld.id);
    }
  }, [hydrated, pathname, currentWorld.id, visitWorld]);

  // Keyboard shortcut 'M' to toggle Quick Warp Map
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.toLowerCase() === "m") {
        setWorldMenuOpen((o) => !o);
      } else if (e.key === "Escape") {
        setWorldMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isLightHud = currentWorld.id === "merch";

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 select-none transition-colors duration-300"
      style={{
        backgroundColor: currentWorld.hudBg,
        borderBottom: `2px solid ${currentWorld.hudBorder}`,
        boxShadow: `0 4px 20px rgba(0, 0, 0, 0.25)`,
      }}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Left: Logo + Current World Badge */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            onClick={() => playSfx("blip")}
            className="flex items-center gap-2 shrink-0"
            aria-label="D3 Fest 2026 Home"
          >
            <div className="relative w-20 sm:w-28 h-8 sm:h-9">
              <Image
                src="/assets/logo.png"
                alt="D³ FEST '26"
                fill
                priority
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Center: Direct 7-World Quick Nav (Desktop lg+) */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="World Navigation"
        >
          {WORLDS.map((w) => {
            const active = w.id === currentWorld.id;
            return (
              <Link
                key={w.id}
                href={w.href}
                onClick={() => playSfx("blip")}
                className={`px-2.5 py-1.5 font-pixel text-[9px] uppercase tracking-wider border transition-all ${
                  active
                    ? isLightHud
                      ? "text-white font-bold scale-105"
                      : "text-black font-bold scale-105"
                    : isLightHud
                    ? "bg-white text-slate-800 border-slate-300 hover:border-slate-900"
                    : "bg-black/50 text-zinc-200 border-white/15 hover:border-white/60 hover:text-white"
                }`}
                style={
                  active
                    ? {
                        backgroundColor: w.accent,
                        borderColor: "#ffffff",
                        boxShadow: `0 0 12px ${w.accent}80`,
                      }
                    : undefined
                }
              >
                {w.shortName}
              </Link>
            );
          })}
        </nav>

        {/* Right: HUD Stats (Lives, Coins, Profile, Audio, World Select) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Decorative Lives (3 Hearts) */}
          <div
            className="hidden md:flex items-center gap-0.5 px-2 py-1 bg-black/50 border border-white/15"
            title="Player Lives"
            aria-label="3 Lives"
          >
            {[0, 1, 2].map((i) => (
              <svg
                key={i}
                viewBox="0 0 10 9"
                width={13}
                height={12}
                shapeRendering="crispEdges"
              >
                <path
                  d="M1 1h3v1h2V1h3v3H8v2H6v2H4V6H2V4H1V1z"
                  fill="#ef4444"
                />
                <rect x="2" y="2" width="1" height="1" fill="#fca5a5" />
              </svg>
            ))}
          </div>

          {/* Coin Counter */}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setProfileOpen(true);
            }}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 bg-black/70 border border-[#ffe600]/70 hover:border-[#ffe600] text-[#ffe600] font-pixel text-[10px] cursor-pointer"
            title="View Coins & Shop"
          >
            <svg
              viewBox="0 0 12 12"
              width={14}
              height={14}
              shapeRendering="crispEdges"
            >
              <rect x="3" y="1" width="6" height="10" fill="#f59e0b" />
              <rect x="2" y="2" width="8" height="8" fill="#fbbf24" />
              <rect x="5" y="3" width="2" height="6" fill="#b45309" />
            </svg>
            <span>{hydrated ? state.coins : 0}</span>
          </button>

          {/* Player Profile / Avatar Button */}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setProfileOpen(true);
            }}
            className="flex items-center gap-1.5 px-1.5 sm:px-2 py-1 bg-black/70 border border-[#00f0ff]/60 hover:border-[#00f0ff] text-white cursor-pointer"
            title="Player Profile, Characters & Achievements"
            aria-label="Open Player Profile"
          >
            <PixelAvatar
              avatarId={state.selectedAvatar}
              state="idle"
              size={22}
              reducedMotion={state.reducedMotion}
            />
            <Trophy className="w-3.5 h-3.5 text-[#39ff14] hidden sm:block" />
            <span className="hidden sm:inline font-pixel text-[8px] text-[#00f0ff]">
              PROFILE
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleAudio}
            className={`flex items-center gap-1 px-2 py-1.5 border font-pixel text-[9px] cursor-pointer ${
              soundEnabled
                ? "bg-[#00f0ff]/20 border-[#00f0ff] text-[#00f0ff]"
                : "bg-black/70 border-white/20 text-zinc-400 hover:text-white"
            }`}
            aria-label={soundEnabled ? "Mute sound" : "Enable retro sound"}
            title={soundEnabled ? "Sound ON" : "Sound OFF"}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? "ON" : "OFF"}
            </span>
          </button>

          {/* Quick Warp Map Button (Desktop & Mobile) */}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setWorldMenuOpen((o) => !o);
            }}
            className={`flex items-center gap-1 px-2 py-1.5 border font-pixel text-[9px] cursor-pointer ${
              worldMenuOpen
                ? "bg-[#ffe600] border-white text-black"
                : "bg-black/80 border-white/40 hover:border-white text-white"
            }`}
            aria-expanded={worldMenuOpen}
            aria-label="Quick Warp World Map (M)"
            title="Quick Warp Map (Press M)"
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">MAP</span>
            {worldMenuOpen ? (
              <X className="w-3 h-3 hidden sm:block" />
            ) : (
              <ChevronDown className="w-3 h-3 hidden sm:block" />
            )}
          </button>
        </div>
      </div>

      {/* World Select & Quick Warp Dropdown */}
      {worldMenuOpen && (
        <div className="border-t border-white/15 bg-[#070514]/98 backdrop-blur-md p-3 sm:p-4 shadow-2xl max-h-[82vh] overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-pixel text-[10px] text-[#ffe600]">
                QUICK WARP // FAST TRAVEL (PRESS M)
              </span>
              <div className="flex items-center gap-2">
                <a
                  href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSfx("blip")}
                  className="flex items-center gap-1 px-2 py-1 bg-[#ff007f]/20 border border-[#ff007f] text-[#ff007f] hover:bg-[#ff007f] hover:text-white font-pixel text-[8px]"
                >
                  <FileText className="w-3 h-3" />
                  BROCHURE PDF
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {WORLDS.map((w) => {
                const active = w.id === currentWorld.id && !pathname.startsWith("/schedule") && !pathname.startsWith("/gallery");
                const visited = state.visitedPages.includes(w.id);
                return (
                  <Link
                    key={w.id}
                    href={w.href}
                    onClick={() => {
                      playSfx("blip");
                      setWorldMenuOpen(false);
                    }}
                    className={`p-2.5 border-2 flex flex-col justify-between gap-1 transition-all ${
                      active
                        ? "bg-white/10"
                        : "bg-black/70 border-white/15 hover:border-white/60"
                    }`}
                    style={active ? { borderColor: w.accent } : undefined}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-pixel text-[9px]"
                        style={{ color: w.accent }}
                      >
                        {w.shortName}
                      </span>
                      {visited && (
                        <span className="font-pixel text-[7px] text-[#39ff14]">
                          ✓
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Bonus Portals: Schedule & Gallery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-white/10">
              {BONUS_PORTALS.map((portal) => {
                const active = pathname.startsWith(portal.href);
                return (
                  <Link
                    key={portal.id}
                    href={portal.href}
                    onClick={() => {
                      playSfx("blip");
                      setWorldMenuOpen(false);
                    }}
                    className={`p-2.5 border-2 flex items-center justify-between transition-all ${
                      active
                        ? "bg-white/10"
                        : "bg-black/70 border-white/15 hover:border-white/60"
                    }`}
                    style={active ? { borderColor: portal.accent } : undefined}
                  >
                    <div className="flex items-center gap-2.5">
                      <CalendarDays
                        className="w-4 h-4 shrink-0"
                        style={{ color: portal.accent }}
                      />
                      <div>
                        <p className="font-pixel text-[9px] text-white">
                          {portal.shortName.toUpperCase()}
                        </p>
                        <p className="font-vt323 text-sm text-zinc-400 leading-none">
                          {portal.id === "schedule" ? "4-7 FEB 2027" : portal.label}
                        </p>
                      </div>
                    </div>
                    <span
                      className="font-pixel text-[7px] px-1.5 py-0.5 border"
                      style={{
                        borderColor: portal.accent,
                        color: portal.accent,
                      }}
                    >
                      {portal.id === "schedule" ? "TBA" : portal.badge}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
