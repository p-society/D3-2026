"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { FEST_CONFIG, type EventItem } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import {
  Flag,
  MapPin,
  Trophy,
  Clock,
  ArrowRight,
  Zap,
  Bookmark,
  X,
} from "lucide-react";

// ============================================================================
// DAY-WISE CHECKPOINT DATA (MATCHES public/car_race_schedule.html 3D GANTRIES)
// ============================================================================
interface CheckpointEventMeta {
  id: string;
  hypeTag?: string;
  durationBadge?: string;
}

interface CheckpointDef {
  id: string;
  scrollU: number; // 0..1 scroll progress
  trackU: number; // 0..0.94 exact Three.js track position
  kind: "partial" | "main" | "finish";
  shortLabel: string;
  banner: string;
  dateLabel: string;
  tagline: string;
  accent: string;
  events: CheckpointEventMeta[];
}

const MAX_TRACK_U = 0.94;

const CHECKPOINTS: CheckpointDef[] = [
  {
    id: "day-0",
    scrollU: 0.08 / MAX_TRACK_U,
    trackU: 0.08,
    kind: "partial",
    shortLabel: "DAY 0",
    banner: "DAY 0 // IGNITION!",
    dateLabel: "4 FEB 2027",
    tagline: "WARM-UP LAP • LIGHTS OUT SOON!",
    accent: "#38e8ff",
    events: [{ id: "welcoming-ceremony", hypeTag: "OPENING CEREMONY" }],
  },
  {
    id: "day-1",
    scrollU: 0.25 / MAX_TRACK_U,
    trackU: 0.25,
    kind: "main",
    shortLabel: "DAY 1",
    banner: "CHECKPOINT 1! +15s",
    dateLabel: "5 FEB 2027",
    tagline: "NO SLEEP • FULL THROTTLE!",
    accent: "#ffe135",
    events: [
      { id: "craft-n-code", hypeTag: "FLAGSHIP HACKATHON", durationBadge: "RUNS 5–6 FEB" },
      { id: "ctf-arena", hypeTag: "CYBER WARFARE", durationBadge: "RUNS 5–7 FEB" },
      { id: "robo-rash", hypeTag: "ALL-TERRAIN RUSH" },
      { id: "quantfest", hypeTag: "ALGO TRADING" },
    ],
  },
  {
    id: "day-2",
    scrollU: 0.42 / MAX_TRACK_U,
    trackU: 0.42,
    kind: "main",
    shortLabel: "DAY 2",
    banner: "CHECKPOINT 2! +15s",
    dateLabel: "6 FEB 2027",
    tagline: "METAL • DRONES • MAYHEM!",
    accent: "#5ef58d",
    events: [
      { id: "bot-bowl", hypeTag: "ROBOSOCCER CLASH" },
      { id: "flytron", hypeTag: "FPV SKY DUELS" },
      { id: "buildathon", hypeTag: "HARDWARE SPRINT", durationBadge: "RUNS 6–7 FEB" },
    ],
  },
  {
    id: "day-3",
    scrollU: 0.59 / MAX_TRACK_U,
    trackU: 0.59,
    kind: "main",
    shortLabel: "DAY 3",
    banner: "CHECKPOINT 3! FINAL LAP!",
    dateLabel: "7 FEB 2027",
    tagline: "ALGOS • PIXELS • FINALE!",
    accent: "#ff8c88",
    events: [
      { id: "code-kombat", hypeTag: "ICPC-STYLE FINALE" },
      { id: "ui-ux-showdown", hypeTag: "DESIGN SPRINT" },
      { id: "closing-ceremony", hypeTag: "GRAND FINALE" },
    ],
  },
  {
    id: "tba",
    scrollU: 0.76 / MAX_TRACK_U,
    trackU: 0.76,
    kind: "main",
    shortLabel: "TBA",
    banner: "CHECKPOINT 4 // TBA VAULT!",
    dateLabel: "DATE TBA",
    tagline: "SECRET BONUS DROP • TIMES SOON!",
    accent: "#ff8c00",
    events: [
      { id: "techxpo", hypeTag: "LIVE EXPO" },
      { id: "ground-zero", hypeTag: "RESCUE BOTS" },
      { id: "experience-center", hypeTag: "HANDS-ON ZONE" },
      { id: "workshop-exe", hypeTag: "MASTERCLASS" },
      { id: "dev-dialogue", hypeTag: "TECH TALKS" },
      { id: "mechlab-io", hypeTag: "TARS LAB" },
      { id: "bits-of-past", hypeTag: "RETRO JAM" },
    ],
  },
  {
    id: "finish",
    scrollU: 1.0,
    trackU: 0.94,
    kind: "finish",
    shortLabel: "FINISH",
    banner: "FINISH LINE REACHED!",
    dateLabel: "END OF TRACK",
    tagline: "ALL CHECKPOINTS CLEARED!",
    accent: "#5ef58d",
    events: [],
  },
];

function getVisibleCheckpointIndex(pct: number): number | null {
  for (let i = 0; i < CHECKPOINTS.length; i++) {
    const cp = CHECKPOINTS[i];
    const windowSize = cp.kind === "finish" ? 0.032 : 0.022;
    if (Math.abs(pct - cp.scrollU) <= windowSize) return i;
  }
  return null;
}

export function PolePositionScheduleWorld() {
  const { state, toggleSavedEvent } = usePlayer();
  const { playSfx } = useRetroAudio();

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPctRef = useRef(0);
  const prevCpIdxRef = useRef<number | null>(null);
  const lastTriggeredCpRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const [visibleCpIdx, setVisibleCpIdx] = useState<number | null>(null);
  const [mobileModalClosed, setMobileModalClosed] = useState(false);
  const [atTrackEnd, setAtTrackEnd] = useState(false);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const mobileModalOpenRef = useRef(false);

  const eventMap = useMemo(() => {
    const m = new Map<string, EventItem>();
    for (const ev of FEST_CONFIG.events) m.set(ev.id, ev);
    return m;
  }, []);

  const sendToGame = useCallback((payload: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(payload, "*");
  }, []);

  const triggerBanner = useCallback((text: string) => {
    setBannerText(text);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setBannerText(null), 1500);
  }, []);

  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    let rafId: number | null = null;
    let prevAtEnd = false;

    const flushScroll = () => {
      rafId = null;
      if (mobileModalOpenRef.current) return;
      const maxScroll = Math.max(
        1,
        scroller.scrollHeight - scroller.clientHeight
      );
      const pct = Math.min(1, Math.max(0, scroller.scrollTop / maxScroll));
      scrollPctRef.current = pct;

      const isEnd = pct >= 0.968;
      if (isEnd !== prevAtEnd) {
        prevAtEnd = isEnd;
        setAtTrackEnd(isEnd);
      }

      // Drive the exact 3D car_race.html Three.js game once per animation frame
      sendToGame({ type: "RACE_PROGRESS", u: pct * MAX_TRACK_U });

      const cpIdx = getVisibleCheckpointIndex(pct);
      if (cpIdx !== prevCpIdxRef.current) {
        prevCpIdxRef.current = cpIdx;
        setVisibleCpIdx(cpIdx);
        setMobileModalClosed(false);

        // On phones / very short landscape viewports, stop momentum scroll right at event checkpoints
        if (
          cpIdx !== null &&
          CHECKPOINTS[cpIdx].kind !== "finish" &&
          (window.innerWidth < 768 || window.innerHeight < 540)
        ) {
          mobileModalOpenRef.current = true;
          scroller.style.overflowY = "hidden";
          scroller.scrollTop = CHECKPOINTS[cpIdx].scrollU * maxScroll;
          scrollPctRef.current = CHECKPOINTS[cpIdx].scrollU;
          sendToGame({ type: "RACE_PROGRESS", u: CHECKPOINTS[cpIdx].scrollU * MAX_TRACK_U });
        }
      }

      if (cpIdx !== null && cpIdx !== lastTriggeredCpRef.current) {
        lastTriggeredCpRef.current = cpIdx;
        playSfx(cpIdx === CHECKPOINTS.length - 1 ? "powerup" : "coin");
        triggerBanner(CHECKPOINTS[cpIdx].banner);
      } else if (cpIdx === null) {
        lastTriggeredCpRef.current = null;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushScroll);
      }
    };

    // Silent ArrowUp (move ahead) / ArrowDown (move back) driving controls
    let arrowDir = 0;
    let arrowRaf: number | null = null;
    let lastArrowTs = 0;

    const stepArrowScroll = (now: number) => {
      if (arrowDir === 0) {
        arrowRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.008, (now - lastArrowTs) / 1000));
      lastArrowTs = now;
      scroller.scrollBy(0, arrowDir * 1450 * dt);
      arrowRaf = window.requestAnimationFrame(stepArrowScroll);
    };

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
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (arrowDir !== 1) {
          arrowDir = 1;
          lastArrowTs = performance.now();
          if (arrowRaf === null) arrowRaf = window.requestAnimationFrame(stepArrowScroll);
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (arrowDir !== -1) {
          arrowDir = -1;
          lastArrowTs = performance.now();
          if (arrowRaf === null) arrowRaf = window.requestAnimationFrame(stepArrowScroll);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && arrowDir === 1) arrowDir = 0;
      else if (e.key === "ArrowDown" && arrowDir === -1) arrowDir = 0;
    };

    const onBlur = () => {
      arrowDir = 0;
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    flushScroll();
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (arrowRaf !== null) window.cancelAnimationFrame(arrowRaf);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, [playSfx, sendToGame, triggerBanner]);

  const closeMobileModal = useCallback(() => {
    playSfx("blip");
    mobileModalOpenRef.current = false;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.overflowY = "auto";
    }
    setMobileModalClosed(true);
  }, [playSfx]);

  const jumpToCheckpoint = useCallback(
    (idx: number) => {
      const scroller = scrollContainerRef.current;
      if (!scroller) return;
      const cp = CHECKPOINTS[idx];
      const maxScroll = Math.max(
        1,
        scroller.scrollHeight - scroller.clientHeight
      );
      const targetTop = cp.scrollU * maxScroll;

      // Explicitly sync and reopen the selected checkpoint (even if it is already current
      // and snapping/scrolling emits no scroll event).
      prevCpIdxRef.current = idx;
      lastTriggeredCpRef.current = idx;
      setVisibleCpIdx(idx);
      setMobileModalClosed(false);

      if (
        cp.kind !== "finish" &&
        (window.innerWidth < 768 || window.innerHeight < 540)
      ) {
        mobileModalOpenRef.current = true;
        scroller.style.overflowY = "hidden";
        scroller.scrollTop = targetTop;
        scrollPctRef.current = cp.scrollU;
        sendToGame({ type: "RACE_PROGRESS", u: cp.scrollU * MAX_TRACK_U });
      } else {
        mobileModalOpenRef.current = false;
        scroller.style.overflowY = "auto";
        scroller.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    },
    [sendToGame]
  );

  const activeCP = visibleCpIdx !== null ? CHECKPOINTS[visibleCpIdx] : null;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0895ea] select-none">
      {/* FIXED 3D car_race.html STAGE (NEVER RE-COMPOSITES ON SCROLL) */}
      <iframe
        ref={iframeRef}
        src="/car_race_schedule.html"
        title="D3 Fest Pole Position 3D Schedule"
        className="fixed inset-0 w-full h-full border-0 pointer-events-none block"
        onLoad={() => {
          sendToGame({ type: "RACE_PROGRESS", u: scrollPctRef.current * MAX_TRACK_U });
        }}
      />

      {/* TRANSPARENT SCROLL DRIVER LAYER */}
      <div
        ref={scrollContainerRef}
        className="fixed inset-0 overflow-y-auto overflow-x-hidden overscroll-y-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="h-[1200vh] w-full" />
      </div>

        {/* EVENT FLASH BANNER */}
        {bannerText && !activeCP && (
          <div className="pointer-events-none absolute top-[clamp(5.2rem,14dvh,7rem)] left-1/2 -translate-x-1/2 z-30 text-center max-w-[92vw]">
            <p
              className="font-pixel text-[clamp(11px,2.8vw,26px)] text-[#ffe135]"
              style={{
                textShadow: "3px 3px 0 #e03020, 5px 5px 0 rgba(0,0,0,0.85)",
              }}
            >
              {bannerText}
            </p>
          </div>
        )}

        {/* FINISH LINE (ALL SCREENS — NO MODAL, NEVER CLIPS) */}
        {activeCP && activeCP.kind === "finish" && (
          <div className="pointer-events-none absolute inset-x-0 top-[clamp(4.4rem,10dvh,5.6rem)] bottom-[clamp(5.2rem,14dvh,6.5rem)] z-30 px-4 flex items-center justify-center">
            <div
              className="sky-card-boom pointer-events-auto relative bg-[#2f3e46] border-4 border-[#f2f2f2] px-5 sm:px-8 py-4 sm:py-6 text-center flex flex-col items-center gap-3 sm:gap-4 max-w-[min(92vw,26rem)] w-full overflow-hidden"
              style={{ boxShadow: "0 8px 0 #d92b1e, 0 18px 36px rgba(0,0,0,0.6)" }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-2.5 sm:h-3"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #f2f2f2 0px, #f2f2f2 14px, #14161a 14px, #14161a 28px)",
                }}
              />
              <Flag className="w-7 h-7 sm:w-8 sm:h-8 text-[#ffe135] mt-2 shrink-0" />
              <p
                className="font-pixel text-[clamp(12px,3.6vw,18px)] text-[#ffe135]"
                style={{ textShadow: "2px 2px 0 #d92b1e" }}
              >
                FINISH LINE
              </p>
              <Link
                href="/about"
                onClick={() => playSfx("powerup")}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-[#5ef58d] hover:bg-[#86efac] text-[#14161a] font-pixel text-[clamp(9px,2.5vw,12px)] font-bold border-4 border-[#f2f2f2] whitespace-nowrap"
                style={{ boxShadow: "0 5px 0 #117e12" }}
              >
                <span>NEXT: ABOUT D³ FEST</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-2.5 sm:h-3"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #f2f2f2 0px, #f2f2f2 14px, #14161a 14px, #14161a 28px)",
                }}
              />
            </div>
          </div>
        )}

        {activeCP && activeCP.kind !== "finish" && (
          <div
            key={activeCP.id}
            className="hidden md:flex [@media(max-height:539px)]:hidden pointer-events-none absolute inset-x-0 top-[clamp(4.4rem,10dvh,5.6rem)] bottom-[clamp(4.8rem,12dvh,6rem)] z-25 px-5 flex-col items-center justify-start gap-[clamp(0.35rem,1.1dvh,0.75rem)] overflow-hidden"
          >
            {/* Big Floating Grand-Prix Gantry Banner */}
            <div
              className="sky-card-boom pointer-events-auto shrink-0 inline-flex flex-wrap items-center justify-center gap-[clamp(0.4rem,1.2vw,0.85rem)] bg-[#2f3e46] border-[3px] sm:border-4 border-[#f2f2f2] px-[clamp(0.7rem,2vw,1.35rem)] py-[clamp(0.35rem,1dvh,0.65rem)] max-w-full relative overflow-hidden"
              style={{
                boxShadow: "0 6px 0 #d92b1e, 0 12px 24px rgba(0,0,0,0.48)",
                ["--tilt" as string]: "rotate(-0.4deg)",
              }}
            >
              {/* Top & bottom yellow shoulder accents like the road */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#e8c820]" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-[#e8c820]" />

              <span
                className="inline-flex items-center gap-1.5 font-pixel text-[clamp(7px,min(2.3vw,1.6dvh),12px)] font-bold text-[#14161a] px-2.5 py-1 border-2 border-[#f2f2f2] whitespace-nowrap"
                style={{ backgroundColor: activeCP.accent }}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                {activeCP.shortLabel} • {activeCP.dateLabel}
              </span>
              <span
                className="font-pixel text-[clamp(6.5px,min(2.1vw,1.5dvh),12px)] text-[#ffe135] tracking-wide text-center"
                style={{ textShadow: "2px 2px 0 #d92b1e" }}
              >
                {activeCP.tagline}
              </span>
              <Link
                href="/events"
                onClick={() => playSfx("blip")}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f04e14] hover:bg-[#ff6629] text-white font-pixel text-[clamp(6.5px,min(1.9vw,1.3dvh),9.5px)] font-bold border-2 border-[#f2f2f2] shrink-0"
                style={{ boxShadow: "0 3px 0 #124ce8" }}
              >
                <span>ARENA</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Red/White Curb Connecting Rail */}
            <div
              className="shrink-0 w-full max-w-6xl h-1.5 sm:h-2 border border-[#14161a]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #d92b1e 0px, #d92b1e 18px, #f2f2f2 18px, #f2f2f2 36px)",
              }}
            />

            {/* Bigger Connected Trackside Pit-Board Cards */}
            <div
              className={`pointer-events-auto w-full max-w-7xl grid gap-[clamp(0.45rem,1.4dvh,1rem)] pt-1 ${
                activeCP.events.length === 1
                  ? "grid-cols-1 max-w-lg"
                  : activeCP.events.length <= 3
                    ? "grid-cols-1 sm:grid-cols-3 max-w-5xl"
                    : activeCP.events.length === 4
                      ? "grid-cols-2 lg:grid-cols-4 max-w-6xl"
                      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-7xl"
              }`}
            >
              {activeCP.events.map((meta, idx) => {
                const ev = eventMap.get(meta.id);
                if (!ev) return null;
                const isSaved = state.savedEventIds.includes(ev.id);
                const isNonComp =
                  ev.category === "Workshops & Tech Talk" ||
                  ev.category === "Ceremonies" ||
                  ev.id === "experience-center";
                const tilt = idx % 2 === 0 ? "rotate(-0.8deg)" : "rotate(0.8deg)";
                const shadowCol = isSaved
                  ? "#117e12"
                  : idx % 3 === 0
                    ? "#d92b1e"
                    : idx % 3 === 1
                      ? "#124ce8"
                      : "#f04e14";
                const isFinish = activeCP.kind === "finish";

                return (
                  <div
                    key={ev.id}
                    className="sky-card-boom relative flex flex-col justify-between border-[3px] sm:border-4 border-[#f2f2f2] p-[clamp(0.55rem,1.7dvh,1.2rem)] min-w-0 transition-transform duration-150 hover:scale-[1.03] hover:rotate-0 overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(180deg, #3a4c56 0%, #2f3e46 42%, #243038 100%)",
                      animationDelay: `${idx * 45}ms`,
                      boxShadow: `0 6px 0 ${shadowCol}, 0 12px 24px rgba(0,0,0,0.45)`,
                      ["--tilt" as string]: tilt,
                    }}
                  >
                    {/* Top Curb Stripe (Checkered on Finish!) */}
                    <div
                      className="h-2 sm:h-2.5 -mx-5 -mt-5 mb-[clamp(0.35rem,1dvh,0.7rem)]"
                      style={{
                        backgroundImage: isFinish
                          ? "repeating-linear-gradient(90deg, #f2f2f2 0px, #f2f2f2 12px, #14161a 12px, #14161a 24px)"
                          : "repeating-linear-gradient(90deg, #d92b1e 0px, #d92b1e 16px, #f2f2f2 16px, #f2f2f2 32px)",
                      }}
                    />

                    {/* Subtle Asphalt Dashed Centerline Watermark */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-3 left-1/2 -translate-x-1/2 w-1 opacity-15"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(180deg, #f5f5f5 0px, #f5f5f5 10px, transparent 10px, transparent 20px)",
                      }}
                    />

                    {/* Yellow Road Shoulder Side Pinstripes */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1 w-0.5 bg-[#e8c820]/80"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-1 w-0.5 bg-[#e8c820]/80"
                    />

                    <div className="relative z-10 px-1">
                      <div className="flex items-start justify-between gap-1.5 mb-[clamp(0.2rem,0.7dvh,0.5rem)]">
                        <span
                          className="px-2 py-0.5 font-pixel text-[clamp(5.5px,min(1.6vw,1.2dvh),8.5px)] text-[#14161a] font-bold border border-[#f2f2f2] truncate"
                          style={{ backgroundColor: activeCP.accent }}
                        >
                          {meta.hypeTag || ev.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSavedEvent(ev.id)}
                          aria-label="Bookmark event"
                          className={`p-1 border-2 cursor-pointer shrink-0 bg-[#14161a]/60 ${
                            isSaved
                              ? "border-[#5ef58d] text-[#5ef58d]"
                              : "border-[#f2f2f2]/70 text-[#f2f2f2] hover:text-[#ffe135] hover:border-[#ffe135]"
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h2
                        className="font-pixel text-[clamp(8.5px,min(2.6vw,1.9dvh),15px)] text-[#ffe135] leading-snug mb-[clamp(0.15rem,0.5dvh,0.4rem)] truncate"
                        style={{ textShadow: "2px 2px 0 #d92b1e" }}
                      >
                        {ev.title}
                      </h2>

                      {meta.durationBadge && (
                        <span className="inline-block mb-1.5 px-2 py-0.5 bg-[#f04e14] border border-[#f2f2f2] font-pixel text-[clamp(5.5px,min(1.5vw,1.1dvh),8px)] text-white">
                          {meta.durationBadge}
                        </span>
                      )}

                      <p className="hidden sm:block font-vt323 text-[clamp(1rem,min(2.2vw,2.3dvh),1.35rem)] text-[#f4f8fb] leading-tight mb-2 line-clamp-1">
                        {ev.subtitle}
                      </p>
                    </div>

                    <div className="relative z-10 px-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-vt323 text-[clamp(0.95rem,min(3.6vw,2.3dvh),1.4rem)] text-white border-t-2 border-[#e8c820]/70 pt-1.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#38e8ff] shrink-0" />
                        {ev.venue}
                      </span>
                      <span className="text-[#f2f2f2]/50">|</span>
                      {!isNonComp && (
                        <>
                          <span className="inline-flex items-center gap-1 text-[#ffe135]">
                            <Trophy className="w-3.5 h-3.5 shrink-0" />
                            {ev.prize || "TBA"}
                          </span>
                          <span className="text-[#f2f2f2]/50">|</span>
                        </>
                      )}
                      <span className="inline-flex items-center gap-1 text-[#ffe135]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        {ev.time || "TBA"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MOBILE (< md or very short landscape): CHECKPOINT MODAL WITH CLOSE BUTTON (NEVER FOR FINISH) */}
        {activeCP && activeCP.kind !== "finish" && !mobileModalClosed && (
          <div
            className="flex md:hidden [@media(max-height:539px)]:flex fixed inset-0 z-40 items-center justify-center pt-16 pb-20 px-3 bg-black/80"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCP.shortLabel} Schedule`}
          >
            <div
              className="relative w-full max-w-md max-h-full min-h-0 flex flex-col bg-[#2f3e46] border-4 border-[#f2f2f2] overflow-hidden"
              style={{
                boxShadow: "0 7px 0 #d92b1e, 0 16px 32px rgba(0,0,0,0.65)",
              }}
            >
              {/* Top Curb Stripe */}
              <div
                className="h-2.5 shrink-0"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #d92b1e 0px, #d92b1e 16px, #f2f2f2 16px, #f2f2f2 32px)",
                }}
              />

              {/* Modal Header */}
              <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 border-b-2 border-[#e8c820]/80 bg-[#243038]">
                <div className="min-w-0">
                  <span
                    className="inline-flex items-center gap-1 font-pixel text-[8px] font-bold text-[#14161a] px-2 py-0.5 border border-[#f2f2f2]"
                    style={{ backgroundColor: activeCP.accent }}
                  >
                    <Zap className="w-3 h-3 shrink-0" />
                    {activeCP.shortLabel} • {activeCP.dateLabel}
                  </span>
                  <p
                    className="font-pixel text-[9px] text-[#ffe135] mt-1 truncate"
                    style={{ textShadow: "2px 2px 0 #d92b1e" }}
                  >
                    {activeCP.tagline}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMobileModal}
                  aria-label="Close checkpoint modal"
                  className="p-1.5 bg-[#d92b1e] hover:bg-[#ef4444] text-white border-2 border-[#f2f2f2] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Events List */}
              <div className="p-3 space-y-2.5 overflow-y-auto min-h-0 flex-1">
                {activeCP.events.map((meta) => {
                  const ev = eventMap.get(meta.id);
                  if (!ev) return null;
                  const isSaved = state.savedEventIds.includes(ev.id);
                  const isNonComp =
                    ev.category === "Workshops & Tech Talk" ||
                    ev.category === "Ceremonies" ||
                    ev.id === "experience-center";

                  return (
                    <div
                      key={ev.id}
                      className="bg-[#1e2930] border-2 border-[#f2f2f2] p-2.5"
                      style={{
                        boxShadow: isSaved
                          ? "0 3px 0 #117e12"
                          : "0 3px 0 #124ce8",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span
                          className="px-1.5 py-0.5 font-pixel text-[7px] text-[#14161a] font-bold"
                          style={{ backgroundColor: activeCP.accent }}
                        >
                          {meta.hypeTag || ev.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSavedEvent(ev.id)}
                          aria-label="Bookmark event"
                          className={`p-1 border cursor-pointer shrink-0 ${
                            isSaved
                              ? "border-[#5ef58d] text-[#5ef58d]"
                              : "border-[#f2f2f2]/60 text-[#f2f2f2]"
                          }`}
                        >
                          <Bookmark className="w-3 h-3" />
                        </button>
                      </div>

                      <h3
                        className="font-pixel text-[10px] text-[#ffe135] leading-snug mb-1"
                        style={{ textShadow: "1.5px 1.5px 0 #d92b1e" }}
                      >
                        {ev.title}
                      </h3>

                      {meta.durationBadge && (
                        <span className="inline-block mb-1 px-1.5 py-0.5 bg-[#f04e14] border border-[#f2f2f2] font-pixel text-[6.5px] text-white">
                          {meta.durationBadge}
                        </span>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-vt323 text-base text-white border-t border-[#e8c820]/50 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#38e8ff]" />
                          {ev.venue}
                        </span>
                        <span className="text-white/40">|</span>
                        {!isNonComp && (
                          <>
                            <span className="inline-flex items-center gap-1 text-[#ffe135]">
                              <Trophy className="w-3 h-3" />
                              {ev.prize || "TBA"}
                            </span>
                            <span className="text-white/40">|</span>
                          </>
                        )}
                        <span className="inline-flex items-center gap-1 text-[#ffe135]">
                          <Clock className="w-3 h-3" />
                          {ev.time || "TBA"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="shrink-0 px-3.5 py-2.5 bg-[#243038] border-t-2 border-[#e8c820]/80 flex items-center justify-between gap-2">
                <Link
                  href="/events"
                  onClick={() => playSfx("blip")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#f04e14] text-white font-pixel text-[7.5px] sm:text-[8px] font-bold border-2 border-[#f2f2f2] whitespace-nowrap"
                >
                  <span>EVENTS</span>
                  <ArrowRight className="w-3 h-3 shrink-0" />
                </Link>
                <button
                  type="button"
                  onClick={closeMobileModal}
                  className="px-2.5 py-1.5 bg-[#ffe135] text-[#14161a] font-pixel text-[7.5px] sm:text-[8px] font-bold border-2 border-[#f2f2f2] cursor-pointer whitespace-nowrap"
                >
                  KEEP DRIVING
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM QUICK-JUMP CHECKPOINT BAR */}
        <div className="absolute bottom-2.5 sm:bottom-3.5 inset-x-0 z-30 px-2 sm:px-4 flex flex-col items-center gap-1.5 pointer-events-none">
          {atTrackEnd && mobileModalClosed && (
            <div
              className="pointer-events-auto flex md:hidden [@media(max-height:539px)]:flex flex-wrap items-center justify-center gap-2 bg-[#2f3e46] border-2 border-[#f2f2f2] px-3 py-2 mb-0.5 max-w-[95vw] relative overflow-hidden"
              style={{ boxShadow: "0 4px 0 #d92b1e" }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #f2f2f2 0px, #f2f2f2 8px, #14161a 8px, #14161a 16px)",
                }}
              />
              <span className="inline-flex items-center gap-1 font-pixel text-[8px] text-[#ffe135] pt-0.5 whitespace-nowrap">
                <Flag className="w-3 h-3 shrink-0" />
                END OF TRACK
              </span>
              <Link
                href="/about"
                onClick={() => playSfx("powerup")}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#5ef58d] hover:bg-[#86efac] text-[#14161a] font-pixel text-[8px] font-bold border-2 border-[#f2f2f2] whitespace-nowrap mt-0.5"
              >
                <span>NEXT: ABOUT D³</span>
                <ArrowRight className="w-3 h-3 shrink-0" />
              </Link>
            </div>
          )}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 sm:gap-2 bg-[#0e1826]/88 border-2 border-white rounded-md px-2 py-1.5 shadow-[0_4px_0_rgba(0,0,0,0.65)]">
            {CHECKPOINTS.map((cp, idx) => {
              const active = visibleCpIdx === idx;
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => {
                    playSfx("blip");
                    jumpToCheckpoint(idx);
                  }}
                  className={`px-2 sm:px-3 py-1 font-pixel text-[7px] sm:text-[9px] border-2 rounded-sm cursor-pointer transition-transform active:translate-y-0.5 ${
                    active
                      ? "bg-[#ffe135] text-[#111827] border-white scale-105"
                      : "bg-[#111827] text-[#f4f8fb] border-white/35 hover:border-[#38e8ff]"
                  }`}
                >
                  {cp.shortLabel}
                </button>
              );
            })}
          </div>
          <span className="font-pixel text-[7px] sm:text-[8px] text-white drop-shadow-[1px_1px_0_#000] bg-black/45 px-2.5 py-0.5 rounded-full">
            {atTrackEnd
              ? "🏁 FINISH LINE REACHED • END OF TRACK"
              : `↕ ${activeCP ? "SCROLL TO KEEP DRIVING" : "DRIVING TO NEXT CHECKPOINT..."}`}
          </span>
        </div>
      </div>
  );
}
