"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FEST_CONFIG, type EventItem } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import type { GhostId } from "@/lib/arcade-data";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Search,
  X,
  Calendar,
  Clock,
  MapPin,
  Lock,
  Sparkles,
  CheckCircle2,
  BookOpen,
} from "lucide-react";

// 15 cols x 11 rows Pac-Man maze
// '#' = Blue Wall, '.' = Dot, 'P' = Power Pellet, 'E' = Exit Tunnel to About
const MAZE_GRID = [
  "###############",
  "#P..#.....#..P#",
  "#.#.#.###.#.#.#",
  "#.............#",
  "###.#.###.#.###",
  "#.....#.#.....#",
  "###.#.###.#.###",
  "#.............#",
  "#.#.#.###.#.#.#",
  "#P..#.....#..P#",
  "#######E#######",
];

const ROWS = MAZE_GRID.length;
const COLS = MAZE_GRID[0].length;

interface GhostCategory {
  id: GhostId;
  name: string;
  shortLabel: string;
  color: string;
  categoryTitle: string;
  subtitle: string;
  pos: { r: number; c: number };
  eventIds: string[];
}

const GHOST_CATEGORIES: GhostCategory[] = [
  {
    id: "blinky",
    name: "BLINKY",
    shortLabel: "CODING & CYBER",
    color: "#ef4444",
    categoryTitle: "CODING, HACKATHONS & CYBER",
    subtitle: "TechSoc Flagships & Design",
    pos: { r: 1, c: 13 },
    eventIds: [
      "craft-n-code",
      "code-kombat",
      "techxpo",
      "ctf-arena",
      "ui-ux-showdown",
    ],
  },
  {
    id: "pinky",
    name: "PINKY",
    shortLabel: "ROBOTICS (ARS)",
    color: "#f472b6",
    categoryTitle: "ROBOTICS & HARDWARE (ARS)",
    subtitle: "Bots, Drones & Makers",
    pos: { r: 9, c: 1 },
    eventIds: [
      "bot-bowl",
      "flytron",
      "robo-rash",
      "ground-zero",
      "buildathon",
      "experience-center",
    ],
  },
  {
    id: "inky",
    name: "INKY",
    shortLabel: "WORKSHOPS",
    color: "#06b6d4",
    categoryTitle: "WORKSHOPS & TECH TALKS",
    subtitle: "Masterclasses & Dialogues",
    pos: { r: 9, c: 13 },
    eventIds: ["workshop-exe", "dev-dialogue", "mechlab-io"],
  },
  {
    id: "clyde",
    name: "CLYDE",
    shortLabel: "CEREMONIES",
    color: "#f97316",
    categoryTitle: "FESTIVAL CEREMONIES",
    subtitle: "Inauguration, Retro & Gala",
    pos: { r: 5, c: 11 },
    eventIds: ["welcoming-ceremony", "bits-of-past", "closing-ceremony"],
  },
];

const MAZE_COINS: { id: string; r: number; c: number }[] = [
  { id: "events-coin-1", r: 1, c: 7 },
  { id: "events-coin-2", r: 3, c: 3 },
  { id: "events-coin-3", r: 3, c: 11 },
  { id: "events-coin-4", r: 5, c: 2 },
  { id: "events-coin-5", r: 7, c: 5 },
  { id: "events-coin-6", r: 7, c: 9 },
  { id: "events-coin-7", r: 9, c: 7 },
];

function PixelGhost({ color, active }: { color: string; active: boolean }) {
  return (
    <svg
      viewBox="0 0 14 14"
      width={28}
      height={28}
      shapeRendering="crispEdges"
      className={active ? "scale-110 drop-shadow-[0_0_8px_#fff]" : ""}
    >
      <path
        d="M4 1h6v1h2v2h1v9h-2v-1h-2v1h-2v-1h-2v1H3v-1H1V4h1V2h2V1z"
        fill={color}
      />
      <rect x="3" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="8" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="4" y="5" width="2" height="2" fill="#1d4ed8" />
      <rect x="9" y="5" width="2" height="2" fill="#1d4ed8" />
    </svg>
  );
}

export function PacManMaze() {
  const router = useRouter();
  const { state, collectCoin, hasCollectedCoin, discoverGhost } = usePlayer();
  const { playSfx } = useRetroAudio();

  const [pacPos, setPacPos] = useState<{ r: number; c: number }>({ r: 1, c: 1 });
  const [pacDir, setPacDir] = useState<"right" | "left" | "up" | "down">("right");
  const [eatenDots, setEatenDots] = useState<string[]>([]);
  const [ghostModalId, setGhostModalId] = useState<GhostId | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [craftEvent, setCraftEvent] = useState<EventItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"ALL" | GhostId>("ALL");

  const openGhostWindow = useCallback(
    (ghostId: GhostId) => {
      discoverGhost(ghostId);
      setGhostModalId(ghostId);
      playSfx("powerup");
    },
    [discoverGhost, playSfx]
  );

  const movePacman = useCallback(
    (dr: number, dc: number, dir: "right" | "left" | "up" | "down") => {
      setPacDir(dir);
      setPacPos((prev) => {
        const nr = prev.r + dr;
        const nc = prev.c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return prev;
        const cell = MAZE_GRID[nr][nc];
        if (cell === "#") return prev;

        // Entering the in-game tunnel exits to World 03 (About)
        if (cell === "E") {
          playSfx("powerup");
          router.push("/about");
          return { r: nr, c: nc };
        }

        const cellKey = `${nr}-${nc}`;
        setEatenDots((dots) => (dots.includes(cellKey) ? dots : [...dots, cellKey]));

        const coin = MAZE_COINS.find((m) => m.r === nr && m.c === nc);
        if (coin && !hasCollectedCoin(coin.id)) {
          collectCoin(coin.id, 5);
        }

        const hitGhost = GHOST_CATEGORIES.find(
          (g) => g.pos.r === nr && g.pos.c === nc
        );
        if (hitGhost) {
          openGhostWindow(hitGhost.id);
        } else {
          playSfx("blip");
        }

        return { r: nr, c: nc };
      });
    },
    [collectCoin, hasCollectedCoin, openGhostWindow, playSfx, router]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (ghostModalId || selectedEvent || craftEvent) return;

      if (e.key === "ArrowUp") {
        e.preventDefault();
        movePacman(-1, 0, "up");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        movePacman(1, 0, "down");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        movePacman(0, -1, "left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        movePacman(0, 1, "right");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [movePacman, ghostModalId, selectedEvent, craftEvent]);

  const modalGhost = useMemo(
    () => GHOST_CATEGORIES.find((g) => g.id === ghostModalId) ?? null,
    [ghostModalId]
  );

  // Lock background page scroll whenever any event modal is open
  useEffect(() => {
    const anyModalOpen = Boolean(ghostModalId || selectedEvent || craftEvent);
    if (anyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [ghostModalId, selectedEvent, craftEvent]);

  const directoryEvents = useMemo(() => {
    return FEST_CONFIG.events.filter((ev) => {
      const matchesGroup =
        filterMode === "ALL" ||
        GHOST_CATEGORIES.find((g) => g.id === filterMode)?.eventIds.includes(ev.id);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.subtitle.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [filterMode, searchQuery]);

  const handleCtaClick = (event: EventItem) => {
    if (event.stateRounds && event.stateRounds.length > 0) {
      playSfx("powerup");
      setCraftEvent(event);
    } else if (event.unstopLink) {
      playSfx("coin");
      window.open(event.unstopLink, "_blank", "noopener,noreferrer");
    } else {
      playSfx("blip");
    }
  };

  const pacRotation =
    pacDir === "right"
      ? "rotate(0deg)"
      : pacDir === "down"
      ? "rotate(90deg)"
      : pacDir === "left"
      ? "rotate(180deg)"
      : "rotate(270deg)";

  return (
    <div className="min-h-screen bg-[#04071a] text-white pt-20 pb-20 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black border-2 border-[#2563eb] text-[#ffe600] font-pixel text-[10px] tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>WORLD 02 // PAC-MAZE EVENT ARENA</span>
          </div>
          <h1 className="font-pac text-3xl sm:text-5xl text-[#ffe600] tracking-wider mb-2">
            EVENTS MAZE
          </h1>
          <p className="font-vt323 text-xl text-blue-200">
            Move Pac-Man (or click any Ghost) to open its event window. Move into the bottom <span className="text-[#39ff14]">EXIT TUNNEL</span> to warp to About!
          </p>
        </div>

        {/* Full-Width Pac-Man Maze */}
        <div className="bg-[#020410] border-4 border-[#2563eb] p-3 sm:p-6 shadow-[0_0_35px_rgba(37,99,235,0.35)] mb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="font-pixel text-[10px] text-[#ffe600]">
              GHOSTS DISCOVERED: {state.discoveredGhosts.length} / 4
            </span>
            <span className="font-vt323 text-lg text-blue-300">
              Arrow Keys or D-Pad to move • Reach or click a Ghost to view its events
            </span>
          </div>

          <div
            className="grid mx-auto bg-[#020410] border-2 border-[#1d4ed8] p-1.5 relative"
            style={{
              gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
              maxWidth: "820px",
            }}
          >
            {MAZE_GRID.map((rowStr, r) =>
              rowStr.split("").map((cell, c) => {
                const isWall = cell === "#";
                const isExit = cell === "E";
                const isPac = pacPos.r === r && pacPos.c === c;
                const ghost = GHOST_CATEGORIES.find(
                  (g) => g.pos.r === r && g.pos.c === c
                );
                const coin = MAZE_COINS.find((m) => m.r === r && m.c === c);
                const coinAvailable = coin && !hasCollectedCoin(coin.id);
                const isEaten = eatenDots.includes(`${r}-${c}`);

                return (
                  <div
                    key={`${r}-${c}`}
                    className={`aspect-square flex items-center justify-center relative ${
                      isWall
                        ? "bg-[#1d4ed8] border border-[#3b82f6]/40"
                        : isExit
                        ? "bg-[#052e16] border-2 border-[#39ff14]"
                        : "bg-[#04071a]"
                    }`}
                  >
                    {isExit && (
                      <span className="font-pixel text-[6px] sm:text-[7px] text-[#39ff14] text-center leading-tight">
                        EXIT
                      </span>
                    )}

                    {!isWall && !isExit && !isPac && !ghost && coinAvailable && (
                      <button
                        type="button"
                        onClick={() => collectCoin(coin.id, 5)}
                        title="Collect +5 Coins"
                        className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#ffe600] border border-amber-700 cursor-pointer animate-pulse"
                        aria-label="Collect maze coin"
                      />
                    )}

                    {!isWall &&
                      !isExit &&
                      !isPac &&
                      !ghost &&
                      !coinAvailable &&
                      !isEaten &&
                      (cell === "." || cell === "P") && (
                        <span
                          className={
                            cell === "P"
                              ? "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#fde047]"
                              : "w-1.5 h-1.5 rounded-full bg-amber-200/70"
                          }
                        />
                      )}

                    {ghost && (
                      <button
                        type="button"
                        onClick={() => openGhostWindow(ghost.id)}
                        title={`${ghost.name}: ${ghost.categoryTitle}`}
                        className="relative flex flex-col items-center justify-center cursor-pointer focus:outline-none hover:scale-110 transition-transform z-20"
                        aria-label={`Open ${ghost.categoryTitle}`}
                      >
                        <span
                          className="absolute -top-5 sm:-top-6 whitespace-nowrap px-1.5 py-0.5 bg-black/95 border font-pixel text-[6px] sm:text-[7px] pointer-events-none shadow-md"
                          style={{ borderColor: ghost.color, color: ghost.color }}
                        >
                          {ghost.shortLabel}
                        </span>
                        <PixelGhost
                          color={ghost.color}
                          active={ghostModalId === ghost.id}
                        />
                      </button>
                    )}

                    {isPac && (
                      <div
                        className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-100 z-30"
                        style={{ transform: pacRotation }}
                        aria-label="Pac-Man"
                      >
                        <svg viewBox="0 0 16 16" className="w-full h-full">
                          <path
                            d="M8 8 L15 3 A8 8 0 1 0 15 13 Z"
                            fill="#ffe600"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Controls & Ghost Quick Select */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 max-w-[820px] mx-auto">
            <div className="grid grid-cols-3 gap-1 w-32">
              <div />
              <button
                type="button"
                onClick={() => movePacman(-1, 0, "up")}
                className="p-2 bg-[#1d4ed8] border border-blue-300 text-white flex justify-center cursor-pointer active:scale-95"
                aria-label="Move Up"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => movePacman(0, -1, "left")}
                className="p-2 bg-[#1d4ed8] border border-blue-300 text-white flex justify-center cursor-pointer active:scale-95"
                aria-label="Move Left"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => movePacman(1, 0, "down")}
                className="p-2 bg-[#1d4ed8] border border-blue-300 text-white flex justify-center cursor-pointer active:scale-95"
                aria-label="Move Down"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => movePacman(0, 1, "right")}
                className="p-2 bg-[#1d4ed8] border border-blue-300 text-white flex justify-center cursor-pointer active:scale-95"
                aria-label="Move Right"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {GHOST_CATEGORIES.map((g) => {
                const found = state.discoveredGhosts.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => openGhostWindow(g.id)}
                    className="px-3 py-1.5 border-2 bg-black/75 hover:bg-white/10 font-pixel text-[8px] flex items-center gap-1.5 cursor-pointer"
                    style={{ borderColor: g.color, color: g.color }}
                  >
                    <span>{g.shortLabel}</span>
                    {found && <CheckCircle2 className="w-3 h-3 text-[#39ff14]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Conventional Event Directory (No Gameplay Required) */}
        <section id="events-directory" className="border-t-2 border-[#2563eb]/50 pt-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-pixel text-xl sm:text-2xl text-white">
                ALL 17 FEST <span className="text-[#ffe600]">EVENTS</span>
              </h2>
              <p className="font-vt323 text-lg text-blue-200">
                Browse, filter, and register directly • Total Fest Prize Pool: 1.9L+
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#ffe600] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                className="w-full bg-black border-2 border-[#2563eb] focus:border-[#ffe600] pl-9 pr-3 py-1.5 text-white font-vt323 text-lg outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <button
              type="button"
              onClick={() => {
                playSfx("blip");
                setFilterMode("ALL");
              }}
              className={`px-3 py-1.5 font-pixel text-[9px] border-2 cursor-pointer ${
                filterMode === "ALL"
                  ? "bg-[#ffe600] text-black border-white font-bold"
                  : "bg-black/70 text-zinc-300 border-white/20 hover:border-white"
              }`}
            >
              ALL EVENTS (17)
            </button>
            {GHOST_CATEGORIES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  discoverGhost(g.id);
                  setFilterMode(g.id);
                  playSfx("blip");
                }}
                className={`px-3 py-1.5 font-pixel text-[9px] border-2 cursor-pointer ${
                  filterMode === g.id
                    ? "text-black border-white font-bold"
                    : "bg-black/70 text-zinc-300 border-white/20 hover:border-white"
                }`}
                style={filterMode === g.id ? { backgroundColor: g.color } : undefined}
              >
                {g.categoryTitle}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {directoryEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-[#070b24] border-2 border-[#2563eb]/60 hover:border-[#ffe600] p-4 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-black border border-[#00f0ff]/40 text-[#00f0ff] font-pixel text-[8px]">
                      {ev.category}
                    </span>
                    <span className="font-pixel text-[8px] text-[#ffe600]">
                      {ev.level}
                    </span>
                  </div>
                  <h3 className="font-pixel text-sm text-white mb-0.5">{ev.title}</h3>
                  <p className="font-vt323 text-base text-[#ff7bf5] mb-2">{ev.subtitle}</p>
                  <p className="font-vt323 text-base text-zinc-300 leading-snug mb-3 line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                <div>
                  <div className="grid grid-cols-2 gap-1.5 bg-black/70 p-2 border border-white/10 font-vt323 text-sm text-zinc-300 mb-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#00f0ff]" />
                      <span>{ev.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#ffe600]" />
                      <span>{ev.time}</span>
                    </div>
                    <div className="flex items-center gap-1 col-span-2 truncate">
                      <MapPin className="w-3 h-3 text-[#39ff14] shrink-0" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                    <div className="col-span-2 text-[#ffe600]">
                      Team Size: {ev.teamFormat || "Open"}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {ev.stateRounds?.length ? (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(ev)}
                        className="flex-1 py-2 bg-[#00f0ff] hover:bg-[#00f0ff]/90 text-black font-pixel text-[8px] font-bold border border-white cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>REGISTER NOW</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : ev.unstopLink ? (
                      <button
                        type="button"
                        onClick={() => handleCtaClick(ev)}
                        className="flex-1 py-2 bg-[#ff7bf5] hover:bg-[#ff7bf5]/90 text-black font-pixel text-[8px] font-bold border border-white cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>REGISTER NOW</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="flex-1 py-2 bg-zinc-900 border border-zinc-700 text-zinc-500 font-pixel text-[8px] flex items-center justify-center gap-1 cursor-not-allowed"
                      >
                        <Lock className="w-3 h-3" />
                        <span>COMING SOON</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        playSfx("blip");
                        setSelectedEvent(ev);
                      }}
                      className="px-3 py-2 bg-black border border-white/25 hover:border-white text-white font-pixel text-[8px] cursor-pointer"
                    >
                      INTEL
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Ghost Category Events Window */}
      {modalGhost && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setGhostModalId(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#050922] border-4 p-5 max-h-[88vh] overflow-y-auto shadow-2xl"
            style={{ borderColor: modalGhost.color }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
              <div className="flex items-center gap-3">
                <PixelGhost color={modalGhost.color} active />
                <div>
                  <h2
                    className="font-pixel text-xs sm:text-sm"
                    style={{ color: modalGhost.color }}
                  >
                    {modalGhost.name} // {modalGhost.categoryTitle}
                  </h2>
                  <p className="font-vt323 text-lg text-zinc-300">
                    {modalGhost.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGhostModalId(null)}
                className="p-1.5 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {FEST_CONFIG.events
                .filter((ev) => modalGhost.eventIds.includes(ev.id))
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 bg-black/75 border border-white/20 hover:border-[#ffe600]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-pixel text-xs text-white">{ev.title}</h3>
                      <span className="font-pixel text-[8px] text-[#ffe600]">
                        {ev.teamFormat || "Open"}
                      </span>
                    </div>
                    <p className="font-vt323 text-base text-zinc-300 mb-2">
                      {ev.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ev.stateRounds?.length ? (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(ev)}
                          className="px-3 py-1.5 bg-[#00f0ff] text-black font-pixel text-[8px] font-bold border border-white cursor-pointer"
                        >
                          REGISTER NOW (QUALIFIERS)
                        </button>
                      ) : ev.unstopLink ? (
                        <button
                          type="button"
                          onClick={() => handleCtaClick(ev)}
                          className="px-3 py-1.5 bg-[#ff7bf5] text-black font-pixel text-[8px] font-bold border border-white cursor-pointer"
                        >
                          REGISTER NOW
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 bg-zinc-900 text-zinc-400 font-pixel text-[8px] border border-zinc-700">
                          COMING SOON
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="px-3 py-1.5 bg-black border border-white/30 text-white font-pixel text-[8px] cursor-pointer"
                      >
                        DETAILS
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Craft N Code State Qualifier Modal */}
      {craftEvent && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#070314] border-2 border-[#00f0ff] p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
              <span className="font-pixel text-xs text-[#00f0ff]">
                CRAFT N CODE &apos;26 // REGIONAL QUALIFIERS
              </span>
              <button
                type="button"
                onClick={() => setCraftEvent(null)}
                className="p-1 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {craftEvent.stateRounds?.map((r, i) => (
                <a
                  key={i}
                  href={r.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playSfx("coin")}
                  className="p-3 bg-black border border-white/20 hover:border-[#ff7bf5] flex items-center justify-between gap-2"
                >
                  <span className="font-pixel text-[10px] text-white">{r.state}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#ff7bf5] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Event Intel Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#05020c] border-2 border-[#ffe600] p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5 mb-3">
              <span className="font-pixel text-[10px] text-[#ffe600]">
                {selectedEvent.level} // {selectedEvent.category}
              </span>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-pixel text-lg text-white mb-1">{selectedEvent.title}</h3>
            <p className="font-vt323 text-lg text-[#ff7bf5] mb-3">{selectedEvent.subtitle}</p>
            <p className="font-vt323 text-lg text-zinc-300 mb-4">{selectedEvent.description}</p>
            <div className="bg-black/70 border border-white/15 p-3 mb-4">
              <p className="font-pixel text-[9px] text-[#00f0ff] mb-2">WHAT AWAITS:</p>
              <ul className="space-y-1 font-vt323 text-base text-zinc-200">
                {selectedEvent.whatAwaits.map((w, idx) => (
                  <li key={idx}>• {w}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedEvent.rulebookLink && (
                <a
                  href={selectedEvent.rulebookLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 bg-black border border-[#00f0ff] text-[#00f0ff] font-pixel text-[9px] flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>RULEBOOK</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => handleCtaClick(selectedEvent)}
                className="flex-1 py-2 bg-[#ffe600] text-black font-pixel text-[9px] font-bold border border-white cursor-pointer"
              >
                {selectedEvent.stateRounds?.length
                  ? "SELECT QUALIFIER"
                  : selectedEvent.unstopLink
                  ? "REGISTER ON UNSTOP"
                  : "REGISTRATION COMING SOON"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
