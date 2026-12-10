"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PARTNERS_DATA, type PartnerProfile } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { ChevronLeft, ChevronRight, ExternalLink, ArrowRight } from "lucide-react";

function PixelFighter({
  variant,
  facing = "right",
  reducedMotion = false,
}: {
  variant: "p1" | "p2";
  facing?: "right" | "left";
  reducedMotion?: boolean;
}) {
  if (variant === "p1") {
    // 16-bit Arcade Bust Portrait: Dark-Gi Martial Artist (left side, looking right)
    return (
      <div
        className={`select-none pointer-events-none ${
          reducedMotion ? "" : "animate-[avatarIdle_1.6s_ease-in-out_infinite]"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          width={190}
          height={190}
          shapeRendering="crispEdges"
          className="drop-shadow-[0_8px_0_rgba(0,0,0,0.85)]"
        >
          {/* Spiky Brown Hair */}
          <rect x="6" y="2" width="16" height="4" fill="#451a03" />
          <rect x="4" y="4" width="20" height="4" fill="#78350f" />
          <rect x="22" y="5" width="4" height="3" fill="#451a03" />
          {/* Yellow Headband + Flowing Tails */}
          <rect x="5" y="8" width="18" height="2" fill="#facc15" />
          <rect x="1" y="9" width="4" height="2" fill="#eab308" />
          <rect x="0" y="11" width="3" height="2" fill="#ca8a04" />
          {/* Face & Strong Jaw (3/4 profile facing right) */}
          <rect x="7" y="10" width="14" height="10" fill="#fed7aa" />
          <rect x="19" y="12" width="3" height="6" fill="#fdba74" />
          <rect x="8" y="17" width="12" height="3" fill="#fdba74" />
          {/* Intense Eyebrows & Eyes */}
          <rect x="13" y="11" width="4" height="1" fill="#451a03" />
          <rect x="19" y="11" width="3" height="1" fill="#451a03" />
          <rect x="14" y="12" width="3" height="2" fill="#ffffff" />
          <rect x="15" y="12" width="2" height="2" fill="#1e293b" />
          <rect x="19" y="12" width="2" height="2" fill="#1e293b" />
          {/* Nose & Determined Mouth */}
          <rect x="19" y="14" width="2" height="2" fill="#ea580c" />
          <rect x="15" y="17" width="4" height="1" fill="#9a3412" />
          {/* Neck & Shoulders */}
          <rect x="9" y="20" width="8" height="4" fill="#fdba74" />
          {/* Dark Navy Gi + Yellow Trim */}
          <rect x="2" y="22" width="24" height="10" fill="#0f172a" />
          <rect x="1" y="24" width="6" height="8" fill="#1e293b" />
          <rect x="18" y="22" width="7" height="10" fill="#1e293b" />
          <rect x="8" y="22" width="3" height="10" fill="#facc15" />
          <rect x="11" y="24" width="5" height="8" fill="#fed7aa" />
        </svg>
      </div>
    );
  }

  // 16-bit Arcade Bust Portrait: Red-Gi Blonde Brawler (right side, hand forward)
  return (
    <div
      className={`select-none pointer-events-none ${
        reducedMotion ? "" : "animate-[avatarIdle_1.6s_ease-in-out_infinite]"
      }`}
      style={{ transform: facing === "right" ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        width={190}
        height={190}
        shapeRendering="crispEdges"
        className="drop-shadow-[0_8px_0_rgba(0,0,0,0.85)]"
      >
        {/* Spiky Blonde Hair */}
        <rect x="11" y="1" width="10" height="3" fill="#eab308" />
        <rect x="8" y="3" width="16" height="5" fill="#facc15" />
        <rect x="9" y="2" width="3" height="2" fill="#fde047" />
        <rect x="17" y="2" width="4" height="2" fill="#fde047" />
        {/* Face */}
        <rect x="10" y="8" width="12" height="11" fill="#fed7aa" />
        <rect x="11" y="16" width="10" height="3" fill="#fdba74" />
        {/* Fierce Eyebrows & Eyes */}
        <rect x="11" y="10" width="4" height="1" fill="#713f12" />
        <rect x="17" y="10" width="4" height="1" fill="#713f12" />
        <rect x="12" y="11" width="3" height="2" fill="#ffffff" />
        <rect x="17" y="11" width="3" height="2" fill="#ffffff" />
        <rect x="13" y="11" width="2" height="2" fill="#0f172a" />
        <rect x="17" y="11" width="2" height="2" fill="#0f172a" />
        {/* Battle Cry Mouth */}
        <rect x="14" y="15" width="4" height="3" fill="#7f1d1d" />
        <rect x="14" y="15" width="4" height="1" fill="#ffffff" />
        {/* Neck & Red Sleeveless Gi */}
        <rect x="12" y="19" width="8" height="3" fill="#fdba74" />
        <rect x="4" y="21" width="24" height="11" fill="#dc2626" />
        <rect x="7" y="21" width="4" height="11" fill="#b91c1c" />
        <rect x="21" y="21" width="4" height="11" fill="#b91c1c" />
        <rect x="12" y="22" width="8" height="10" fill="#fed7aa" />
        {/* Outstretched Guard Hand */}
        <rect x="6" y="23" width="7" height="7" fill="#fdba74" />
        <rect x="5" y="22" width="2" height="4" fill="#fed7aa" />
        <rect x="7" y="21" width="2" height="3" fill="#fed7aa" />
        <rect x="10" y="21" width="2" height="3" fill="#fed7aa" />
      </svg>
    </div>
  );
}

const FIGHTER_META: Record<
  string,
  { ability: string; origin: string; aura: number; power: number }
> = {
  "techsoc-iiitbh": {
    ability: "Hackathons & Code",
    origin: "IIIT Bhubaneswar",
    aura: 99,
    power: 98,
  },
  "ars-iiitbh": {
    ability: "Robotics & Drones",
    origin: "IIIT Bhubaneswar",
    aura: 99,
    power: 99,
  },
  eventopia: {
    ability: "National Outreach",
    origin: "India",
    aura: 99,
    power: 97,
  },
};

export function PartnerSelectWorld() {
  const { state } = usePlayer();
  const { playSfx } = useRetroAudio();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const activePartner: PartnerProfile = PARTNERS_DATA[selectedIdx];
  const coOrganisers = PARTNERS_DATA.filter((p) => p.role === "co-organiser");
  const communityPartners = PARTNERS_DATA.filter(
    (p) => p.role === "community-partner"
  );

  const selectPartner = (idx: number) => {
    playSfx("blip");
    setSelectedIdx(idx);
  };

  return (
    <div className="min-h-screen bg-black text-white pt-20 pb-24 px-1 sm:px-3 overflow-x-hidden">
      <div className="w-full mx-auto flex items-start justify-between gap-2">
        {/* Left Side Fighter (P1, pinned to top-left beside SELECT PLAYER box) */}
        <div className="hidden xl:flex flex-col items-center gap-1.5 shrink-0 pt-2 pl-1">
          <PixelFighter
            variant="p1"
            facing="right"
            reducedMotion={state.reducedMotion}
          />
          <div className="px-2.5 py-1 bg-[#ef4444] text-white font-pixel text-xs border-2 border-white">
            1P
          </div>
          <span className="font-pixel text-[8px] text-[#facc15]">VS</span>
        </div>

        <div className="flex-1 max-w-5xl mx-auto">
          {/* Classic 90s Arcade SELECT PLAYER Screen */}
          <div className="bg-black border-4 border-zinc-700 p-4 sm:p-8 shadow-[0_0_40px_rgba(255,255,255,0.08)] mb-12">
            {/* Compact 1P VS 2P Fighter Strip on smaller screens */}
            <div className="flex xl:hidden items-center justify-between px-1 mb-3">
              <div className="flex items-center gap-2">
                <PixelFighter
                  variant="p1"
                  facing="right"
                  reducedMotion={state.reducedMotion}
                />
                <span className="font-pixel text-xs text-[#ef4444]">1P</span>
              </div>
              <span className="font-pixel text-base text-[#ffe600]">1P VS 2P</span>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-xs text-[#00f0ff]">2P</span>
                <PixelFighter
                  variant="p2"
                  facing="left"
                  reducedMotion={state.reducedMotion}
                />
              </div>
            </div>

            {/* 1P VS 2P + SELECT PLAYER Title */}
            <p className="hidden xl:block font-pixel text-xs text-[#ffe600] text-center tracking-widest mb-2">
              1P VS 2P
            </p>
            <h1 className="font-pixel text-2xl sm:text-5xl text-[#ef4444] text-center tracking-widest mb-8 drop-shadow-[3px_3px_0_#7f1d1d]">
              SELECT PLAYER
            </h1>

          {/* Big Side Arrows + 3 White-Framed Portrait Cards */}
          <div className="flex items-center gap-2 sm:gap-5">
            {/* Big Left Arrow */}
            <button
              type="button"
              onClick={() =>
                selectPartner(
                  (selectedIdx - 1 + PARTNERS_DATA.length) %
                    PARTNERS_DATA.length
                )
              }
              className="shrink-0 p-3 sm:p-5 bg-zinc-950 hover:bg-zinc-800 border-4 border-white text-[#ffe600] cursor-pointer active:scale-95 transition-transform"
              aria-label="Previous character"
            >
              <ChevronLeft className="w-7 h-7 sm:w-10 sm:h-10" />
            </button>

            {/* Portrait Cards Row */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-5">
              {PARTNERS_DATA.map((p, idx) => {
                const isSelected = idx === selectedIdx;
                const meta = FIGHTER_META[p.id] ?? {
                  ability: "Tech & Innovation",
                  origin: "India",
                  aura: 99,
                  power: 98,
                };

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPartner(idx)}
                    className="flex flex-col items-center text-left cursor-pointer group focus:outline-none"
                  >
                    {/* White-Framed Portrait Box */}
                    <div
                      className={`relative w-full aspect-[4/3] bg-[#fefce8] border-4 p-4 flex items-center justify-center transition-transform ${
                        isSelected
                          ? "border-white scale-[1.03] shadow-[0_0_24px_rgba(255,255,255,0.45)]"
                          : "border-zinc-600 opacity-80 group-hover:opacity-100"
                      }`}
                    >
                      <div className="relative w-36 h-28 sm:w-44 sm:h-32">
                        <Image
                          src={p.logo}
                          alt={p.shortName}
                          fill
                          className="object-contain"
                        />
                      </div>
                      {isSelected && (
                        <span className="absolute bottom-2 right-2 font-pixel text-base sm:text-xl text-[#ef4444] drop-shadow-[2px_2px_0_#000]">
                          1P
                        </span>
                      )}
                    </div>

                    {/* Yellow Arcade Name */}
                    <h2 className="font-pixel text-sm sm:text-base text-[#facc15] tracking-wider mt-3 mb-2 text-center">
                      {p.shortName}
                    </h2>

                    {/* Green Arcade Stats */}
                    <div className="w-full font-pixel text-[9px] sm:text-[10px] text-[#22c55e] space-y-1 leading-relaxed">
                      <p>Ability: {meta.ability}</p>
                      <p>Origin: {meta.origin}</p>
                      <p>
                        Aura: {meta.aura} &nbsp; Power: {meta.power}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Big Right Arrow */}
            <button
              type="button"
              onClick={() =>
                selectPartner((selectedIdx + 1) % PARTNERS_DATA.length)
              }
              className="shrink-0 p-3 sm:p-5 bg-zinc-950 hover:bg-zinc-800 border-4 border-white text-[#ffe600] cursor-pointer active:scale-95 transition-transform"
              aria-label="Next character"
            >
              <ChevronRight className="w-7 h-7 sm:w-10 sm:h-10" />
            </button>
          </div>

          {/* Active Selected Partner Details Bar */}
          <div className="mt-8 pt-6 border-t-2 border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="font-pixel text-[10px] text-[#facc15] mb-1">
                SELECTED: {activePartner.name}
              </p>
              <p className="font-vt323 text-xl text-zinc-300 max-w-3xl">
                {activePartner.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {activePartner.links.map((lnk, i) => (
                <a
                  key={i}
                  href={lnk.url}
                  target={lnk.url.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  onClick={() => playSfx("coin")}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-950 border-2 border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-black font-pixel text-[9px]"
                >
                  <span>{lnk.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Full List of All Partners at the Bottom */}
        <section className="space-y-8 mb-12">
          <div>
            <h2 className="font-pixel text-sm sm:text-base text-[#facc15] mb-4">
              CO-ORGANISERS
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {coOrganisers.map((p) => (
                <div
                  key={p.id}
                  className="bg-zinc-950 border-2 border-zinc-700 p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 bg-white border-2 border-white shrink-0 p-1">
                      <Image
                        src={p.logo}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-pixel text-xs text-white">{p.name}</h3>
                      <p className="font-pixel text-[8px] text-[#22c55e] mt-1">
                        {p.tagline}
                      </p>
                    </div>
                  </div>
                  <p className="font-vt323 text-lg text-zinc-300">{p.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-pixel text-sm sm:text-base text-[#facc15] mb-4">
              COMMUNITY &amp; OUTREACH PARTNERS
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communityPartners.map((p) => (
                <div
                  key={p.id}
                  className="bg-zinc-950 border-2 border-zinc-700 p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-16 bg-white border-2 border-white shrink-0 p-1">
                      <Image
                        src={p.logo}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-pixel text-sm text-white">{p.name}</h3>
                      <p className="font-pixel text-[8px] text-[#22c55e] mt-1">
                        {p.tagline}
                      </p>
                    </div>
                  </div>
                  <p className="font-vt323 text-lg text-zinc-300">{p.description}</p>
                </div>
              ))}

              <div className="bg-zinc-950 border-2 border-dashed border-zinc-700 p-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-pixel text-xs text-white mb-1">
                    BECOME A COMMUNITY PARTNER
                  </h3>
                  <p className="font-vt323 text-lg text-zinc-400">
                    Tech communities, developer clubs, and student chapters interested in partnering with D³ Fest 2026 can reach out directly.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 font-pixel text-[9px] text-[#22c55e] hover:underline"
                >
                  CONTACT OUTREACH HQ <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Exit -> Contact */}
        <div className="flex justify-center">
          <Link
            href="/contact"
            onClick={() => playSfx("powerup")}
            className="flex items-center gap-3 px-7 py-4 bg-zinc-950 hover:bg-zinc-900 border-4 border-white transition-all"
          >
            <span className="font-pixel text-xs text-[#facc15]">
              FINAL STAGE: WORLD 07 — GAME OVER (CONTACT) →
            </span>
          </Link>
        </div>
        </div>

        {/* Right Side Fighter (P2, pinned to top-right beside SELECT PLAYER box) */}
        <div className="hidden xl:flex flex-col items-center gap-1.5 shrink-0 pt-2 pr-1">
          <PixelFighter
            variant="p2"
            facing="left"
            reducedMotion={state.reducedMotion}
          />
          <div className="px-2.5 py-1 bg-[#2563eb] text-white font-pixel text-xs border-2 border-white">
            2P
          </div>
          <span className="font-pixel text-[8px] text-[#39ff14]">VS</span>
        </div>
      </div>
    </div>
  );
}
