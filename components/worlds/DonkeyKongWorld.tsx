"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { ACCOMMODATION_INFO, GALLERY_IMAGES } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { PixelAvatar, type AvatarAnimState } from "@/components/arcade/PixelAvatar";
import { CoinCollectible } from "@/components/arcade/CoinCollectible";
import {
  Terminal,
  Trophy,
  Cpu,
  ShieldCheck,
  Bed,
  Train,
  Plane,
  HelpCircle,
  Camera,
  X,
} from "lucide-react";

export function DonkeyKongWorld() {
  const router = useRouter();
  const { state } = usePlayer();
  const { playSfx } = useRetroAudio();

  const [scrollPct, setScrollPct] = useState(0);
  const [avatarState, setAvatarState] = useState<AvatarAnimState>("idle");
  const [autoJumpY, setAutoJumpY] = useState(0);
  const [exitingOffScreen, setExitingOffScreen] = useState(false);
  const [barrelX, setBarrelX] = useState(92);
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);

  const exitTriggeredRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const currentLvlRef = useRef(0);
  const avatarXRef = useRef(12);
  const barrelXRef = useRef(92);

  // Compute current girder level (0..4) and avatar X/facing
  const totalLevels = 5;
  const scaled = (scrollPct / 100) * totalLevels;
  const lvl = Math.min(totalLevels - 1, Math.floor(scaled));
  const lvlP = Math.min(1, scaled - lvl);
  const isClimbing = lvl > 0 && lvlP < 0.2;
  const walkP = isClimbing ? 0 : lvl === 0 ? lvlP : (lvlP - 0.2) / 0.8;
  const avatarX = lvl % 2 === 0 ? 10 + walkP * 80 : 90 - walkP * 80;
  const avatarFacing: "right" | "left" = lvl % 2 === 0 ? "right" : "left";
  const avatarTopPct = 14 + lvl * 18 - (isClimbing ? (1 - lvlP / 0.2) * 14 : 0);

  currentLvlRef.current = lvl;
  avatarXRef.current = avatarX;

  const triggerExitToMerch = () => {
    if (exitTriggeredRef.current) return;
    exitTriggeredRef.current = true;
    setExitingOffScreen(true);
    setAvatarState("run");
    playSfx("powerup");
    window.setTimeout(() => {
      router.push("/merch");
    }, 650);
  };

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollPct(pct);

      const s = (pct / 100) * totalLevels;
      const curLvl = Math.min(totalLevels - 1, Math.floor(s));
      const curLvlP = Math.min(1, s - curLvl);
      const climbing = curLvl > 0 && curLvlP < 0.2;

      if (!exitTriggeredRef.current) {
        setAvatarState(climbing ? "climb" : "run");
      }

      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (!exitTriggeredRef.current) {
          setAvatarState("idle");
        }
      }, 200);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  // Press SPACE (or click the exit ladder/sign) when near bottom to climb & go to Merch
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        tag === "button" ||
        tag === "a" ||
        target?.isContentEditable
      ) {
        return;
      }
      if ((e.code === "Space" || e.code === "Enter") && scrollPct >= 85) {
        e.preventDefault();
        triggerExitToMerch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scrollPct]);

  // Moving barrel loop: barrel only arrives on the platform the character is currently on!
  useEffect(() => {
    let rafId = 0;
    let lastLvl = currentLvlRef.current;

    const tick = () => {
      const curLvl = currentLvlRef.current;
      const walksRight = curLvl % 2 === 0;

      // Reset barrel to the far edge whenever the character enters a new platform
      if (curLvl !== lastLvl) {
        lastLvl = curLvl;
        barrelXRef.current = walksRight ? 94 : 6;
      }

      if (!state.reducedMotion) {
        const speed = walksRight ? -0.55 : 0.55;
        barrelXRef.current += speed;
        if (walksRight && barrelXRef.current < 4) {
          barrelXRef.current = 94;
        } else if (!walksRight && barrelXRef.current > 96) {
          barrelXRef.current = 6;
        }
        setBarrelX(barrelXRef.current);
      }

      // Auto-jump animation whenever the moving barrel approaches the character
      const dist = Math.abs(barrelXRef.current - avatarXRef.current);
      if (dist < 8 && !state.reducedMotion) {
        const arc = Math.sin((1 - dist / 8) * Math.PI) * 44;
        setAutoJumpY(arc);
      } else {
        setAutoJumpY(0);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.reducedMotion]);

  return (
    <div className="relative min-h-screen bg-[#0c0504] text-white pt-20 pb-28 px-3 sm:px-6 overflow-x-hidden">
      {/* FULL-BACKGROUND DONKEY KONG WORLD */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden pt-16">
        {/* Industrial Girder Levels */}
        {[0, 1, 2, 3, 4].map((gLvl) => (
          <div
            key={gLvl}
            className="absolute left-4 right-4 h-4 bg-[#b91c1c]/80 border-y-2 border-[#fca5a5]/40"
            style={{
              top: `${18 + gLvl * 18}%`,
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 8px, transparent 8px, transparent 16px)",
            }}
          >
            {gLvl < 4 && (
              <div
                className={`absolute top-4 w-7 h-[16vh] border-x-4 border-[#38bdf8]/75 ${
                  gLvl % 2 === 0 ? "right-8 sm:right-16" : "left-8 sm:left-16"
                }`}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(56,189,248,0.8) 0px, rgba(56,189,248,0.8) 3px, transparent 3px, transparent 12px)",
                }}
              />
            )}
          </div>
        ))}

        {/* Moving Barrel (only on the platform the character is currently on) */}
        {!exitingOffScreen && (
          <div
            className={`absolute w-7 h-7 rounded-full bg-[#b45309] border-2 border-[#fde047] flex items-center justify-center font-pixel text-[7px] text-white shadow-lg ${
              state.reducedMotion ? "" : "animate-spin"
            }`}
            style={{
              left: `${barrelX}%`,
              top: `calc(${18 + lvl * 18}% - 26px)`,
            }}
          >
            ●
          </div>
        )}

        {/* Donkey Kong Boss Badge */}
        <div
          className="absolute left-6 px-3 py-1.5 bg-[#78350f] border-2 border-[#fbbf24] font-pixel text-[9px] text-[#fde047]"
          style={{ top: "11%" }}
        >
          DK TOWER // SCROLL TO DESCEND
        </div>

        {/* Avatar Traversing Full-Screen Donkey Kong World (walks off screen on exit) */}
        <div
          className={`absolute z-10 will-change-transform ${
            exitingOffScreen
              ? "transition-transform duration-700 translate-x-[110vw]"
              : "transition-all duration-100"
          }`}
          style={{
            left: `calc(${avatarX}% - 22px)`,
            top: `calc(${avatarTopPct}% - ${autoJumpY}px)`,
          }}
        >
          <PixelAvatar
            avatarId={state.selectedAvatar}
            state={autoJumpY > 6 ? "jump" : avatarState}
            size={48}
            facing={exitingOffScreen ? "right" : avatarFacing}
            reducedMotion={state.reducedMotion}
          />
        </div>
      </div>

      {/* FOREGROUND ABOUT CONTENT */}
      <div className="max-w-5xl mx-auto relative z-10 space-y-12">
        {/* Intro & Manifesto */}
        <section className="bg-[#120907]/88 backdrop-blur-sm border-4 border-[#ea580c] p-6 sm:p-8 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="px-3 py-1 bg-black border border-[#f97316] text-[#f97316] font-pixel text-[9px]">
              WORLD 03 // DONKEY KONG TOWER
            </span>
            <CoinCollectible coinId="about-coin-1" amount={5} label="Hidden tower coin 1" />
          </div>
          <h1 className="font-pixel text-2xl sm:text-4xl text-white mb-2">
            DREAM. <span className="text-[#f97316]">DARE.</span>{" "}
            <span className="text-[#fbbf24]">DEVELOP.</span>
          </h1>
          <p className="font-vt323 text-xl sm:text-2xl text-amber-200 mb-4">
            EAST INDIA&apos;S PREMIER TECHFEST AT IIIT BHUBANESWAR
          </p>
          <div className="bg-black/70 border border-white/15 p-4">
            <p className="font-pixel text-[10px] text-[#38bdf8] flex items-center gap-2 mb-2">
              <Terminal className="w-4 h-4" /> THE D³ MANIFESTO
            </p>
            <p className="font-vt323 text-xl text-zinc-200 leading-relaxed">
              Brought to life by the <strong>Technical Society</strong> and <strong>Automation and Robotics Society</strong> of <strong>IIIT Bhubaneswar</strong>, D³ is a four-day symphony of arcade aesthetics and futuristic innovation crafted for dreamers, doers, and disruptors.
            </p>
          </div>
        </section>

        {/* 3 Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: "01",
              name: "DREAM",
              tag: "REWIND THE PAST",
              color: "#38bdf8",
              desc: "Channel the iconic energy of 80s coin-op cabinets, synthwave aesthetics, and fearless curiosity.",
            },
            {
              step: "02",
              name: "DARE",
              tag: "ENTER THE ARENA",
              color: "#f97316",
              desc: "Step into 24-hour hackathons, 1v1 algorithmic duels, combat bot battles, and cyber CTF arenas.",
            },
            {
              step: "03",
              name: "DEVELOP",
              tag: "FAST-FORWARD THE FUTURE",
              color: "#fbbf24",
              desc: "Convert experimental prototypes into scalable software, intelligent automation, and startup solutions.",
            },
          ].map((p) => (
            <div
              key={p.step}
              className="p-5 bg-[#120907]/90 backdrop-blur-sm border-2"
              style={{ borderColor: p.color }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-pixel text-[8px] text-zinc-400">{p.tag}</span>
                <span className="font-pixel text-xs" style={{ color: p.color }}>
                  {p.step}
                </span>
              </div>
              <h2 className="font-pixel text-lg mb-2" style={{ color: p.color }}>
                {p.name}
              </h2>
              <p className="font-vt323 text-lg text-zinc-300 leading-snug">{p.desc}</p>
            </div>
          ))}
        </section>

        {/* 2025 Benchmark Stats */}
        <section className="bg-[#120907]/90 backdrop-blur-sm border-2 border-[#fbbf24] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-pixel text-sm sm:text-base text-[#fbbf24] flex items-center gap-2">
              <Trophy className="w-4 h-4" /> 2025 BENCHMARK MILESTONES
            </h2>
            <CoinCollectible coinId="about-coin-2" amount={5} label="Hidden tower coin 2" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { val: FEST_CONFIG.stats.participants, lbl: "TOTAL PARTICIPANTS" },
              { val: FEST_CONFIG.stats.unstopImpressions, lbl: "UNSTOP IMPRESSIONS" },
              { val: FEST_CONFIG.stats.websiteViews, lbl: "WEBSITE PAGEVIEWS" },
              { val: FEST_CONFIG.stats.socialReach, lbl: "SOCIAL MEDIA REACH" },
              { val: `${FEST_CONFIG.stats.colleges} COLLEGES`, lbl: `${FEST_CONFIG.stats.states} STATES` },
              { val: FEST_CONFIG.stats.days, lbl: "NON-STOP TECHFEST" },
            ].map((s, i) => (
              <div key={i} className="p-3 bg-black/75 border border-white/15">
                <p className="font-pixel text-base sm:text-xl text-[#39ff14]">{s.val}</p>
                <p className="font-vt323 text-base text-zinc-300">{s.lbl}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Organisers + Accommodation & Travel */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#120907]/90 backdrop-blur-sm border-2 border-[#38bdf8] p-5">
            <h2 className="font-pixel text-sm text-[#38bdf8] mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4" /> ORGANIZING SOCIETIES
            </h2>
            <ul className="space-y-3 font-vt323 text-lg text-zinc-200 mb-4">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-[#38bdf8] shrink-0 mt-1" />
                <span>
                  <strong>Technical Society (TechSoc)</strong> — Software hackathons, competitive programming &amp; web3 tracks.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-[#f97316] shrink-0 mt-1" />
                <span>
                  <strong>Automation &amp; Robotics Society (ARS)</strong> — Combat bots, autonomous drones &amp; IoT showcases.
                </span>
              </li>
            </ul>

            <h3 className="font-pixel text-xs text-[#fbbf24] mb-2 flex items-center gap-2">
              <Bed className="w-4 h-4" /> CAMPUS ACCOMMODATION
            </h3>
            <div className="space-y-2 font-vt323 text-base text-zinc-300">
              {ACCOMMODATION_INFO.facilities.map((f, i) => (
                <div key={i} className="p-2.5 bg-black/60 border border-white/10">
                  <strong className="text-white">{f.title}:</strong> {f.desc}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#120907]/90 backdrop-blur-sm border-2 border-[#f97316] p-5">
            <h2 className="font-pixel text-sm text-[#f97316] mb-3">
              HOW TO REACH IIIT BHUBANESWAR
            </h2>
            <div className="space-y-3 mb-5">
              {ACCOMMODATION_INFO.travelModes.map((m, i) => (
                <div key={i} className="p-3 bg-black/60 border border-white/10">
                  <p className="font-pixel text-[9px] text-[#fbbf24] flex items-center gap-1.5 mb-1">
                    {i === 0 ? <Train className="w-3.5 h-3.5" /> : <Plane className="w-3.5 h-3.5" />}
                    <span>{m.type} — {m.distance}</span>
                  </p>
                  <p className="font-pixel text-[10px] text-white mb-1">{m.name}</p>
                  <p className="font-vt323 text-base text-zinc-300">{m.instructions}</p>
                </div>
              ))}
            </div>

            <h3 className="font-pixel text-xs text-[#39ff14] mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" /> QUICK FAQS
            </h3>
            <div className="space-y-2">
              {ACCOMMODATION_INFO.faqs.map((faq, i) => (
                <div key={i} className="p-2.5 bg-black/60 border border-white/10">
                  <p className="font-pixel text-[8px] text-[#39ff14] mb-0.5">Q: {faq.q}</p>
                  <p className="font-vt323 text-base text-zinc-300">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Integrated Gallery */}
        <section className="bg-[#120907]/90 backdrop-blur-sm border-2 border-white/25 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-pixel text-sm sm:text-base text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#fbbf24]" /> RETRO MEMORY GALLERY
            </h2>
            <CoinCollectible coinId="about-coin-3" amount={5} label="Hidden tower coin 3" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {GALLERY_IMAGES.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setLightboxImg(img);
                }}
                className="group relative aspect-[4/3] bg-black border-2 border-white/15 hover:border-[#fbbf24] overflow-hidden cursor-pointer"
              >
                <Image
                  src={img.src}
                  alt={img.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  loading="lazy"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Generous spacing before Exit Ladder & Signpost */}
        <div className="pt-20 sm:pt-28 pb-12 flex justify-end">
          <button
            type="button"
            onClick={triggerExitToMerch}
            className="flex flex-col items-center group cursor-pointer focus:outline-none"
          >
            {/* Exit Ladder */}
            <div
              className="w-10 h-16 border-x-4 border-[#38bdf8] mb-1 group-hover:scale-105 transition-transform"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, #38bdf8 0px, #38bdf8 3px, transparent 3px, transparent 10px)",
              }}
            />
            {/* Wooden / Retro Sign Marked NEXT PAGE (MERCH) */}
            <div className="px-6 py-4 bg-[#78350f] border-4 border-[#fbbf24] shadow-[6px_6px_0_#000] group-hover:scale-105 transition-transform text-center">
              <p className="font-pixel text-xs sm:text-sm text-[#fde047] mb-1">
                NEXT PAGE (MERCH) →
              </p>
              <p className="font-vt323 text-lg text-white">
                {exitingOffScreen
                  ? "CLIMBING LADDER..."
                  : "CLICK OR PRESS SPACE TO CLIMB EXIT LADDER"}
              </p>
            </div>
            {/* Signpost Pole */}
            <div className="w-4 h-12 bg-[#451a03] border-x-2 border-[#78350f]" />
          </button>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#120907] border-4 border-[#fbbf24] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-pixel text-[10px] text-[#fbbf24]">
                {lightboxImg.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative w-full aspect-[16/10] bg-black">
              <Image
                src={lightboxImg.src}
                alt={lightboxImg.title}
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
