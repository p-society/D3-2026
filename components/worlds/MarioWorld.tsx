"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { PixelAvatar, type AvatarAnimState } from "@/components/arcade/PixelAvatar";
import { CoinCollectible } from "@/components/arcade/CoinCollectible";
import { ArrowRight, ArrowLeft, ExternalLink, ArrowUp } from "lucide-react";

interface WorldCoin {
  id: string;
  x: number;
  yOffset: number;
}

const STAGE_SPACING = 1750;
const PIPE_X = STAGE_SPACING * 5 + 220;
const WORLD_WIDTH = PIPE_X + 1600;

const HOME_COINS: WorldCoin[] = [
  { id: "home-coin-1", x: 960, yOffset: 24 },
  { id: "home-coin-2", x: 1220, yOffset: 112 },
  { id: "home-coin-3", x: 2520, yOffset: 112 },
  { id: "home-coin-4", x: 2880, yOffset: 24 },
  { id: "home-coin-5", x: 4220, yOffset: 115 },
  { id: "home-coin-6", x: 4580, yOffset: 24 },
  { id: "home-coin-7", x: 5980, yOffset: 115 },
  { id: "home-coin-8", x: 6340, yOffset: 24 },
  { id: "home-coin-9", x: 7740, yOffset: 112 },
  { id: "home-coin-10", x: 8650, yOffset: 24 },
];

// Reachable floating brick & mystery block clusters
const SKY_BLOCKS = [
  { x: 760, y: 205, type: "brick" as const },
  { x: 806, y: 205, type: "mystery" as const },
  { x: 852, y: 205, type: "brick" as const },
  { x: 1480, y: 205, type: "mystery" as const },
  { x: 2460, y: 205, type: "brick" as const },
  { x: 2506, y: 205, type: "mystery" as const },
  { x: 2552, y: 205, type: "brick" as const },
  { x: 3240, y: 205, type: "mystery" as const },
  { x: 4160, y: 205, type: "brick" as const },
  { x: 4206, y: 205, type: "mystery" as const },
  { x: 4252, y: 205, type: "mystery" as const },
  { x: 4298, y: 205, type: "brick" as const },
  { x: 5920, y: 205, type: "brick" as const },
  { x: 5966, y: 205, type: "mystery" as const },
  { x: 6012, y: 205, type: "brick" as const },
  { x: 7680, y: 205, type: "mystery" as const },
  { x: 7726, y: 205, type: "brick" as const },
  { x: 7772, y: 205, type: "mystery" as const },
];

export function MarioWorld() {
  const router = useRouter();
  const { state, collectCoin, hasCollectedCoin } = usePlayer();
  const { playSfx } = useRetroAudio();

  const worldLayerRef = useRef<HTMLDivElement>(null);
  const cloudsLayerRef = useRef<HTMLDivElement>(null);
  const hillsLayerRef = useRef<HTMLDivElement>(null);

  const [avatarState, setAvatarState] = useState<AvatarAnimState>("idle");
  const [jumpY, setJumpY] = useState(0);
  const [facing, setFacing] = useState<"right" | "left">("right");
  const [progressPct, setProgressPct] = useState(0);
  const [enteringPipe, setEnteringPipe] = useState(false);
  const [bouncingBlock, setBouncingBlock] = useState<number | null>(null);
  const [usedMysteryBlocks, setUsedMysteryBlocks] = useState<number[]>([]);

  const jumpYRef = useRef(0);
  const jumpVelRef = useRef(0);
  const isJumpingRef = useRef(false);
  const worldXRef = useRef(0);
  const targetWorldXRef = useRef(0);
  const runTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const pipeEnteredRef = useRef(false);
  const blockCooldownRef = useRef<Record<number, number>>({});

  const getMaxScroll = () => {
    const avatarScreenX = Math.min(Math.max(window.innerWidth * 0.14, 56), 180);
    // Allow scrolling so avatarWorldX can pass right over PIPE_X
    return Math.max(0, PIPE_X - avatarScreenX + 120);
  };

  const moveWorldBy = useCallback((delta: number) => {
    if (pipeEnteredRef.current) return;
    const maxScroll = getMaxScroll();
    const next = Math.min(Math.max(targetWorldXRef.current + delta, 0), maxScroll);
    if (next !== targetWorldXRef.current) {
      setFacing(delta >= 0 ? "right" : "left");
      targetWorldXRef.current = next;
      setProgressPct(maxScroll > 0 ? Math.round((next / maxScroll) * 100) : 0);
      if (!isJumpingRef.current) {
        setAvatarState("run");
        if (runTimerRef.current) window.clearTimeout(runTimerRef.current);
        runTimerRef.current = window.setTimeout(() => {
          if (!isJumpingRef.current) setAvatarState("idle");
        }, 180);
      }
    }
  }, []);

  const jumpToStage = useCallback(
    (stageIndex: number) => {
      playSfx("start");
      const maxScroll = getMaxScroll();
      const target = Math.min(stageIndex * STAGE_SPACING, maxScroll);
      setFacing(target >= targetWorldXRef.current ? "right" : "left");
      targetWorldXRef.current = target;
      setProgressPct(maxScroll > 0 ? Math.round((target / maxScroll) * 100) : 0);
      if (!isJumpingRef.current) {
        setAvatarState("run");
        if (runTimerRef.current) window.clearTimeout(runTimerRef.current);
        runTimerRef.current = window.setTimeout(() => {
          if (!isJumpingRef.current) setAvatarState("idle");
        }, 450);
      }
    },
    [playSfx]
  );

  const triggerJump = useCallback(() => {
    if (isJumpingRef.current || pipeEnteredRef.current) return;
    isJumpingRef.current = true;
    jumpVelRef.current = 14;
    setAvatarState("jump");
    playSfx("jump");
  }, [playSfx]);

  const hitBlock = useCallback(
    (idx: number) => {
      const now = Date.now();
      if (now - (blockCooldownRef.current[idx] ?? 0) < 400) return;
      blockCooldownRef.current[idx] = now;

      setBouncingBlock(idx);
      window.setTimeout(() => setBouncingBlock((b) => (b === idx ? null : b)), 180);

      const blk = SKY_BLOCKS[idx];
      if (blk.type === "mystery" && !usedMysteryBlocks.includes(idx)) {
        setUsedMysteryBlocks((prev) => [...prev, idx]);
        collectCoin(`home-block-${idx}`, 2);
      } else {
        playSfx("blip");
      }
    },
    [collectCoin, playSfx, usedMysteryBlocks]
  );

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      moveWorldBy(delta * 1.35);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        triggerJump();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        moveWorldBy(150);
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        moveWorldBy(-150);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartXRef.current = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartXRef.current === null) return;
      const dx = touchStartXRef.current - e.touches[0].clientX;
      touchStartXRef.current = e.touches[0].clientX;
      moveWorldBy(dx * 2.2);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [moveWorldBy, triggerJump]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const diff = targetWorldXRef.current - worldXRef.current;
      if (Math.abs(diff) > 0.25) {
        worldXRef.current += state.reducedMotion ? diff : diff * 0.12;
      } else {
        worldXRef.current = targetWorldXRef.current;
      }

      const wx = worldXRef.current;
      if (worldLayerRef.current) {
        worldLayerRef.current.style.transform = `translate3d(${-wx}px, 0, 0)`;
      }
      if (cloudsLayerRef.current) {
        cloudsLayerRef.current.style.transform = `translate3d(${-wx * 0.2}px, 0, 0)`;
      }
      if (hillsLayerRef.current) {
        hillsLayerRef.current.style.transform = `translate3d(${-wx * 0.45}px, 0, 0)`;
      }

      if (isJumpingRef.current) {
        jumpYRef.current += jumpVelRef.current;
        jumpVelRef.current -= 0.72;
        if (jumpYRef.current <= 0) {
          jumpYRef.current = 0;
          jumpVelRef.current = 0;
          isJumpingRef.current = false;
          setAvatarState("land");
          window.setTimeout(() => setAvatarState("idle"), 110);
        }
        setJumpY(jumpYRef.current);
      }

      const avatarScreenX = Math.min(Math.max(window.innerWidth * 0.14, 56), 180);
      const avatarWorldX = wx + avatarScreenX;
      const avatarY = jumpYRef.current;

      // Coin pickup
      for (const coin of HOME_COINS) {
        if (hasCollectedCoin(coin.id)) continue;
        const dx = Math.abs(avatarWorldX - coin.x);
        const dy = Math.abs(avatarY + 24 - coin.yOffset);
        if (dx < 45 && dy < 45) {
          collectCoin(coin.id, 4);
        }
      }

      // Hit floating bricks & mystery blocks when jumping up
      if (jumpVelRef.current > 0 && avatarY >= 78 && avatarY <= 125) {
        SKY_BLOCKS.forEach((blk, idx) => {
          if (Math.abs(avatarWorldX - (blk.x + 22)) < 36) {
            hitBlock(idx);
          }
        });
      }

      // Jumping into/onto the green pipe transitions to Events
      if (
        !pipeEnteredRef.current &&
        Math.abs(avatarWorldX - (PIPE_X + 72)) < 95 &&
        avatarY > 25
      ) {
        pipeEnteredRef.current = true;
        setEnteringPipe(true);
        playSfx("powerup");
        window.setTimeout(() => {
          router.push("/events");
        }, 420);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (runTimerRef.current) window.clearTimeout(runTimerRef.current);
    };
  }, [state.reducedMotion, collectCoin, hasCollectedCoin, hitBlock, playSfx, router]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#5c94fc] pt-14 sm:pt-16 select-none">
      {/* Classic Mario Sky */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#3b82f6] via-[#5c94fc] to-[#93c5fd]" />

      {/* Parallax Clouds */}
      <div
        ref={cloudsLayerRef}
        className="absolute top-20 left-0 h-44 pointer-events-none will-change-transform"
        style={{ width: `${WORLD_WIDTH}px` }}
      >
        {[180, 740, 1400, 2100, 2900, 3700, 4600, 5500, 6400, 7300, 8200, 9100].map(
          (cx, i) => (
            <div
              key={i}
              className="absolute flex items-end"
              style={{ left: cx, top: i % 2 === 0 ? 12 : 48 }}
            >
              <div className="w-28 h-9 bg-white border-b-4 border-[#cbd5e1] rounded-full relative">
                <div className="absolute -top-4 left-4 w-11 h-7 bg-white rounded-full" />
                <div className="absolute -top-6 left-10 w-12 h-8 bg-white rounded-full" />
              </div>
            </div>
          )
        )}
      </div>

      {/* Parallax Hills */}
      <div
        ref={hillsLayerRef}
        className="absolute bottom-24 left-0 h-44 pointer-events-none will-change-transform"
        style={{ width: `${WORLD_WIDTH}px` }}
      >
        {[120, 880, 1750, 2650, 3550, 4450, 5350, 6250, 7150, 8050, 8950].map(
          (hx, i) => (
            <div
              key={i}
              className="absolute bottom-0 w-60 h-32 bg-[#22c55e] border-t-4 border-x-4 border-[#15803d] rounded-t-full"
              style={{ left: hx }}
            >
              <div className="w-4 h-6 bg-[#15803d] rounded-full mx-auto mt-7 opacity-50" />
            </div>
          )
        )}
      </div>

      {/* Foreground World Layer */}
      <div
        ref={worldLayerRef}
        className="absolute inset-0 will-change-transform"
        style={{ width: `${WORLD_WIDTH}px` }}
      >
        {/* Hittable Floating Mystery (?) & Brick Blocks */}
        {SKY_BLOCKS.map((b, i) => {
          const isBouncing = bouncingBlock === i;
          const isUsed = usedMysteryBlocks.includes(i) || hasCollectedCoin(`home-block-${i}`);
          return (
            <button
              key={i}
              type="button"
              onClick={() => hitBlock(i)}
              className={`absolute w-11 h-11 border-4 flex items-center justify-center font-pixel text-lg shadow-[4px_4px_0_rgba(0,0,0,0.4)] z-20 cursor-pointer transition-transform duration-150 ${
                isBouncing ? "-translate-y-4" : "translate-y-0"
              } ${
                b.type === "mystery"
                  ? isUsed
                    ? "bg-[#92400e] border-[#451a03] text-[#451a03]"
                    : "bg-[#fbbf24] border-[#78350f] text-[#78350f]"
                  : "bg-[#b45309] border-[#451a03]"
              }`}
              style={{
                left: `${b.x}px`,
                bottom: `${b.y}px`,
                backgroundImage:
                  b.type === "brick"
                    ? "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent 14px)"
                    : undefined,
              }}
              aria-label={b.type === "mystery" ? "Mystery block" : "Brick block"}
            >
              {b.type === "mystery" ? (isUsed ? "·" : "?") : ""}
            </button>
          );
        })}

        {/* STAGE 0: CENTERED HERO WITH FEST LOGO & START GAME */}
        <section
          className="absolute top-1/2 -translate-y-1/2 w-[calc(100vw-3rem)] max-w-3xl text-center z-20"
          style={{ left: "max(24px, calc(50vw - 384px))" }}
        >
          <div className="relative w-56 sm:w-72 h-20 sm:h-28 mx-auto mb-4 drop-shadow-[0_6px_0_rgba(0,0,0,0.45)]">
            <Image
              src="/assets/logo.png"
              alt="D³ FEST '26"
              fill
              priority
              className="object-contain"
            />
          </div>

          <h1 className="font-mario text-2xl sm:text-5xl text-[#ffe600] drop-shadow-[4px_4px_0_#000] mb-3">
            {FEST_CONFIG.motto}
          </h1>

          <p className="font-pixel text-xs sm:text-base text-white drop-shadow-[3px_3px_0_#000] mb-2">
            {FEST_CONFIG.tagline} • {FEST_CONFIG.organization}
          </p>

          <p className="font-vt323 text-2xl sm:text-3xl text-[#fef08a] drop-shadow-[2px_2px_0_#000] mb-6">
            DATES: TBA • {FEST_CONFIG.stats.days.toUpperCase()} NON-STOP
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => jumpToStage(1)}
              className="px-7 py-3.5 bg-[#39ff14] hover:bg-[#4ade80] text-black font-pixel text-xs sm:text-sm font-bold border-4 border-white shadow-[6px_6px_0_#000] cursor-pointer active:translate-y-0.5"
            >
              START GAME →
            </button>
            <Link
              href="/events"
              onClick={() => playSfx("blip")}
              className="px-5 py-3.5 bg-[#fbbf24] hover:bg-[#fde047] text-black font-pixel text-xs sm:text-sm font-bold border-4 border-white shadow-[6px_6px_0_#000]"
            >
              EXPLORE FEST
            </Link>
          </div>
        </section>

        {/* STAGE 1: 2025 STATS & HIGHLIGHTS */}
        <section
          className="absolute top-1/2 -translate-y-1/2 w-[calc(100vw-3rem)] max-w-3xl text-center z-20"
          style={{ left: `${STAGE_SPACING * 1 + 220}px` }}
        >
          <p className="font-pixel text-xs sm:text-sm text-[#ffe600] drop-shadow-[3px_3px_0_#000] mb-3">
            WORLD 01 // 2025 BENCHMARK HIGHLIGHTS
          </p>
          <h2 className="font-mario text-2xl sm:text-4xl text-white drop-shadow-[4px_4px_0_#000] mb-6">
            EAST INDIA&apos;S BIGGEST TECHFEST
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {[
              { val: FEST_CONFIG.stats.participants, lbl: "PARTICIPANTS" },
              { val: "1.9L+", lbl: "PRIZE POOL" },
              { val: "20+", lbl: "EVENTS" },
              { val: FEST_CONFIG.stats.colleges, lbl: "COLLEGES" },
              { val: FEST_CONFIG.stats.states, lbl: "STATES" },
              { val: FEST_CONFIG.stats.unstopImpressions, lbl: "UNSTOP VIEWS" },
            ].map((s, idx) => (
              <div key={idx} className="text-center">
                <p className="font-pixel text-xl sm:text-3xl text-[#ffe600] drop-shadow-[4px_4px_0_#000]">
                  {s.val}
                </p>
                <p className="font-vt323 text-2xl text-white drop-shadow-[2px_2px_0_#000]">
                  {s.lbl}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* STAGE 2: FEATURED ANNOUNCEMENTS */}
        <section
          className="absolute top-1/2 -translate-y-1/2 w-[calc(100vw-3rem)] max-w-3xl text-center z-20"
          style={{ left: `${STAGE_SPACING * 2 + 220}px` }}
        >
          <p className="font-pixel text-xs sm:text-sm text-[#ffe600] drop-shadow-[3px_3px_0_#000] mb-3">
            FEATURED ARENAS &amp; ANNOUNCEMENTS
          </p>
          <h2 className="font-mario text-2xl sm:text-4xl text-white drop-shadow-[4px_4px_0_#000] mb-5">
            CRAFT N CODE &apos;26 • CODE KOMBAT • BOT BOWL
          </h2>
          <p className="font-vt323 text-2xl sm:text-3xl text-white drop-shadow-[2px_2px_0_#000] mb-6 max-w-2xl mx-auto">
            24-Hour National Hackathon across 6 regional qualifiers, 1v1 algorithmic duels, FPV drone racing, cybersecurity CTFs &amp; hands-on robotics labs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/events"
              className="px-5 py-3 bg-[#ffe600] text-black font-pixel text-xs font-bold border-4 border-white shadow-[5px_5px_0_#000]"
            >
              VIEW ALL 17 EVENTS
            </Link>
            <a
              href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-pixel text-xs font-bold border-4 border-black shadow-[5px_5px_0_#000]"
            >
              <span>RULEBOOK PDF</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* STAGE 3: ATTRACTIONS & ACCOMMODATION */}
        <section
          className="absolute top-1/2 -translate-y-1/2 w-[calc(100vw-3rem)] max-w-3xl text-center z-20"
          style={{ left: `${STAGE_SPACING * 3 + 220}px` }}
        >
          <p className="font-pixel text-xs sm:text-sm text-[#39ff14] drop-shadow-[3px_3px_0_#000] mb-3">
            4 DAYS OF ARCADE ENGINEERING
          </p>
          <h2 className="font-mario text-2xl sm:text-4xl text-white drop-shadow-[4px_4px_0_#000] mb-5">
            HACKATHONS • ROBOTICS • WORKSHOPS • MERCH
          </h2>
          <p className="font-vt323 text-2xl sm:text-3xl text-[#fef08a] drop-shadow-[2px_2px_0_#000] mb-6">
            Complimentary on-campus hostel accommodation for shortlisted Craft N Code &apos;26 teams • Gigabit Wi-Fi • 24×7 Food Court.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/merch"
              className="px-5 py-3 bg-[#ff7bf5] text-black font-pixel text-xs font-bold border-4 border-white shadow-[5px_5px_0_#000]"
            >
              VISIT ITEM SHOP
            </Link>
            <Link
              href="/sponsors"
              className="px-5 py-3 bg-[#00f0ff] text-black font-pixel text-xs font-bold border-4 border-white shadow-[5px_5px_0_#000]"
            >
              SPONSORS SECTOR
            </Link>
          </div>
        </section>

        {/* STAGE 4: CASTLE — ABOUT D³ */}
        <section
          className="absolute top-1/2 -translate-y-1/2 w-[calc(100vw-3rem)] max-w-3xl text-center z-20"
          style={{ left: `${STAGE_SPACING * 4 + 220}px` }}
        >
          <p className="font-pixel text-xs sm:text-sm text-[#ffe600] drop-shadow-[3px_3px_0_#000] mb-3">
            🏰 CASTLE GATE // IIIT BHUBANESWAR
          </p>
          <h2 className="font-mario text-2xl sm:text-4xl text-white drop-shadow-[4px_4px_0_#000] mb-5">
            POWERED BY TECHSOC &amp; ARS
          </h2>
          <p className="font-vt323 text-2xl sm:text-3xl text-white drop-shadow-[2px_2px_0_#000] mb-6">
            Curated by the Technical Society and Automation &amp; Robotics Society of IIIT Bhubaneswar. Keep running right and jump into the green warp pipe!
          </p>
          <Link
            href="/about"
            className="inline-block px-6 py-3 bg-[#f97316] text-black font-pixel text-xs font-bold border-4 border-white shadow-[5px_5px_0_#000]"
          >
            READ OUR STORY
          </Link>
        </section>

        {/* STAGE 5: GREEN WARP PIPE — JUMP INTO PIPE TO ENTER EVENTS */}
        <div
          className="absolute bottom-24 z-25 flex flex-col items-center"
          style={{ left: `${PIPE_X}px` }}
        >
          <span className="mb-3 px-3 py-1.5 bg-[#ffe600] text-black font-pixel text-[10px] font-bold border-2 border-black shadow-[4px_4px_0_#000] animate-bounce">
            JUMP INTO PIPE → EVENTS
          </span>
          <div className="w-36 h-12 bg-[#22c55e] border-4 border-[#052e16]" />
          <div className="w-32 h-32 bg-[#16a34a] border-x-4 border-[#052e16] flex items-center justify-center">
            <span className="font-pixel text-[9px] text-white text-center leading-relaxed">
              WORLD 02
              <br />
              EVENTS
            </span>
          </div>
        </div>

        {/* COLLECTIBLE COINS */}
        {HOME_COINS.map((c) => (
          <div
            key={c.id}
            className="absolute z-30"
            style={{
              left: `${c.x}px`,
              bottom: `${96 + c.yOffset}px`,
            }}
          >
            <CoinCollectible
              coinId={c.id}
              amount={4}
              label={`Home coin ${c.id}`}
              size={32}
            />
          </div>
        ))}

        {/* Ground Tiles */}
        <div
          className="absolute bottom-0 left-0 h-24 bg-[#b45309] border-t-8 border-[#22c55e] z-20"
          style={{
            width: `${WORLD_WIDTH}px`,
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 2px, transparent 2px, transparent 48px), repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 2px, transparent 2px, transparent 24px)",
          }}
        />
      </div>

      {/* Selected Player Avatar */}
      <div
        className={`absolute bottom-24 z-30 pointer-events-none will-change-transform transition-opacity duration-300 ${
          enteringPipe ? "opacity-0 translate-y-12" : "opacity-100"
        }`}
        style={{
          left: "min(14vw, 150px)",
          transform: enteringPipe
            ? "translate3d(0, 48px, 0)"
            : `translate3d(0, ${-jumpY}px, 0)`,
        }}
      >
        <PixelAvatar
          avatarId={state.selectedAvatar}
          state={avatarState}
          size={72}
          facing={facing}
          reducedMotion={state.reducedMotion}
        />
      </div>

      {/* Bottom Controls */}
      <div className="fixed bottom-4 left-4 right-4 z-40 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => moveWorldBy(-450)}
            className="p-2.5 bg-black/80 hover:bg-black text-white border-2 border-white/40 cursor-pointer"
            aria-label="Run Left"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="px-3 py-2 bg-black/80 border-2 border-white/30 font-pixel text-[9px] text-white">
            {progressPct}%
          </div>
          <button
            type="button"
            onClick={() => moveWorldBy(450)}
            className="p-2.5 bg-black/80 hover:bg-black text-white border-2 border-white/40 cursor-pointer"
            aria-label="Run Right"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={triggerJump}
          className="pointer-events-auto px-5 py-2.5 bg-[#ffe600] hover:bg-[#fde047] text-black font-pixel text-[10px] font-bold border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-0.5 cursor-pointer flex items-center gap-1.5"
          aria-label="Jump"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>JUMP (SPACE)</span>
        </button>
      </div>
    </div>
  );
}
