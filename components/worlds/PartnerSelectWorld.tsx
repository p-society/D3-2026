"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { PARTNERS_DATA, type PartnerProfile } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import {
  ExternalLink,
  ArrowRight,
  Sparkles,
  Heart,
  Users,
  Zap,
} from "lucide-react";

// ============================================================================
// CLASSIC ARCADE FRIENDSHIP SQUAD SPRITES (Bubble Bobble, Mario, Pac-Man, Ghost, Invader)
// ============================================================================
function PixelBubbleDragon({
  variant,
  facing = "right",
  reducedMotion = false,
  party = false,
}: {
  variant: "bub" | "bob";
  facing?: "right" | "left";
  reducedMotion?: boolean;
  party?: boolean;
}) {
  const body = variant === "bub" ? "#16a34a" : "#0284c7";
  const belly = variant === "bub" ? "#bbf7d0" : "#bae6fd";
  const spines = variant === "bub" ? "#f97316" : "#ec4899";

  return (
    <div
      className={`select-none pointer-events-none ${
        reducedMotion
          ? ""
          : party
          ? "animate-bounce"
          : "animate-[avatarIdle_1.1s_steps(2)_infinite]"
      }`}
      style={{ transform: facing === "left" ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 16 16" width={48} height={48} shapeRendering="crispEdges">
        <rect x="2" y="3" width="2" height="2" fill={spines} />
        <rect x="1" y="6" width="2" height="2" fill={spines} />
        <rect x="2" y="9" width="2" height="2" fill={spines} />
        <rect x="4" y="2" width="8" height="5" fill={body} />
        <rect x="10" y="4" width="4" height="3" fill={body} />
        <rect x="8" y="3" width="2" height="2" fill="#ffffff" />
        <rect x="9" y="3" width="1" height="2" fill="#0f172a" />
        <rect x="3" y="7" width="9" height="6" fill={body} />
        <rect x="7" y="8" width="5" height="4" fill={belly} />
        <rect x="1" y="11" width="3" height="2" fill={body} />
        <rect x="4" y="13" width="3" height="2" fill={spines} />
        <rect x="9" y="13" width="3" height="2" fill={spines} />
      </svg>
    </div>
  );
}

function MiniInvaderFriend({ color = "#d946ef" }: { color?: string }) {
  return (
    <svg viewBox="0 0 11 8" width={36} height={26} shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M2 0h1v1H2V0zm6 0h1v1H8V0zM3 1h1v1H3V1zm4 0h1v1H7V1zM2 2h7v1H2V2zM1 3h2v1H1V3zm3 0h3v1H4V3zm4 0h2v1H8V3zM0 4h11v1H0V4zM0 5h1v2H0V5zm2 0h7v1H2V5zm8 0h1v2h-1V5zM2 6h1v1H2V6zm6 0h1v1H8V6zM3 7h2v1H3V7zm3 0h2v1H6V7z"
        fill={color}
      />
    </svg>
  );
}

function MiniGhostFriend({ color = "#ec4899" }: { color?: string }) {
  return (
    <svg viewBox="0 0 14 14" width={30} height={30} shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M4 1h6v1h2v2h1v8h-2v-2h-2v2H8v-2H6v2H5v-2H3v2H1V4h1V2h2V1z"
        fill={color}
      />
      <rect x="3" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="8" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="4" y="5" width="2" height="2" fill="#0f172a" />
      <rect x="9" y="5" width="2" height="2" fill="#0f172a" />
    </svg>
  );
}

function ScrollPopSection({
  children,
  className = "",
  reducedMotion = false,
}: {
  children: React.ReactNode;
  className?: string;
  reducedMotion?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible(true);
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${
        reducedMotion
          ? ""
          : `transition-all duration-700 ease-out ${
              visible
                ? "opacity-100 translate-y-0 scale-100"
                : "opacity-0 translate-y-10 scale-[0.97]"
            }`
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "heart" | "star" | "bubble";
  color: string;
}

interface CollectibleOrb {
  id: number;
  x: number;
  y: number;
  vy: number;
  kind: "heart" | "coin" | "cherry";
}

interface ScorePopup {
  id: number;
  x: number;
  y: number;
  text: string;
}

export function PartnerSelectWorld() {
  const { state, collectCoin } = usePlayer();
  const { playSfx } = useRetroAudio();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [swipePaused, setSwipePaused] = useState(false);
  const [openedBubble, setOpenedBubble] = useState<{
    partner: PartnerProfile;
    xPx: number;
    yPx: number;
  } | null>(null);
  const [bubX, setBubX] = useState(20);
  const [bubFacing, setBubFacing] = useState<"right" | "left">("right");
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [orbs, setOrbs] = useState<CollectibleOrb[]>([]);
  const [popups, setPopups] = useState<ScorePopup[]>([]);
  const [coopScore, setCoopScore] = useState(30000);
  const [highFiveCount, setHighFiveCount] = useState(0);
  const [friendshipMeter, setFriendshipMeter] = useState(35);
  const [scrollOffset, setScrollOffset] = useState(0);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const marqueeWrapRef = useRef<HTMLDivElement | null>(null);
  const row1TrackRef = useRef<HTMLDivElement | null>(null);
  const row2TrackRef = useRef<HTMLDivElement | null>(null);
  const row1OffsetRef = useRef(0);
  const row2OffsetRef = useRef(0);
  const marqueeHoveredRef = useRef(false);
  const marqueeTouchXRef = useRef<number | null>(null);
  const bubXRef = useRef(20);
  const nextIdRef = useRef(1);

  const bubblePartners = PARTNERS_DATA;
  const marqueeRow1 = bubblePartners.slice(
    0,
    Math.ceil(bubblePartners.length / 2)
  );
  const marqueeRow2 = bubblePartners.slice(
    Math.ceil(bubblePartners.length / 2)
  );
  const isOverdrive = friendshipMeter >= 100;

  useEffect(() => {
    if (openedBubble === null) return;
    const handleOutsideClick = () => setOpenedBubble(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, [openedBubble]);

  useEffect(() => {
    if (!swipePaused) return;
    const handleResume = (e: PointerEvent) => {
      if (marqueeWrapRef.current && marqueeWrapRef.current.contains(e.target as Node)) {
        return;
      }
      setSwipePaused(false);
    };
    window.addEventListener("pointerdown", handleResume);
    return () => window.removeEventListener("pointerdown", handleResume);
  }, [swipePaused]);

  useEffect(() => {
    let rafId = 0;
    const wrapOffset = (offset: number, half: number) => {
      let next = offset;
      while (next > 0) next -= half;
      while (next <= -half) next += half;
      return next;
    };
    const step = () => {
      const shouldMove =
        !state.reducedMotion &&
        !marqueeHoveredRef.current &&
        !swipePaused &&
        openedBubble === null;

      [
        { el: row1TrackRef.current, ref: row1OffsetRef },
        { el: row2TrackRef.current, ref: row2OffsetRef },
      ].forEach(({ el, ref }) => {
        if (!el) return;
        const half = el.scrollWidth / 2;
        if (half <= 0) return;
        if (shouldMove) {
          ref.current += 0.65;
        }
        ref.current = wrapOffset(ref.current, half);
        el.style.transform = `translate3d(${ref.current}px, 0, 0)`;
      });

      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.reducedMotion, openedBubble, swipePaused]);

  useEffect(() => {
    bubXRef.current = bubX;
  }, [bubX]);

  // Scroll parallax for clouds & flying squad
  useEffect(() => {
    const onScroll = () => {
      setScrollOffset(window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const addPopup = useCallback((x: number, y: number, text: string) => {
    const id = nextIdRef.current++;
    setPopups((prev) => [...prev.slice(-6), { id, x, y, text }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  }, []);

  const spawnFriendshipBurst = useCallback(
    (originX = 50, label = "+500 ALLIES ♥") => {
      const colors = ["#ef4444", "#facc15", "#0ea5e9", "#ec4899", "#22c55e"];
      const kinds: FloatingParticle["kind"][] = ["heart", "star", "bubble"];
      const batch: FloatingParticle[] = Array.from({ length: 12 }, (_, i) => {
        const angle = -Math.PI / 2 + ((i - 5.5) / 5.5) * 1.15;
        return {
          id: nextIdRef.current++,
          x: originX,
          y: 78,
          vx: Math.cos(angle) * (1.2 + (i % 3) * 0.45),
          vy: Math.sin(angle) * (1.7 + (i % 2) * 0.5),
          kind: kinds[i % kinds.length],
          color: colors[i % colors.length],
        };
      });
      setParticles((prev) => [...prev.slice(-20), ...batch]);
      setHighFiveCount((c) => c + 1);
      setCoopScore((s) => s + 500);
      setFriendshipMeter((m) => (m >= 100 ? 100 : Math.min(100, m + 15)));
      addPopup(originX, 65, label);
      playSfx("powerup");
    },
    [addPopup, playSfx]
  );

  const selectPartner = useCallback(
    (idx: number) => {
      const p = PARTNERS_DATA[idx];
      if (!p) return;
      setSelectedIdx(idx);
      setCoopScore((s) => s + 500);
      setFriendshipMeter((m) => Math.min(100, m + 12));
      if (p) {
        collectCoin(`partner-bubble-${p.id}`, 3);
        addPopup(25 + idx * 25, 36, `POP! ${p.shortName} ♥`);
      }
      playSfx("coin");
    },
    [addPopup, collectCoin, playSfx]
  );

  // Spawn falling friendship orbs (hearts, coins, cherries) for Bub to catch!
  useEffect(() => {
    if (state.reducedMotion) return;
    const spawner = window.setInterval(() => {
      const id = nextIdRef.current++;
      const kinds: CollectibleOrb["kind"][] = ["heart", "coin", "cherry"];
      const x = 12 + ((id * 23) % 76);
      setOrbs((prev) => [
        ...prev.slice(-5),
        { id, x, y: 12, vy: 1.05 + (id % 3) * 0.25, kind: kinds[id % kinds.length] },
      ]);
    }, 1500);
    return () => window.clearInterval(spawner);
  }, [state.reducedMotion]);

  // Animate particles & catching falling orbs with Bub
  useEffect(() => {
    const t = window.setInterval(() => {
      setParticles((prev) =>
        prev.length === 0
          ? prev
          : prev
              .map((p) => ({
                ...p,
                x: p.x + p.vx,
                y: p.y + p.vy,
                vy: p.vy + 0.04,
              }))
              .filter((p) => p.y > -10 && p.y < 105 && p.x > 0 && p.x < 100)
      );

      setOrbs((prev) => {
        if (prev.length === 0) return prev;
        const next: CollectibleOrb[] = [];
        for (const orb of prev) {
          const ny = orb.y + orb.vy;
          // Catch check against Bub at bottom (~78%..92%)
          if (ny >= 74 && ny <= 94 && Math.abs(orb.x - bubXRef.current) < 9.5) {
            setCoopScore((s) => s + 250);
            setFriendshipMeter((m) => Math.min(100, m + 10));
            addPopup(orb.x, 72, "+250 CATCH! ★");
            playSfx("coin");
            continue;
          }
          if (ny < 98) next.push({ ...orb, y: ny });
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(t);
  }, [addPopup, playSfx]);

  // Keyboard: Left/Right to move Bub, Space for Friendship High-Five!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setBubFacing("left");
        setBubX((x) => Math.max(8, x - 6));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setBubFacing("right");
        setBubX((x) => Math.min(88, x + 6));
      } else if (e.code === "Space") {
        e.preventDefault();
        spawnFriendshipBurst(bubXRef.current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [spawnFriendshipBurst]);

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = arenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nextX = Math.min(88, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    setBubFacing(nextX >= bubXRef.current ? "right" : "left");
    setBubX(nextX);
  };

  const coOrganisers = PARTNERS_DATA.filter((p) => p.role === "co-organiser");
  const communityPartners = PARTNERS_DATA.filter(
    (p) => p.role === "community-partner"
  );

  return (
    <div
      className="min-h-screen text-slate-900 pt-20 pb-24 px-3 sm:px-6 overflow-x-hidden relative"
      style={{
        background:
          "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 24%, #fef9c3 58%, #fde68a 80%, #fbcfe8 100%)",
      }}
    >
      {/* Ambient Pastel Arcade Radial Glows */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 18%, rgba(250,204,21,0.35) 0%, transparent 38%), radial-gradient(circle at 85% 22%, rgba(236,72,153,0.22) 0%, transparent 40%), radial-gradient(circle at 50% 75%, rgba(56,189,248,0.28) 0%, transparent 45%)",
        }}
      />

      {/* Parallax Pixel Grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15,23,42,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.08) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          backgroundPosition: `0px ${Math.round(scrollOffset * 0.25)}px`,
        }}
      />

      {/* Parallax Pixel Clouds & Floating Arcade Bubbles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[
          { left: "6%", top: "12%", w: "w-24", delay: "0s", speed: 0.14 },
          { left: "74%", top: "16%", w: "w-32", delay: "1.2s", speed: 0.18 },
          { left: "24%", top: "48%", w: "w-28", delay: "0.6s", speed: 0.12 },
          { left: "82%", top: "64%", w: "w-24", delay: "1.8s", speed: 0.2 },
        ].map((c, i) => (
          <div
            key={`cloud-${i}`}
            className={`absolute ${c.w} h-8 bg-white/85 border-2 border-slate-900/25 shadow-[4px_4px_0_rgba(15,23,42,0.08)]`}
            style={{
              left: c.left,
              top: c.top,
              transform: `translateY(${-Math.round(scrollOffset * c.speed)}px)`,
            }}
          >
            <div className="absolute -top-3 left-3 w-10 h-4 bg-white/90 border-t-2 border-x-2 border-slate-900/20" />
          </div>
        ))}

        {[
          { left: "10%", top: "28%", size: "w-10 h-10", border: "border-sky-500/45", bg: "bg-sky-200/35", dur: "4.5s" },
          { left: "88%", top: "34%", size: "w-14 h-14", border: "border-pink-500/45", bg: "bg-pink-200/35", dur: "5.2s" },
          { left: "16%", top: "74%", size: "w-12 h-12", border: "border-amber-500/45", bg: "bg-yellow-200/40", dur: "4.8s" },
          { left: "72%", top: "82%", size: "w-9 h-9", border: "border-emerald-500/45", bg: "bg-emerald-200/35", dur: "3.9s" },
          { left: "48%", top: "20%", size: "w-8 h-8", border: "border-violet-500/40", bg: "bg-violet-200/35", dur: "4.3s" },
        ].map((b, i) => (
          <div
            key={`bg-bubble-${i}`}
            className={`absolute rounded-full border-2 ${b.size} ${b.border} ${b.bg} ${
              state.reducedMotion ? "" : "animate-bounce"
            }`}
            style={{
              left: b.left,
              top: b.top,
              animationDuration: b.dur,
            }}
          >
            <div className="absolute top-1.5 left-2 w-2.5 h-1.5 rounded-full bg-white/85 -rotate-25" />
          </div>
        ))}

        {/* Scattered Pixel Sparkles & Hearts */}
        {[
          { left: "34%", top: "14%", char: "★", color: "#f59e0b" },
          { left: "62%", top: "28%", char: "♥", color: "#ec4899" },
          { left: "5%", top: "56%", char: "✦", color: "#0284c7" },
          { left: "93%", top: "52%", char: "★", color: "#16a34a" },
          { left: "40%", top: "88%", char: "♥", color: "#f43f5e" },
        ].map((sp, i) => (
          <span
            key={`sp-${i}`}
            className="absolute font-pixel text-sm opacity-45"
            style={{ left: sp.left, top: sp.top, color: sp.color }}
          >
            {sp.char}
          </span>
        ))}
      </div>

      <div className="max-w-6xl mx-auto relative space-y-10">
        {/* MULTI-ARCADE LIGHT FRIENDSHIP MINI-GAME ARENA */}
        <section className="bg-white/95 border-4 border-slate-900 p-4 sm:p-6 shadow-[8px_8px_0_#0f172a] relative overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 h-2.5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 24px, #facc15 24px, #facc15 48px, #22c55e 48px, #22c55e 72px, #0ea5e9 72px, #0ea5e9 96px, #ec4899 96px, #ec4899 120px)",
            }}
          />

          {/* Top Co-Op Scoreboard + Friendship Combo Meter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-3 mb-4 border-b-4 border-slate-900 font-pixel text-[9px] sm:text-xs">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-emerald-600">CO-OP SCORE</p>
                <p className="text-slate-900">{String(coopScore).padStart(6, "0")}</p>
              </div>
            </div>

            {/* Live Friendship Combo Meter */}
            <div className="flex items-center gap-2 min-w-[140px] flex-1 max-w-[260px]">
              <Zap
                className={`w-4 h-4 shrink-0 ${
                  isOverdrive ? "text-pink-600 animate-spin" : "text-amber-500"
                }`}
              />
              <div className="flex-1">
                <div className="flex justify-between text-[7px] mb-0.5">
                  <span className="text-slate-900">
                    {isOverdrive ? "SUPER ALLIES OVERDRIVE!!" : "FRIENDSHIP METER"}
                  </span>
                  <span className="text-pink-600">{friendshipMeter}%</span>
                </div>
                <div className="w-full h-3 bg-slate-200 border-2 border-slate-900 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isOverdrive ? "animate-pulse" : ""
                    }`}
                    style={{
                      width: `${friendshipMeter}%`,
                      background:
                        "linear-gradient(90deg, #22c55e, #0ea5e9, #facc15, #ec4899)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-yellow-300 border-2 border-slate-900 text-slate-900">
              <Users className="w-3.5 h-3.5" />
              <span className="text-[8px]">MOVE MOUSE / ARROWS TO CATCH HEARTS!</span>
            </div>
          </div>

          <div className="text-center mb-4">
            <h1 className="font-pixel text-xl sm:text-3xl text-slate-900 mb-2">
              PARTNERS &amp; <span className="text-pink-600">CO-</span>
              <span className="text-sky-600">ORGANIZERS!</span>
            </h1>
          </div>

          {/* Interactive Catcher & Bubble Pop Arena */}
          <div
            ref={arenaRef}
            onPointerMove={handleArenaPointerMove}
            className="relative border-4 border-slate-900 p-4 sm:p-6 min-h-[340px] flex flex-col justify-between overflow-hidden"
            style={{
              background: isOverdrive
                ? "linear-gradient(180deg, #fbcfe8 0%, #fef08a 52%, #bbf7d0 100%)"
                : "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 58%, #dcfce7 100%)",
            }}
          >
            {/* Floating Friends */}
            <div className="flex items-center justify-center px-4 pointer-events-none opacity-90">
              <div className="flex items-center gap-3">
                <MiniGhostFriend color="#ec4899" />
                <MiniInvaderFriend color="#9333ea" />
                <MiniGhostFriend color="#06b6d4" />
              </div>
            </div>

            {/* Falling Collectible Hearts, Coins & Cherries */}
            {orbs.map((orb) => (
              <div
                key={orb.id}
                className="absolute -translate-x-1/2 pointer-events-none z-25 font-pixel text-base drop-shadow-[2px_2px_0_#0f172a]"
                style={{ left: `${orb.x}%`, top: `${orb.y}%` }}
              >
                {orb.kind === "heart" ? (
                  <span className="text-rose-500">♥</span>
                ) : orb.kind === "coin" ? (
                  <span className="text-yellow-400">●</span>
                ) : (
                  <span className="text-pink-500">🍒</span>
                )}
              </div>
            ))}

            {/* Floating Glossy Partner Bubbles — True Endless 2-Line Marquee (Auto + Touch Swipe) */}
            <div
              ref={marqueeWrapRef}
              onMouseEnter={() => {
                marqueeHoveredRef.current = true;
              }}
              onMouseLeave={() => {
                marqueeHoveredRef.current = false;
              }}
              onTouchStart={(e) => {
                marqueeTouchXRef.current = e.touches[0].clientX;
              }}
              onTouchMove={(e) => {
                if (marqueeTouchXRef.current === null) return;
                const x = e.touches[0].clientX;
                const dx = x - marqueeTouchXRef.current;
                marqueeTouchXRef.current = x;
                if (Math.abs(dx) > 1) {
                  setSwipePaused(true);
                }
                [
                  { el: row1TrackRef.current, ref: row1OffsetRef },
                  { el: row2TrackRef.current, ref: row2OffsetRef },
                ].forEach(({ el, ref }) => {
                  if (!el) return;
                  const half = el.scrollWidth / 2;
                  if (half <= 0) return;
                  ref.current += dx;
                  while (ref.current > 0) ref.current -= half;
                  while (ref.current <= -half) ref.current += half;
                  el.style.transform = `translate3d(${ref.current}px, 0, 0)`;
                });
              }}
              onTouchEnd={() => {
                marqueeTouchXRef.current = null;
              }}
              className="relative z-20 my-4 overflow-hidden touch-pan-y py-1 space-y-1 sm:space-y-2"
            >
              {[
                { items: marqueeRow1, trackRef: row1TrackRef, rowIdx: 0 },
                { items: marqueeRow2, trackRef: row2TrackRef, rowIdx: 1 },
              ].map(({ items, trackRef, rowIdx }) => (
                <div key={rowIdx} className="overflow-hidden pt-4 pb-2">
                  <div
                    ref={trackRef}
                    className="flex w-max will-change-transform"
                  >
                    {[0, 1].map((copyIdx) => (
                      <div key={copyIdx} className="flex shrink-0 gap-3 sm:gap-7 pr-3 sm:pr-7">
                        {items.map((p, itemIdx) => {
                          const idx = bubblePartners.findIndex((b) => b.id === p.id);
                          const isSelected = idx === selectedIdx;
                          const isMainSociety =
                            p.id === "techsoc-iiitbh" || p.id === "ars-iiitbh";
                          const tagText = isMainSociety
                            ? null
                            : p.role === "community-partner"
                              ? "ALLIES"
                              : "Co-Org";
                          const ringColors = [
                            "border-sky-600 bg-sky-200/75",
                            "border-pink-600 bg-pink-200/75",
                            "border-amber-500 bg-yellow-200/75",
                          ];
                          return (
                            <button
                              key={`${p.id}-${copyIdx}-${itemIdx}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const btnRect = e.currentTarget.getBoundingClientRect();
                                const rawX = btnRect.left + btnRect.width / 2;
                                const rawY = btnRect.top + btnRect.height / 2;
                                const xPx = Math.min(
                                  Math.max(175, window.innerWidth - 175),
                                  Math.max(175, rawX)
                                );
                                const minY = Math.min(200, window.innerHeight * 0.42);
                                const maxY = Math.max(minY, window.innerHeight - 190);
                                const yPx = Math.min(
                                  maxY,
                                  Math.max(minY, rawY)
                                );
                                selectPartner(idx);
                                setOpenedBubble((prev) =>
                                  prev?.partner.id === p.id
                                    ? null
                                    : { partner: p, xPx, yPx }
                                );
                              }}
                              className={`group relative shrink-0 flex flex-col items-center cursor-pointer transition-transform ${
                                isSelected ? "scale-105" : "hover:scale-105 opacity-95"
                              }`}
                            >
                              <div
                                className={`relative w-20 h-20 sm:w-28 sm:h-28 rounded-full flex items-center justify-center p-1.5 sm:p-2 border-4 transition-all ${
                                  isSelected
                                    ? "border-slate-900 bg-white shadow-[0_0_0_3px_#facc15,4px_4px_0_#0f172a]"
                                    : `${ringColors[idx % ringColors.length]} shadow-[3px_3px_0_#0f172a] sm:shadow-[4px_4px_0_#0f172a]`
                                }`}
                              >
                                <div className="absolute top-1.5 left-3 w-3.5 h-1.5 sm:top-2 sm:left-3.5 sm:w-4 sm:h-2 rounded-full bg-white/90 -rotate-25 pointer-events-none" />
                                <div className="relative w-14 h-14 sm:w-20 sm:h-20 bg-white rounded-xl overflow-hidden border-2 border-slate-900 flex items-center justify-center p-1">
                                  {p.logo ? (
                                    <Image
                                      src={p.logo}
                                      alt={p.shortName}
                                      fill
                                      className={`object-contain ${
                                        p.id === "coding-club-rvce" ? "scale-[1.8]" : "p-0.5"
                                      }`}
                                    />
                                  ) : (
                                    <span
                                      className="font-pixel text-[6px] sm:text-[7px] text-center px-0.5"
                                      style={{ color: p.accent }}
                                    >
                                      {p.shortName.slice(0, 6)}
                                    </span>
                                  )}
                                </div>
                                {tagText && (
                                  <span
                                    className={`absolute -top-2 right-0 px-1 sm:px-1.5 py-0.5 font-pixel text-[5px] sm:text-[7px] border-2 border-slate-900 ${
                                      tagText === "ALLIES"
                                        ? "bg-emerald-300 text-slate-900"
                                        : "bg-sky-300 text-slate-900"
                                    } ${isSelected ? "animate-bounce" : ""}`}
                                  >
                                    {tagText}
                                  </span>
                                )}
                              </div>

                              <span className="mt-1.5 sm:mt-2 px-1.5 sm:px-2 py-0.5 bg-white border-2 border-slate-900 font-pixel text-[6px] sm:text-[8px] text-slate-900 shadow-[2px_2px_0_#0f172a] whitespace-nowrap">
                                {p.shortName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded Bubble Burst Info Card — rendered with fixed viewport clamping so it is never clipped */}
            {openedBubble && (() => {
                const p = openedBubble.partner;
                const isMainSociety =
                  p.id === "techsoc-iiitbh" || p.id === "ars-iiitbh";
                const tagText = isMainSociety
                  ? null
                  : p.role === "community-partner"
                    ? "ALLIES"
                    : "Co-Org";
                return (
                  <div
                    className="fixed inset-0 z-[110] flex items-center justify-center pt-14 sm:pt-4 p-2.5 sm:p-4 bg-slate-950/45 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none sm:pointer-events-none"
                    onClick={() => setOpenedBubble(null)}
                  >
                    <motion.div
                      key={p.id}
                      initial={state.reducedMotion ? false : { opacity: 0, scale: 0.72 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      onClick={(e) => e.stopPropagation()}
                      style={
                        {
                          "--bx": `${openedBubble.xPx}px`,
                          "--by": `${openedBubble.yPx}px`,
                        } as React.CSSProperties
                      }
                      className="pointer-events-auto relative sm:fixed sm:left-[var(--bx)] sm:top-[var(--by)] sm:-translate-x-1/2 sm:-translate-y-1/2 z-[110] w-[min(94vw,330px)] rounded-none bg-white border-[3px] sm:border-4 border-slate-900 p-2.5 sm:p-3.5 shadow-[0_18px_40px_rgba(15,23,42,0.45),6px_6px_0_#facc15]"
                    >
                    <button
                      type="button"
                      onClick={() => setOpenedBubble(null)}
                      aria-label="Close bubble info"
                      className="absolute -top-2.5 -right-2.5 w-7 h-7 bg-rose-500 hover:bg-rose-600 text-white border-2 border-slate-900 font-pixel text-[9px] flex items-center justify-center shadow-[2px_2px_0_#0f172a] cursor-pointer"
                    >
                      ✕
                    </button>

                    <div className="flex items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-2">
                      <div className="relative w-10 h-10 sm:w-12 sm:h-12 bg-white border-2 border-slate-900 shrink-0 overflow-hidden shadow-[2px_2px_0_#0f172a] flex items-center justify-center">
                        {p.logo && (
                          <Image
                            src={p.logo}
                            alt={p.name}
                            fill
                            className={`object-contain ${
                              p.id === "coding-club-rvce" ? "scale-[1.8]" : "p-1"
                            }`}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        {tagText && (
                          <span
                            className={`inline-block px-1.5 py-0.5 border border-slate-900 font-pixel text-[6px] text-slate-900 mb-0.5 ${
                              tagText === "ALLIES" ? "bg-emerald-300" : "bg-sky-300"
                            }`}
                          >
                            {tagText}
                          </span>
                        )}
                        <h3 className="font-pixel text-[clamp(8px,2.2vw,12px)] text-slate-900 leading-snug">
                          {p.name}
                        </h3>
                        <p className="font-pixel text-[clamp(6px,1.6vw,7px)] text-sky-700 mt-0.5 truncate">
                          {p.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="font-vt323 text-[clamp(14px,min(4vw,2.6dvh),18px)] text-slate-800 leading-[1.15] mb-1.5 sm:mb-2">
                      {p.id === "techsoc-iiitbh"
                        ? "Official Technical Society of IIIT Bhubaneswar, hosting Craft N Code '26, Code Kombat & CTF Arena."
                        : p.id === "ars-iiitbh"
                          ? "The Automation & Robotics Society of IIIT Bhubaneswar, powering Bot Bowl, Flytron & Robo Rash."
                          : p.description}
                    </p>

                    {!isMainSociety && p.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-1.5 sm:mb-2">
                        {p.highlights.map((h) => (
                          <span
                            key={h}
                            className="px-1.5 py-0.5 bg-yellow-100 border border-slate-900 font-pixel text-[clamp(5.5px,1.5vw,6px)] text-slate-900"
                          >
                            ★ {h}
                          </span>
                        ))}
                      </div>
                    )}

                    {p.links.length > 0 && (
                      <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-1.5 sm:pt-2 border-t border-slate-200">
                        {p.links.map((lnk) => (
                          <a
                            key={lnk.label}
                            href={lnk.url}
                            target={lnk.url.startsWith("http") ? "_blank" : undefined}
                            rel="noreferrer"
                            onClick={() => playSfx("coin")}
                            className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-sky-400 hover:bg-sky-300 border-2 border-slate-900 font-pixel text-[clamp(6px,1.6vw,7px)] text-slate-900 font-bold shadow-[2px_2px_0_#0f172a]"
                          >
                            <span>{lnk.label}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                    )}
                    </motion.div>
                  </div>
                );
              })()}

            {/* Flying Friendship Particles & Floating Popups */}
            {particles.map((pt) => (
              <div
                key={pt.id}
                className="absolute pointer-events-none z-30 font-pixel text-sm"
                style={{ left: `${pt.x}%`, top: `${pt.y}%`, color: pt.color }}
              >
                {pt.kind === "heart" ? "♥" : pt.kind === "star" ? "★" : "●"}
              </div>
            ))}
            {popups.map((pop) => (
              <div
                key={pop.id}
                className="absolute -translate-x-1/2 pointer-events-none z-35 font-pixel text-[9px] text-slate-900 bg-yellow-300 border-2 border-slate-900 px-2 py-0.5 shadow-[2px_2px_0_#0f172a] animate-bounce"
                style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
              >
                {pop.text}
              </div>
            ))}

            {/* Floor Friendship Squad */}
            <div className="relative h-16 mt-2 border-t-4 border-emerald-700 bg-[#d97706]/25 flex items-end justify-between px-4 pb-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  spawnFriendshipBurst(bubX);
                }}
                title="Click for Friendship High-Five!"
                className="absolute bottom-1 -translate-x-1/2 transition-all duration-75 cursor-pointer hover:scale-110 active:scale-95"
                style={{ left: `${bubX}%` }}
              >
                <PixelBubbleDragon
                  variant="bub"
                  facing={bubFacing}
                  reducedMotion={state.reducedMotion}
                  party={isOverdrive}
                />
              </button>

              <div className="mx-auto flex items-end gap-4">
                <MiniGhostFriend color="#ec4899" />
                <Heart className="w-6 h-6 text-rose-500 fill-rose-500 mb-3 animate-ping" />
                <MiniInvaderFriend color="#0284c7" />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  spawnFriendshipBurst(86);
                }}
                title="Click for Friendship High-Five!"
                className="ml-auto cursor-pointer hover:scale-110 active:scale-95 transition-transform"
              >
                <PixelBubbleDragon
                  variant="bob"
                  facing="left"
                  reducedMotion={state.reducedMotion}
                  party={isOverdrive}
                />
              </button>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTED CO-ORGANISING SOCIETIES: TECHSOC + THE AUTOMATION & ROBOTICS SOCIETY (TARS) */}
        <ScrollPopSection reducedMotion={state.reducedMotion} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-300 border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]">
              <Heart className="w-4 h-4 text-rose-600 fill-rose-600 animate-pulse" />
              <h2 className="font-pixel text-xs sm:text-sm text-slate-900">
                CO-ORGANISING SOCIETIES
              </h2>
            </div>
            <span className="font-pixel text-[8px] text-slate-700 bg-white px-3 py-1.5 border-2 border-slate-900">
              TECHSOC ♥ TARS PARTNERSHIP
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
            {coOrganisers.slice(0, 2).map((p, idx) => {
              const isTars = p.id === "ars-iiitbh";
              const badgeText = isTars ? "PLAYER 02 // TARS" : "PLAYER 01 // TECHSOC";
              return (
                <React.Fragment key={p.id}>
                  <div
                    className={`lg:col-span-5 bg-white border-4 border-slate-900 p-5 sm:p-6 shadow-[8px_8px_0_#0f172a] flex flex-col justify-between gap-4 transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${
                      isTars
                        ? "bg-gradient-to-br from-pink-50 to-white lg:rotate-[0.6deg]"
                        : "bg-gradient-to-br from-sky-50 to-white lg:-rotate-[0.6deg]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b-2 border-slate-200">
                        <span
                          className={`px-2.5 py-1 font-pixel text-[8px] text-white border-2 border-slate-900 ${
                            isTars ? "bg-pink-600" : "bg-sky-600"
                          }`}
                        >
                          {badgeText}
                        </span>
                        <div className={state.reducedMotion ? "" : "animate-bounce"}>
                          {isTars ? (
                            <MiniInvaderFriend color="#ec4899" />
                          ) : (
                            <MiniGhostFriend color="#0284c7" />
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mb-3">
                        <div className="relative w-20 h-20 bg-white border-4 border-slate-900 shrink-0 overflow-hidden shadow-[3px_3px_0_#0f172a] flex items-center justify-center">
                          {p.logo ? (
                            <Image
                              src={p.logo}
                              alt={p.name}
                              fill
                              className="object-contain p-1"
                            />
                          ) : (
                            <span className="font-pixel text-[9px] text-slate-900 text-center px-1">
                              {p.shortName.slice(0, 6)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-pixel text-xs sm:text-sm text-slate-900 leading-snug break-words">
                            {p.name}
                          </h3>
                          <p
                            className={`font-pixel text-[8px] mt-1 ${
                              isTars ? "text-pink-600" : "text-sky-700"
                            }`}
                          >
                            {p.tagline}
                          </p>
                        </div>
                      </div>

                      <p className="font-vt323 text-xl text-slate-700 leading-snug mb-3">
                        {p.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {p.highlights.map((h) => (
                          <span
                            key={h}
                            className="px-2 py-0.5 bg-yellow-100 border-2 border-slate-900 font-pixel text-[7px] text-slate-900"
                          >
                            ★ {h}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {p.links.map((lnk, li) => (
                        <a
                          key={li}
                          href={lnk.url}
                          target={lnk.url.startsWith("http") ? "_blank" : undefined}
                          rel="noreferrer"
                          onClick={() => playSfx("coin")}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 border-2 border-slate-900 font-pixel text-[8px] text-slate-900 ${
                            isTars
                              ? "bg-pink-200 hover:bg-pink-300"
                              : "bg-sky-200 hover:bg-sky-300"
                          }`}
                        >
                          <span>{lnk.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>

                  {idx === 0 && (
                    <div className="lg:col-span-1 flex items-center justify-center py-2">
                      <button
                        type="button"
                        onClick={() => spawnFriendshipBurst(50, "TECHSOC ♥ TARS!")}
                        className="flex flex-col items-center gap-1 px-3 py-3 bg-rose-500 hover:bg-rose-400 text-white border-4 border-slate-900 shadow-[4px_4px_0_#0f172a] cursor-pointer active:translate-y-0.5 hover:scale-110 transition-transform"
                        title="Trigger Co-Op Friendship Celebration!"
                      >
                        <Heart className="w-5 h-5 fill-white animate-ping" />
                        <span className="font-pixel text-[7px]">CO-OP</span>
                      </button>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {coOrganisers.length > 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {coOrganisers.slice(2).map((p) => (
                <div
                  key={p.id}
                  className="bg-white border-4 border-slate-900 p-5 sm:p-6 shadow-[8px_8px_0_#0f172a] flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b-2 border-slate-200">
                      <span className="px-2.5 py-1 font-pixel text-[8px] text-white border-2 border-slate-900 bg-sky-600">
                        Co-Org
                      </span>
                      <div className={state.reducedMotion ? "" : "animate-bounce"}>
                        <MiniGhostFriend color={p.accent} />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mb-3">
                      <div className="relative w-20 h-20 bg-white border-4 border-slate-900 shrink-0 overflow-hidden shadow-[3px_3px_0_#0f172a] flex items-center justify-center">
                        {p.logo ? (
                          <Image
                            src={p.logo}
                            alt={p.name}
                            fill
                            className={`object-contain ${
                              p.id === "coding-club-rvce" ? "scale-[1.8]" : "p-1"
                            }`}
                          />
                        ) : (
                          <span
                            className="font-pixel text-[9px] text-slate-900 text-center px-1"
                            style={{ color: p.accent }}
                          >
                            {p.shortName.slice(0, 6)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-pixel text-xs sm:text-sm text-slate-900 break-words leading-snug">{p.name}</h3>
                        <p className="font-pixel text-[8px] text-sky-700 mt-1">
                          {p.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="font-vt323 text-xl text-slate-700">{p.description}</p>
                    {p.links.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {p.links.map((l) => (
                          <a
                            key={l.label}
                            href={l.url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-pixel text-[8px]"
                          >
                            {l.label.toUpperCase()} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollPopSection>

        {/* COMMUNITY & OUTREACH PARTNERS */}
        <ScrollPopSection reducedMotion={state.reducedMotion} className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-300 border-4 border-slate-900 shadow-[4px_4px_0_#0f172a]">
            <Sparkles className="w-4 h-4 text-slate-900" />
            <h2 className="font-pixel text-xs sm:text-sm text-slate-900">
              COMMUNITY &amp; OUTREACH ALLIES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {communityPartners.map((p) => (
              <div
                key={p.id}
                className="bg-white border-4 border-slate-900 p-5 shadow-[6px_6px_0_#0f172a] flex flex-col justify-between gap-3 hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-24 h-16 bg-white border-2 border-slate-900 shrink-0 p-1 flex items-center justify-center">
                    {p.logo ? (
                      <Image
                        src={p.logo}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                      />
                    ) : (
                      <span
                        className="font-pixel text-[8px] text-center px-1"
                        style={{ color: p.accent }}
                      >
                        {p.shortName.slice(0, 8)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-2 py-0.5 bg-emerald-200 border border-slate-900 font-pixel text-[7px] text-slate-900 mb-1">
                      ALLIES
                    </span>
                    <h3 className="font-pixel text-xs sm:text-sm text-slate-900 break-words leading-snug">{p.name}</h3>
                    <p className="font-pixel text-[8px] text-emerald-700 mt-1">
                      {p.tagline}
                    </p>
                  </div>
                </div>
                <p className="font-vt323 text-xl text-slate-700">{p.description}</p>
                {p.links.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {p.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-pixel text-[8px]"
                      >
                        {l.label.toUpperCase()} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="bg-yellow-100 border-4 border-dashed border-slate-900 p-5 shadow-[6px_6px_0_#0f172a] flex flex-col justify-between gap-3 hover:-translate-y-1 transition-transform">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-pixel text-xs text-slate-900">
                    JOIN THE ARCADE SQUAD!
                  </h3>
                  <div className={state.reducedMotion ? "" : "animate-bounce"}>
                    <MiniGhostFriend color="#f97316" />
                  </div>
                </div>
                <p className="font-vt323 text-xl text-slate-800">
                  Tech communities, developer clubs, and student chapters interested in teaming up with D³ Fest 2026 can jump into Player 3 slot anytime!
                </p>
              </div>
              <Link
                href="/contact"
                onClick={() => playSfx("coin")}
                className="inline-flex items-center gap-2 self-start px-4 py-2 bg-slate-900 hover:bg-slate-800 text-yellow-300 font-pixel text-[9px]"
              >
                <span>TEAM UP WITH US</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollPopSection>

        {/* Next Section Portal -> Contact */}
        <ScrollPopSection reducedMotion={state.reducedMotion} className="flex justify-center pt-4">
          <Link
            href="/contact"
            onClick={() => playSfx("powerup")}
            className="flex items-center gap-4 px-7 py-4 bg-white hover:bg-sky-100 border-4 border-slate-900 shadow-[6px_6px_0_#0f172a] hover:-translate-y-1 transition-all"
          >
            <PixelBubbleDragon
              variant="bub"
              facing="right"
              reducedMotion={state.reducedMotion}
            />
            <div>
              <p className="font-pixel text-[9px] text-rose-600">NEXT: CONTACT HQ</p>
              <p className="font-vt323 text-2xl text-slate-900">
                Continue to Contact &amp; Help Desk →
              </p>
            </div>
          </Link>
        </ScrollPopSection>
      </div>
    </div>
  );
}
