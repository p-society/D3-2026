"use client";

import React, { useState, useEffect, useRef } from "react";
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
  CalendarDays,
  FileText,
  Mail,
} from "lucide-react";

function getWorldForPath(pathname: string): WorldDefinition {
  if (pathname === "/") return WORLDS[0];
  const match = WORLDS.find((w) => w.href !== "/" && pathname.startsWith(w.href));
  return match ?? WORLDS[0];
}

export function GlobalHUD() {
  const pathname = usePathname();
  const currentWorld = getWorldForPath(pathname);
  const { state, hydrated, setProfileOpen, visitWorld } = usePlayer();
  const { soundEnabled, toggleAudio, playSfx } = useRetroAudio();
  const [worldMenuOpen, setWorldMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Close Quick Warp Map when clicking outside the header
  useEffect(() => {
    if (!worldMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setWorldMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", handleOutside);
    return () => window.removeEventListener("pointerdown", handleOutside);
  }, [worldMenuOpen]);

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
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 select-none transition-colors duration-300"
      style={{
        backgroundColor: currentWorld.hudBg,
        borderBottom: `2px solid ${currentWorld.hudBorder}`,
        boxShadow: `0 4px 20px rgba(0, 0, 0, 0.25)`,
      }}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Left: Logo (shrink-0 so it never collides) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/"
            onClick={() => playSfx("blip")}
            className="flex items-center gap-2 shrink-0"
            aria-label="D3 Fest 2026 Home"
          >
            <div className="relative w-28 min-[380px]:w-32 sm:w-40 xl:w-48 h-12 sm:h-14">
              <Image
                src="/assets/d3fest-logo.png"
                alt="D³ FEST '26"
                fill
                priority
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Center: Direct Quick Nav (xl+ only so it never overlaps Logo on 1024px) */}
        <nav
          className="hidden xl:flex items-center gap-1 min-w-0"
          aria-label="World Navigation"
        >
          {WORLDS.map((w) => {
            const scheduleActive = pathname.startsWith("/schedule");
            const active = w.id === currentWorld.id && !scheduleActive;
            return (
              <React.Fragment key={w.id}>
                <Link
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
                {w.id === "events" && (
                  <Link
                    href="/schedule"
                    onClick={() => playSfx("blip")}
                    className={`px-2.5 py-1.5 font-pixel text-[9px] uppercase tracking-wider border transition-all ${
                      scheduleActive
                        ? "text-black font-bold scale-105"
                        : isLightHud
                        ? "bg-white text-slate-800 border-slate-300 hover:border-slate-900"
                        : "bg-black/50 text-zinc-200 border-white/15 hover:border-white/60 hover:text-white"
                    }`}
                    style={
                      scheduleActive
                        ? {
                            backgroundColor: "#ffe135",
                            borderColor: "#ffffff",
                            boxShadow: "0 0 12px #ffe13580",
                          }
                        : undefined
                    }
                  >
                    Schedule
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right: HUD Stats (Coins, Profile, Audio, World Select) */}
        <div className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2 shrink-0">
          {/* Coin Counter */}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setProfileOpen(true);
            }}
            className="flex items-center gap-1 min-[380px]:gap-1.5 px-1.5 min-[380px]:px-2 sm:px-2.5 py-1 bg-black/70 border border-[#ffe600]/70 hover:border-[#ffe600] text-[#ffe600] font-pixel text-[9px] min-[380px]:text-[10px] cursor-pointer"
            title="View Coins & Shop"
            aria-label={`Coins: ${hydrated ? state.coins : 0}. Open Player Profile`}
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

          {/* Quick Warp Map Button (Redesigned for Desktop & Mobile) */}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setWorldMenuOpen((o) => !o);
            }}
            className={`group relative flex items-center gap-1 sm:gap-1.5 px-2 min-[380px]:px-2.5 sm:px-3 py-1.5 border-2 font-pixel text-[8px] sm:text-[9px] font-bold tracking-wider transition-all cursor-pointer ${
              worldMenuOpen
                ? "bg-gradient-to-r from-[#ffe600] to-[#ffae00] border-white text-black shadow-[0_0_16px_rgba(255,230,0,0.6)]"
                : "bg-[#0d0824] border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff]/15 hover:border-white hover:text-white shadow-[0_0_12px_rgba(0,240,255,0.28),2px_2px_0_#000]"
            }`}
            aria-expanded={worldMenuOpen}
            aria-label="Quick Warp World Map (M)"
            title="Quick Warp Map (Press M)"
          >
            <MapIcon className="w-3.5 h-3.5 shrink-0" />
            <span>MAP</span>
            {worldMenuOpen ? (
              <X className="w-3 h-3 shrink-0" />
            ) : (
              <ChevronDown className="w-3 h-3 shrink-0 transition-transform group-hover:translate-y-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* World Select & Quick Warp Dropdown */}
      {worldMenuOpen && (
        <div
          className="border-t-2 border-b-4 border-[#00f0ff] bg-[#040212]/98 backdrop-blur-md p-3.5 sm:p-5 pb-5 shadow-[0_24px_60px_rgba(0,0,0,0.9)] max-h-[82dvh] overflow-y-auto"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px)",
          }}
        >
          <div className="max-w-5xl mx-auto space-y-3">
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <Link
                href="/contact"
                onClick={() => {
                  playSfx("blip");
                  setWorldMenuOpen(false);
                }}
                className={`flex items-center gap-1 px-2 py-1 border font-pixel text-[7px] font-bold shadow-[2px_2px_0_#000] transition-all hover:-translate-y-0.5 active:translate-y-0.5 ${
                  pathname.startsWith("/contact")
                    ? "bg-[#00f0ff] border-white text-black"
                    : "bg-[#0d0826] border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff] hover:text-black"
                }`}
              >
                <Mail className="w-2.5 h-2.5" />
                <span>CONTACT</span>
              </Link>
              <a
                href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSfx("blip")}
                className="flex items-center gap-1 px-2 py-1 bg-[#ff007f] hover:bg-[#ff2a95] border border-white text-white font-pixel text-[7px] font-bold shadow-[2px_2px_0_#000] transition-all hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <FileText className="w-2.5 h-2.5" />
                <span>BROCHURE PDF</span>
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 pb-1">
              {WORLDS.filter((w) => w.id !== "contact").map((w) => {
                const active =
                  w.id === currentWorld.id &&
                  !pathname.startsWith("/schedule") &&
                  !pathname.startsWith("/gallery");
                const visited = state.visitedPages.includes(w.id);
                const boxColorMap: Record<string, string> = {
                  home: "#ef4444",
                  events: "#facc15",
                  about: "#f97316",
                  merch: "#39ff14",
                  sponsors: "#00f0ff",
                  partners: "#ec4899",
                };
                const c = boxColorMap[w.id] ?? w.accent;
                return (
                  <Link
                    key={w.id}
                    href={w.href}
                    onClick={() => {
                      playSfx("blip");
                      setWorldMenuOpen(false);
                    }}
                    className="group relative overflow-hidden px-3 sm:px-4 py-2.5 rounded-full border-[3px] flex items-center justify-center gap-1.5 transition-all hover:-translate-y-0.5 active:translate-y-0.5"
                    style={{
                      background: active
                        ? c
                        : `linear-gradient(135deg, ${c}18, rgba(9, 6, 26, 0.78))`,
                      borderColor: c,
                      boxShadow: active
                        ? `0 0 16px ${c}75, 0 5px 0 #000`
                        : "0 4px 0 #000",
                    }}
                  >
                    <span
                      className="font-pixel text-[9px] sm:text-[10px] lg:text-[11px] font-bold tracking-wide text-center leading-none"
                      style={{ color: active ? "#000000" : c }}
                    >
                      {w.shortName}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 pb-1">
              {BONUS_PORTALS.map((portal) => {
                const active = pathname.startsWith(portal.href);
                const isSchedule = portal.id === "schedule";
                const solidBg = isSchedule ? "#1e1b4b" : "#3b0764";
                return (
                  <Link
                    key={portal.id}
                    href={portal.href}
                    onClick={() => {
                      playSfx("blip");
                      setWorldMenuOpen(false);
                    }}
                    className={`group relative overflow-hidden px-3.5 py-2.5 border-2 flex items-center justify-between gap-2 shadow-[4px_4px_0_#000] transition-all hover:-translate-y-0.5 active:translate-y-0.5 ${
                      active ? "border-white" : "border-white/80 hover:border-white"
                    }`}
                    style={{
                      backgroundColor: solidBg,
                      boxShadow: active
                        ? `0 0 18px ${solidBg}aa, 4px 4px 0 #000`
                        : "4px 4px 0 #000",
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CalendarDays className="w-3.5 h-3.5 shrink-0 text-white" />
                      <span className="font-pixel text-[8px] sm:text-[9px] font-bold text-white truncate">
                        {isSchedule ? "SCHEDULE" : "MEMORY VAULT"}
                      </span>
                    </div>
                    <span className="font-pixel text-[7px] px-2 py-0.5 border border-white/80 bg-black/30 text-white font-bold shrink-0">
                      {isSchedule ? "4-7 FEB 2027" : portal.badge}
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
