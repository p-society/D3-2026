"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { FEST_CONFIG, type EventItem } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import type { GhostId } from "@/lib/arcade-data";
import {
  Search,
  X,
  Calendar,
  Clock,
  MapPin,
  Lock,
  BookOpen,
  Bookmark,
  ExternalLink,
  Zap,
  RotateCcw,
  Pause,
  Play,
  Trophy,
} from "lucide-react";

// ============================================================================
// EXACT 21x21 PAC-MAN "D3 FEST" MAZE FROM pac_man_game.html
// ============================================================================
const RAW_MAP = [
  "#####################",
  "#...................#",
  "#.##..DDDD...333.##.#",
  "#.##..D   D....3.##.#",
  "#.....D   D....3....#",
  "#.##..D   D..333.##.#",
  "#.##..D   D....3.##.#",
  "#.....D   D....3....#",
  "#.#...DDDD...333..#.#",
  "#.#...............#.#",
  "#...##..##=##..##...#",
  "X.......#GGG#.......X",
  "#.##.##.#####.##.##.#",
  "#.........P.........#",
  "#..FFF.EEE.SSS.TTT..#",
  "#..F...E...S....T...#",
  "#..FFF.EEE.SSS..T...#",
  "#..F...E.....S..T...#",
  "#..F...EEE.SSS..T...#",
  "#...................#",
  "#####################",
];

const GRID_SIZE = 21;
const TUNNEL_ROW = 11;

interface DirVec {
  x: number;
  y: number;
  name: string;
}

const DIRS: Record<"NONE" | "UP" | "DOWN" | "LEFT" | "RIGHT", DirVec> = {
  NONE: { x: 0, y: 0, name: "NONE" },
  UP: { x: 0, y: -1, name: "UP" },
  DOWN: { x: 0, y: 1, name: "DOWN" },
  LEFT: { x: -1, y: 0, name: "LEFT" },
  RIGHT: { x: 1, y: 0, name: "RIGHT" },
};

type GhostState = "IN_HOUSE" | "EXITING_HOUSE" | "NORMAL" | "FRIGHTENED" | "EATEN";

interface GhostObj {
  id: GhostId;
  name: string;
  color: string;
  x: number;
  y: number;
  dir: DirVec;
  speed: number;
  scatterTarget: { x: number; y: number };
  state: GhostState;
  releaseTimer: number;
  lastTurnTile: string;
}

interface FloatingScore {
  x: number;
  y: number;
  text: string;
  timer: number;
  color: string;
}

const EXAGGERATED_EVENT_LINES: Record<
  string,
  { line: string; shortDesc: string; ghostColor: string }
> = {
  "craft-n-code": {
    line: "24 HOURS! ZERO SLEEP! PURE CODE CHAOS!!",
    shortDesc: "National 16-state hackathon for builders & sleepless innovators.",
    ghostColor: "#ff0000",
  },
  "code-kombat": {
    line: "ICPC-STYLE ALGO SHOWDOWN!!",
    shortDesc: "3-member teams battle through 3-hour ICPC-style coding finals.",
    ghostColor: "#ffb8ff",
  },
  techxpo: {
    line: "INVENTIONS FROM THE YEAR 3000!!",
    shortDesc: "Showcase wild AI, hardware & future-tech prototypes live.",
    ghostColor: "#00ffff",
  },
  "ctf-arena": {
    line: "BREACH THE MAINFRAME OR GET PWNED!!",
    shortDesc: "High-stakes cybersecurity capture-the-flag warfare.",
    ghostColor: "#ffb852",
  },
  "ui-ux-showdown": {
    line: "DESIGN AT SUPERSONIC PIXEL SPEED!!",
    shortDesc: "Craft futuristic product interfaces under intense clock pressure.",
    ghostColor: "#ffb8ff",
  },
  "bot-bowl": {
    line: "HIGH-VOLTAGE ROBO-SOCCER CARNAGE!!",
    shortDesc: "Custom soccer bots dribble, pass & score at full torque.",
    ghostColor: "#ff0000",
  },
  flytron: {
    line: "SUPERSONIC FPV DRONE DOGFIGHT!!",
    shortDesc: "Thread razor-thin neon obstacle gates at breakneck speed.",
    ghostColor: "#00ffff",
  },
  "robo-rash": {
    line: "ALL-TERRAIN METAL FURY ROAD!!",
    shortDesc: "Endurance rover gauntlet across gravel, ramps & brutal twists.",
    ghostColor: "#ffb852",
  },
  "ground-zero": {
    line: "AUTONOMOUS RESCUE STRIKE MISSION!!",
    shortDesc: "Navigate disaster zones with sensor-packed smart bots.",
    ghostColor: "#ff0000",
  },
  buildathon: {
    line: "SOLDER, WIRE & SHIP OR BUST!!",
    shortDesc: "Hardware prototyping sprint from raw chips to working machines.",
    ghostColor: "#00ffff",
  },
  "experience-center": {
    line: "STEP INSIDE THE SCI-FI HOLODECK!!",
    shortDesc: "Hands-on VR, retro arcade rigs & interactive AI demos.",
    ghostColor: "#ffb8ff",
  },
  "workshop-exe": {
    line: "DOWNLOAD +999 DEV SUPERPOWERS!!",
    shortDesc: "Deep-dive masterclasses led by top industry engineers.",
    ghostColor: "#ffb852",
  },
  "dev-dialogue": {
    line: "UNCENSORED TECH LEGEND SECRETS!!",
    shortDesc: "Raw founder talks on startups, scale & breakthrough engineering.",
    ghostColor: "#00ffff",
  },
  "mechlab-io": {
    line: "COMMAND CYBERNETIC ROBOTS LIVE!!",
    shortDesc: "Flash firmware & wire autonomous actuators on the bench.",
    ghostColor: "#ff0000",
  },
  "welcoming-ceremony": {
    line: "PLAYER 01 PRESS START EXPLOSION!!",
    shortDesc: "3,200+ innovators ignite 4 days of non-stop techfest energy.",
    ghostColor: "#ffb8ff",
  },
  "bits-of-past": {
    line: "1980S RETRO ARCADE TIME-WARP!!",
    shortDesc: "Vintage consoles, CRT rigs & chiptune community celebration.",
    ghostColor: "#ffb852",
  },
  "closing-ceremony": {
    line: "CHAMPIONS CROWNED & 1.9L+ PRIZES!!",
    shortDesc: "Grand awards gala, trophies & unforgettable closing finale.",
    ghostColor: "#ffff00",
  },
};

function isWallChar(ch: string) {
  return (
    ch === "#" ||
    ch === "D" ||
    ch === "3" ||
    ch === "F" ||
    ch === "E" ||
    ch === "S" ||
    ch === "T"
  );
}

function isLetterWallChar(ch: string) {
  return (
    ch === "D" ||
    ch === "3" ||
    ch === "F" ||
    ch === "E" ||
    ch === "S" ||
    ch === "T"
  );
}

function buildPacMazeGrid(): {
  grid: string[][];
  totalPellets: number;
  bigDots: number;
} {
  const grid: string[][] = [];
  let totalPellets = 0;
  let bigDots = 0;
  const pelletCandidates: { r: number; c: number }[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    const row: string[] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      const ch = RAW_MAP[r][c];
      row.push(ch);
      if (ch === ".") {
        totalPellets++;
        pelletCandidates.push({ r, c });
      }
    }
    grid.push(row);
  }

  const zones = [
    (p: { r: number; c: number }) => p.r <= 6 && p.c <= 6,
    (p: { r: number; c: number }) => p.r <= 6 && p.c >= 7 && p.c <= 13,
    (p: { r: number; c: number }) => p.r <= 6 && p.c >= 14,
    (p: { r: number; c: number }) => p.r >= 7 && p.r <= 13 && p.c <= 7,
    (p: { r: number; c: number }) => p.r >= 7 && p.r <= 13 && p.c >= 8 && p.c <= 12,
    (p: { r: number; c: number }) => p.r >= 7 && p.r <= 13 && p.c >= 13,
    (p: { r: number; c: number }) => p.r >= 14 && p.c <= 6,
    (p: { r: number; c: number }) => p.r >= 14 && p.c >= 7 && p.c <= 13,
    (p: { r: number; c: number }) => p.r >= 14 && p.c >= 14,
  ];

  const chosenBigDots: { r: number; c: number }[] = [];
  for (const zoneFn of zones) {
    const inZone = pelletCandidates.filter(
      (cand) =>
        zoneFn(cand) &&
        chosenBigDots.every(
          (ch) => Math.abs(ch.r - cand.r) + Math.abs(ch.c - cand.c) >= 4
        )
    );
    if (inZone.length > 0) {
      chosenBigDots.push(inZone[Math.floor(Math.random() * inZone.length)]);
    }
  }

  if (chosenBigDots.length < 9) {
    const remaining = pelletCandidates.filter(
      (cand) =>
        !chosenBigDots.some((ch) => ch.r === cand.r && ch.c === cand.c)
    );
    for (const cand of remaining) {
      if (chosenBigDots.length >= 9) break;
      chosenBigDots.push(cand);
    }
  }

  for (const pos of chosenBigDots) {
    grid[pos.r][pos.c] = "O";
    bigDots++;
  }

  return { grid, totalPellets, bigDots };
}

function MiniGhostBadge({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 14 14" width={18} height={18} shapeRendering="crispEdges">
      <path
        d="M4 1h6v1h2v2h1v9h-2v-1h-2v1h-2v-1h-2v1H3v-1H1V4h1V2h2V1z"
        fill={color}
      />
      <rect x="3" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="8" y="4" width="3" height="3" fill="#ffffff" />
      <rect x="4" y="5" width="2" height="2" fill="#0022cc" />
      <rect x="9" y="5" width="2" height="2" fill="#0022cc" />
    </svg>
  );
}

const CATEGORY_GHOST_COLORS: Record<string, string> = {
  Ceremonies: "#ffb8ff",
  "Workshops & Tech Talk": "#ffb852",
  "Tech events": "#00ffff",
  "Robotics (Tars) events": "#ff0000",
};

export function PacManMaze() {
  const { state, collectCoin, discoverGhost, toggleSavedEvent } = usePlayer();
  const { playSfx } = useRetroAudio();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [hudScore, setHudScore] = useState(0);
  const [hudHighScore, setHudHighScore] = useState(10000);
  const [hudBigDots, setHudBigDots] = useState(9);
  const [hudLives, setHudLives] = useState(3);
  const [hudLevel, setHudLevel] = useState(1);
  const [mobileGameOpen, setMobileGameOpen] = useState(false);

  // Lock page scroll while mobile Pac-Man overlay is open so Chrome's top bar stays fixed
  useEffect(() => {
    if (!mobileGameOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouch = document.body.style.touchAction;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouch;
    };
  }, [mobileGameOpen]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [onlySaved, setOnlySaved] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const gameStartedRef = useRef(false);

  // Power-Dot Pause & 2-Event Exaggerated Spotlight Popup
  const [powerPopupEvents, setPowerPopupEvents] = useState<EventItem[] | null>(
    null
  );
  const powerPopupOpenRef = useRef(false);
  const powerBatchRef = useRef(0);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const [showVictoryCelebration, setShowVictoryCelebration] = useState(false);
  const [victoryRoast, setVictoryRoast] = useState("");
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerVictoryCelebration = useCallback(() => {
    const roasts = [
      "Bro really ate every single dot. Touch grass? Never heard of it.",
      "The ghosts just filed an FIR against you. Go win something real at D³ Fest.",
      "Congrats, you officially wasted your time productively. Now pull up to D³ Fest!",
      "You ate the entire maze. Please seek help (and register for an event).",
      "Even Pac-Man needs a break. Apparently, you don't.",
      "Your dedication to eating dots is concerning. Bring that energy to the fest!",
    ];
    const pick = roasts[Math.floor(Math.random() * roasts.length)];
    setVictoryRoast(pick);
    setShowVictoryCelebration(true);
    collectCoin("pacman-level-clear", 25);
  }, [collectCoin]);

  useEffect(() => {
    if (!showVictoryCelebration) return;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#FFD700", "#FF007F", "#00E5FF", "#00FF88", "#FF6B00", "#B967FF", "#FFFFFF"];
    const pieces = Array.from({ length: 180 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      w: 8 + Math.random() * 14,
      h: 5 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 5,
      vy: 3.5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      isRibbon: Math.random() > 0.55,
    }));

    const pellets = Array.from({ length: 14 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5,
      r: 6 + Math.random() * 8,
    }));

    const realGhostColors = ["#FF0000", "#FFB8FF", "#00FFFF", "#FFB852"];
    const roamingGhosts = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 2.5),
      vy: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 2.0),
      r: 12 + Math.random() * 10,
      color: realGhostColors[i % realGhostColors.length],
    }));

    const miniPacs = Array.from({ length: 8 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 2.5),
      vy: (Math.random() > 0.5 ? 1 : -1) * (1.5 + Math.random() * 2.0),
      r: 10 + Math.random() * 8,
    }));

    // Giant Pac-Man & scared ghosts parade across the screen
    let pacX = -140;
    const pacSpeed = Math.max(7, canvas.width / 95);
    let tickCount = 0;

    const drawGhost = (
      gx: number,
      gy: number,
      r: number,
      color: string,
      lookX = 1,
      lookY = 0,
      frightened = false
    ) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(gx, gy, r, Math.PI, 0);
      ctx.lineTo(gx + r, gy + r);
      // Classic 3-bump Pac-Man ghost skirt
      const bumps = 3;
      const step = (2 * r) / (bumps * 2);
      for (let i = bumps * 2 - 1; i >= 0; i--) {
        const wx = gx - r + i * step;
        const wy = gy + r + (i % 2 === 1 ? -r * 0.28 : 0);
        ctx.lineTo(wx, wy);
      }
      ctx.closePath();
      ctx.fill();

      if (frightened) {
        // Classic frightened Pac-Man ghost: small square eyes + zig-zag mouth
        const faceColor = color === "#FFFFFF" ? "#FF0000" : "#FFFFFF";
        ctx.fillStyle = faceColor;
        ctx.fillRect(gx - r * 0.42, gy - r * 0.22, r * 0.22, r * 0.22);
        ctx.fillRect(gx + r * 0.2, gy - r * 0.22, r * 0.22, r * 0.22);

        ctx.strokeStyle = faceColor;
        ctx.lineWidth = Math.max(1.5, r * 0.09);
        ctx.beginPath();
        const my = gy + r * 0.25;
        ctx.moveTo(gx - r * 0.55, my);
        ctx.lineTo(gx - r * 0.3, my - r * 0.14);
        ctx.lineTo(gx, my);
        ctx.lineTo(gx + r * 0.3, my - r * 0.14);
        ctx.lineTo(gx + r * 0.55, my);
        ctx.stroke();
      } else {
        // Real Pac-Man ghost eyes (white sclera + dark blue pupils)
        const eyeR = r * 0.26;
        const pupilR = r * 0.13;
        const ox = Math.sign(lookX) * r * 0.1;
        const oy = Math.sign(lookY) * r * 0.08;

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(gx - r * 0.34, gy - r * 0.14, eyeR, 0, Math.PI * 2);
        ctx.arc(gx + r * 0.34, gy - r * 0.14, eyeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#0B1B6B";
        ctx.beginPath();
        ctx.arc(gx - r * 0.34 + ox, gy - r * 0.14 + oy, pupilR, 0, Math.PI * 2);
        ctx.arc(gx + r * 0.34 + ox, gy - r * 0.14 + oy, pupilR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = () => {
      tickCount += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Screen-freeze glitch strobe on opening
      if (tickCount < 16) {
        ctx.fillStyle = tickCount % 4 < 2 ? "rgba(255, 255, 255, 0.35)" : "rgba(0, 229, 255, 0.25)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // 0. Bouncing power pellets
      for (const pel of pellets) {
        pel.x += pel.vx;
        pel.y += pel.vy;
        if (pel.x < pel.r || pel.x > canvas.width - pel.r) pel.vx *= -1;
        if (pel.y < pel.r || pel.y > canvas.height - pel.r) pel.vy *= -1;
        ctx.save();
        ctx.fillStyle = tickCount % 10 < 5 ? "#FFD700" : "#FFF3B0";
        ctx.shadowColor = "#FFD700";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(pel.x, pel.y, pel.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1. Confetti & paper wrappers
      for (const p of pieces) {
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.9;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 30) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.isRibbon) {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w * 1.7, p.h * 0.55);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      // 1.5 Roaming real ghosts & mini Pac-Men everywhere
      for (const rg of roamingGhosts) {
        rg.x += rg.vx;
        rg.y += rg.vy;
        if (rg.x < rg.r || rg.x > canvas.width - rg.r) rg.vx *= -1;
        if (rg.y < rg.r || rg.y > canvas.height - rg.r) rg.vy *= -1;
        drawGhost(rg.x, rg.y, rg.r, rg.color, rg.vx, rg.vy);
      }

      for (const mp of miniPacs) {
        mp.x += mp.vx;
        mp.y += mp.vy;
        if (mp.x < mp.r || mp.x > canvas.width - mp.r) mp.vx *= -1;
        if (mp.y < mp.r || mp.y > canvas.height - mp.r) mp.vy *= -1;
        const angle = Math.atan2(mp.vy, mp.vx);
        const m = 0.2 + Math.abs(Math.sin(tickCount * 0.3)) * 0.45;
        ctx.save();
        ctx.translate(mp.x, mp.y);
        ctx.rotate(angle);
        ctx.fillStyle = "#FFD700";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, mp.r, m, Math.PI * 2 - m);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Giant Pac-Man chasing scared ghosts across the top
      pacX += pacSpeed;
      if (pacX > canvas.width + 420) {
        pacX = -160;
      }
      const pacY = canvas.height < 640 ? canvas.height * 0.1 : canvas.height * 0.16;
      const pacR = Math.min(64, Math.max(32, canvas.width * 0.055));
      const mouth = 0.15 + Math.abs(Math.sin(tickCount * 0.25)) * 0.55;

      // Draw 3 frightened ghosts ahead of Giant Pac-Man
      [0, 1, 2].forEach((idx) => {
        const gx = pacX + pacR * 2.2 + idx * (pacR * 1.55);
        const gy = pacY + Math.sin(tickCount * 0.18 + idx) * 10;
        drawGhost(
          gx,
          gy,
          pacR * 0.55,
          tickCount % 14 < 7 ? "#1919FF" : "#FFFFFF",
          1,
          0,
          true
        );
      });

      // Draw Giant Pac-Man
      ctx.save();
      ctx.shadowColor = "#FFD700";
      ctx.shadowBlur = 28;
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.moveTo(pacX, pacY);
      ctx.arc(pacX, pacY, pacR, mouth, Math.PI * 2 - mouth);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [showVictoryCelebration]);
  const [craftEvent, setCraftEvent] = useState<EventItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const playSfxRef = useRef(playSfx);
  const collectCoinRef = useRef(collectCoin);
  const discoverGhostRef = useRef(discoverGhost);

  useEffect(() => {
    playSfxRef.current = playSfx;
  }, [playSfx]);
  useEffect(() => {
    collectCoinRef.current = collectCoin;
  }, [collectCoin]);
  useEffect(() => {
    discoverGhostRef.current = discoverGhost;
  }, [discoverGhost]);

  const gameRef = useRef<{
    grid: string[][];
    tileSize: number;
    score: number;
    highScore: number;
    lives: number;
    level: number;
    totalPellets: number;
    pelletsRemaining: number;
    bigDotsRemaining: number;
    state: "READY" | "PLAYING" | "DYING" | "LEVEL_CLEAR" | "GAME_OVER";
    stateTimer: number;
    paused: boolean;
    globalTime: number;
    modeIndex: number;
    modeTimer: number;
    currentGhostMode: "SCATTER" | "CHASE";
    frightenedTimer: number;
    frightenedDuration: number;
    ghostCombo: number;
    floatingScores: FloatingScore[];
    pacman: {
      x: number;
      y: number;
      dir: DirVec;
      nextDir: DirVec;
      speed: number;
      mouthOpen: number;
      mouthSpeed: number;
      moving: boolean;
      deathProgress: number;
    };
    ghosts: GhostObj[];
  } | null>(null);

  const createInitialEntities = (level: number) => {
    const baseGhostSpeed = 5.0 + Math.min(level - 1, 5) * 0.22;
    return {
      pacman: {
        x: 10.5,
        y: 13.5,
        dir: DIRS.LEFT,
        nextDir: DIRS.LEFT,
        speed: 5.8 + Math.min(level - 1, 5) * 0.22,
        mouthOpen: 0.2,
        mouthSpeed: 0.14,
        moving: false,
        deathProgress: 0,
      },
      ghosts: [
        {
          id: "blinky" as GhostId,
          name: "BLINKY",
          color: "#ff0000",
          x: 10.5,
          y: 9.5,
          dir: DIRS.LEFT,
          speed: baseGhostSpeed,
          scatterTarget: { x: 19, y: 1 },
          state: "NORMAL" as GhostState,
          releaseTimer: 0,
          lastTurnTile: "",
        },
        {
          id: "pinky" as GhostId,
          name: "PINKY",
          color: "#ffb8ff",
          x: 10.5,
          y: 11.5,
          dir: DIRS.UP,
          speed: baseGhostSpeed * 0.97,
          scatterTarget: { x: 1, y: 1 },
          state: "IN_HOUSE" as GhostState,
          releaseTimer: 0.8,
          lastTurnTile: "",
        },
        {
          id: "inky" as GhostId,
          name: "INKY",
          color: "#00ffff",
          x: 9.5,
          y: 11.5,
          dir: DIRS.UP,
          speed: baseGhostSpeed * 0.95,
          scatterTarget: { x: 19, y: 19 },
          state: "IN_HOUSE" as GhostState,
          releaseTimer: 2.0,
          lastTurnTile: "",
        },
        {
          id: "clyde" as GhostId,
          name: "CLYDE",
          color: "#ffb852",
          x: 11.5,
          y: 11.5,
          dir: DIRS.UP,
          speed: baseGhostSpeed * 0.93,
          scatterTarget: { x: 1, y: 19 },
          state: "IN_HOUSE" as GhostState,
          releaseTimer: 3.2,
          lastTurnTile: "",
        },
      ],
    };
  };

  const dismissPowerPopupAndResume = useCallback(
    (nextDir?: DirVec) => {
      if (!powerPopupOpenRef.current) return;
      powerPopupOpenRef.current = false;
      setPowerPopupEvents(null);
      if (nextDir && gameRef.current) {
        gameRef.current.pacman.nextDir = nextDir;
      }
      playSfxRef.current("blip");
    },
    []
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const resetFullGame = useCallback(() => {
    const built = buildPacMazeGrid();
    const entities = createInitialEntities(1);
    const savedHigh = (() => {
      try {
        const raw = window.localStorage.getItem("pacman_d3_highscore");
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 10000;
      } catch {
        return 10000;
      }
    })();
    gameRef.current = {
      grid: built.grid,
      tileSize: 24,
      score: 0,
      highScore: savedHigh,
      lives: 3,
      level: 1,
      totalPellets: built.totalPellets,
      pelletsRemaining: built.totalPellets,
      bigDotsRemaining: built.bigDots,
      state: "READY",
      stateTimer: 1.8,
      paused: false,
      globalTime: 0,
      modeIndex: 0,
      modeTimer: 7,
      currentGhostMode: "SCATTER",
      frightenedTimer: 0,
      frightenedDuration: 8.5,
      ghostCombo: 0,
      floatingScores: [],
      ...entities,
    };
    powerBatchRef.current = 0;
    powerPopupOpenRef.current = false;
    touchStartRef.current = null;
    setPowerPopupEvents(null);
    setUserPaused(false);
    gameStartedRef.current = true;
    setGameStarted(true);
    setHudScore(0);
    queueMicrotask(() => setHudHighScore(savedHigh));
    setHudBigDots(built.bigDots);
    setHudLives(3);
    setHudLevel(1);
    playSfxRef.current("start");
  }, []);

  const startGame = useCallback(() => {
    gameStartedRef.current = true;
    setGameStarted(true);
    setUserPaused(false);
    if (gameRef.current) {
      gameRef.current.paused = false;
      gameRef.current.state = "PLAYING";
    }
    playSfxRef.current("start");
  }, []);

  const setDirection = useCallback(
    (dir: DirVec) => {
      if (!gameStartedRef.current) return;
      if (powerPopupOpenRef.current) {
        dismissPowerPopupAndResume(dir);
        return;
      }
      const g = gameRef.current;
      if (!g) return;
      if (g.state === "GAME_OVER") {
        resetFullGame();
        if (gameRef.current) {
          gameRef.current.pacman.nextDir = dir;
        }
        return;
      }
      g.pacman.nextDir = dir;
    },
    [dismissPowerPopupAndResume, resetFullGame]
  );

  // Initialize & Run exact 21x21 Pac-Man D3 Canvas Engine
  useEffect(() => {
    const built = buildPacMazeGrid();
    const entities = createInitialEntities(1);
    const savedHigh = (() => {
      try {
        const raw = window.localStorage.getItem("pacman_d3_highscore");
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 10000;
      } catch {
        return 10000;
      }
    })();
    queueMicrotask(() => setHudHighScore(savedHigh));

    gameRef.current = {
      grid: built.grid,
      tileSize: 24,
      score: 0,
      highScore: savedHigh,
      lives: 3,
      level: 1,
      totalPellets: built.totalPellets,
      pelletsRemaining: built.totalPellets,
      bigDotsRemaining: built.bigDots,
      state: "READY",
      stateTimer: 1.8,
      paused: false,
      globalTime: 0,
      modeIndex: 0,
      modeTimer: 7,
      currentGhostMode: "SCATTER",
      frightenedTimer: 0,
      frightenedDuration: 8.5,
      ghostCombo: 0,
      floatingScores: [],
      ...entities,
    };

    const modeSchedule: { mode: "SCATTER" | "CHASE"; duration: number }[] = [
      { mode: "SCATTER", duration: 7 },
      { mode: "CHASE", duration: 20 },
      { mode: "SCATTER", duration: 7 },
      { mode: "CHASE", duration: 20 },
      { mode: "SCATTER", duration: 5 },
      { mode: "CHASE", duration: Infinity },
    ];

    const handleResize = () => {
      const wrapper = wrapperRef.current;
      const canvas = canvasRef.current;
      const g = gameRef.current;
      if (!wrapper || !canvas || !g) return;
      const rect = wrapper.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const logicalTile = 24;
      const logicalSize = GRID_SIZE * logicalTile;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(
          dpr * (w / logicalSize),
          0,
          0,
          dpr * (h / logicalSize),
          0,
          0
        );
      }
      g.tileSize = logicalTile;
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const isWalkablePac = (g: NonNullable<typeof gameRef.current>, col: number, row: number) => {
      if (row === TUNNEL_ROW && (col < 0 || col >= GRID_SIZE)) return true;
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return false;
      const cell = g.grid[row][col];
      return !isWallChar(cell) && cell !== "=" && cell !== "G";
    };

    const isWalkableGhost = (
      g: NonNullable<typeof gameRef.current>,
      col: number,
      row: number,
      ghost: GhostObj
    ) => {
      if (row === TUNNEL_ROW && (col < 0 || col >= GRID_SIZE)) return true;
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return false;
      const cell = g.grid[row][col];
      if (isWallChar(cell)) return false;
      if (cell === "=") return ghost.state === "EXITING_HOUSE" || ghost.state === "EATEN";
      if (cell === "G") {
        return (
          ghost.state === "IN_HOUSE" ||
          ghost.state === "EXITING_HOUSE" ||
          ghost.state === "EATEN"
        );
      }
      return true;
    };

    let lastTime = 0;
    let rafId = 0;
    let lastPersistedHigh = savedHigh;

    // Pre-render static maze walls once onto offscreen canvases (massive 60fps perf boost)
    const logicalTile = 24;
    const logicalSize = GRID_SIZE * logicalTile;
    const buildWallLayer = (flashClear: boolean) => {
      const off = document.createElement("canvas");
      off.width = logicalSize;
      off.height = logicalSize;
      const octx = off.getContext("2d");
      if (!octx) return off;
      const wallColor = flashClear ? "#ffffff" : "#2121ff";
      const d3AccentColor = flashClear ? "#ffff00" : "#3b4bff";
      const ts = logicalTile;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = built.grid[r][c];
          if (!isWallChar(cell)) continue;
          const x = c * ts;
          const y = r * ts;
          const isLetter = isLetterWallChar(cell);
          if (isLetter) {
            octx.fillStyle = "rgba(18, 22, 95, 0.48)";
            octx.fillRect(x, y, ts, ts);
          }
          const top = r > 0 && isWallChar(built.grid[r - 1][c]);
          const bottom = r < GRID_SIZE - 1 && isWallChar(built.grid[r + 1][c]);
          const left = c > 0 && isWallChar(built.grid[r][c - 1]);
          const right = c < GRID_SIZE - 1 && isWallChar(built.grid[r][c + 1]);
          const insetOuter = ts * 0.14;
          const insetInner = ts * 0.28;
          octx.strokeStyle = isLetter ? d3AccentColor : wallColor;
          octx.lineWidth = Math.max(1.5, ts * 0.085);
          octx.beginPath();
          if (!top) {
            octx.moveTo(x + (left ? 0 : insetOuter), y + insetOuter);
            octx.lineTo(x + ts - (right ? 0 : insetOuter), y + insetOuter);
            octx.moveTo(x + (left ? 0 : insetInner), y + insetInner);
            octx.lineTo(x + ts - (right ? 0 : insetInner), y + insetInner);
          }
          if (!bottom) {
            octx.moveTo(x + (left ? 0 : insetOuter), y + ts - insetOuter);
            octx.lineTo(x + ts - (right ? 0 : insetOuter), y + ts - insetOuter);
            octx.moveTo(x + (left ? 0 : insetInner), y + ts - insetInner);
            octx.lineTo(x + ts - (right ? 0 : insetInner), y + ts - insetInner);
          }
          if (!left) {
            octx.moveTo(x + insetOuter, y + (top ? 0 : insetOuter));
            octx.lineTo(x + insetOuter, y + ts - (bottom ? 0 : insetOuter));
            octx.moveTo(x + insetInner, y + (top ? 0 : insetInner));
            octx.lineTo(x + insetInner, y + ts - (bottom ? 0 : insetInner));
          }
          if (!right) {
            octx.moveTo(x + ts - insetOuter, y + (top ? 0 : insetOuter));
            octx.lineTo(x + ts - insetOuter, y + ts - (bottom ? 0 : insetOuter));
            octx.moveTo(x + ts - insetInner, y + (top ? 0 : insetInner));
            octx.lineTo(x + ts - insetInner, y + ts - (bottom ? 0 : insetInner));
          }
          octx.stroke();
        }
      }
      return off;
    };
    const normalWallCanvas = buildWallLayer(false);
    const flashWallCanvas = buildWallLayer(true);

    const addScore = (g: NonNullable<typeof gameRef.current>, pts: number) => {
      g.score += pts;
      setHudScore(g.score);
      if (g.score > g.highScore) {
        g.highScore = g.score;
        setHudHighScore(g.highScore);
        if (g.highScore - lastPersistedHigh >= 100) {
          lastPersistedHigh = g.highScore;
          window.localStorage.setItem("pacman_d3_highscore", String(g.highScore));
        }
      }
    };

    const update = (dt: number) => {
      const g = gameRef.current;
      if (!g) return;

      for (let i = g.floatingScores.length - 1; i >= 0; i--) {
        g.floatingScores[i].timer -= dt;
        g.floatingScores[i].y -= dt * 0.6;
        if (g.floatingScores[i].timer <= 0) g.floatingScores.splice(i, 1);
      }

      if (g.state === "READY") {
        g.stateTimer -= dt;
        if (g.stateTimer <= 0) g.state = "PLAYING";
        return;
      }

      if (g.state === "DYING") {
        g.pacman.deathProgress += dt * 0.85;
        if (g.pacman.deathProgress >= 1) {
          g.lives -= 1;
          setHudLives(Math.max(0, g.lives));
          if (g.lives < 0) {
            g.state = "GAME_OVER";
            if (g.highScore > lastPersistedHigh) {
              lastPersistedHigh = g.highScore;
              window.localStorage.setItem("pacman_d3_highscore", String(g.highScore));
            }
          } else {
            const ents = createInitialEntities(g.level);
            g.pacman = ents.pacman;
            g.ghosts = ents.ghosts;
            g.frightenedTimer = 0;
            g.state = "READY";
            g.stateTimer = 1.5;
          }
        }
        return;
      }

      if (g.state === "LEVEL_CLEAR") {
        g.stateTimer -= dt;
        if (g.stateTimer <= 0) {
          g.level += 1;
          setHudLevel(g.level);
          const builtNext = buildPacMazeGrid();
          g.grid = builtNext.grid;
          g.totalPellets = builtNext.totalPellets;
          g.pelletsRemaining = builtNext.totalPellets;
          g.bigDotsRemaining = builtNext.bigDots;
          setHudBigDots(builtNext.bigDots);
          const ents = createInitialEntities(g.level);
          g.pacman = ents.pacman;
          g.ghosts = ents.ghosts;
          g.frightenedTimer = 0;
          g.state = "READY";
          g.stateTimer = 1.8;
        }
        return;
      }

      if (g.state !== "PLAYING") return;

      if (g.frightenedTimer > 0) {
        g.frightenedTimer -= dt;
        if (g.frightenedTimer <= 0) {
          g.frightenedTimer = 0;
          g.ghostCombo = 0;
          g.ghosts.forEach((gh) => {
            if (gh.state === "FRIGHTENED") gh.state = "NORMAL";
          });
        }
      } else {
        g.modeTimer -= dt;
        if (g.modeTimer <= 0 && g.modeIndex < modeSchedule.length - 1) {
          g.modeIndex += 1;
          g.currentGhostMode = modeSchedule[g.modeIndex].mode;
          g.modeTimer = modeSchedule[g.modeIndex].duration;
          g.ghosts.forEach((gh) => {
            if (gh.state === "NORMAL") {
              gh.dir = { x: -gh.dir.x, y: -gh.dir.y, name: "REV" };
            }
          });
        }
      }

      // Update Pac-Man
      const p = g.pacman;
      const col = Math.floor(p.x);
      const row = Math.floor(p.y);
      const centerX = col + 0.5;
      const centerY = row + 0.5;
      const distToCenter = Math.hypot(p.x - centerX, p.y - centerY);

      if (p.nextDir !== DIRS.NONE && p.nextDir !== p.dir) {
        const isReverse = p.nextDir.x === -p.dir.x && p.nextDir.y === -p.dir.y;
        if (isReverse) {
          p.dir = p.nextDir;
        } else if (
          distToCenter < 0.32 &&
          isWalkablePac(g, col + p.nextDir.x, row + p.nextDir.y)
        ) {
          p.x = centerX;
          p.y = centerY;
          p.dir = p.nextDir;
        }
      }

      if (p.dir !== DIRS.NONE) {
        const nextX = p.x + p.dir.x * p.speed * dt;
        const nextY = p.y + p.dir.y * p.speed * dt;
        const aheadCol = Math.floor(nextX + p.dir.x * 0.45);
        const aheadRow = Math.floor(nextY + p.dir.y * 0.45);
        if (isWalkablePac(g, aheadCol, aheadRow)) {
          p.x = nextX;
          p.y = nextY;
          p.moving = true;
        } else {
          p.x = centerX;
          p.y = centerY;
          p.moving = false;
        }
      }

      if (p.x < 0) p.x += GRID_SIZE;
      else if (p.x >= GRID_SIZE) p.x -= GRID_SIZE;

      if (p.moving) {
        p.mouthOpen += p.mouthSpeed * dt * 60;
        if (p.mouthOpen > 0.34) {
          p.mouthOpen = 0.34;
          p.mouthSpeed = -Math.abs(p.mouthSpeed);
        } else if (p.mouthOpen < 0.02) {
          p.mouthOpen = 0.02;
          p.mouthSpeed = Math.abs(p.mouthSpeed);
        }
      } else {
        p.mouthOpen = 0.14;
      }

      // Eat pellets & Big Power Dots
      const curCol = Math.floor(p.x);
      const curRow = Math.floor(p.y);
      if (curCol >= 0 && curCol < GRID_SIZE && curRow >= 0 && curRow < GRID_SIZE) {
        const cell = g.grid[curRow][curCol];
        if (cell === "." || cell === "O") {
          g.grid[curRow][curCol] = " ";
          g.pelletsRemaining -= 1;

          if (cell === "O") {
            g.bigDotsRemaining = Math.max(0, g.bigDotsRemaining - 1);
            setHudBigDots(g.bigDotsRemaining);
            addScore(g, 50);
            collectCoinRef.current(`pacman-d3-bigdot-${curRow}-${curCol}`, 5);
            playSfxRef.current("powerup");
            g.frightenedTimer = g.frightenedDuration;
            g.ghostCombo = 0;
            g.ghosts.forEach((gh) => {
              if (gh.state === "NORMAL") {
                gh.state = "FRIGHTENED";
                gh.dir = { x: -gh.dir.x, y: -gh.dir.y, name: "REV" };
              }
            });

            // PAUSE GAME & SHOW 2 EXAGGERATED EVENTS PER POWER DOT ACROSS ALL 9 DOTS (18 EVENTS)!
            const batchIdx = powerBatchRef.current % 9;
            powerBatchRef.current += 1;
            const pair = FEST_CONFIG.events.slice(batchIdx * 2, batchIdx * 2 + 2);
            powerPopupOpenRef.current = true;
            setPowerPopupEvents(pair);
          } else {
            addScore(g, 10);
          }

          if (g.pelletsRemaining <= 0) {
            g.state = "LEVEL_CLEAR";
            g.stateTimer = 2.0;
            playSfxRef.current("powerup");
            triggerVictoryCelebration();
          }
        }
      }

      // Update Ghosts
      for (const ghost of g.ghosts) {
        if (ghost.state === "IN_HOUSE") {
          ghost.releaseTimer -= dt;
          ghost.y = 11.5 + Math.sin(g.globalTime * 6) * 0.18;
          if (ghost.releaseTimer <= 0) {
            ghost.state = "EXITING_HOUSE";
            ghost.x = 10.5;
          }
          continue;
        }
        if (ghost.state === "EXITING_HOUSE") {
          ghost.x = 10.5;
          ghost.y -= ghost.speed * 0.85 * dt;
          if (ghost.y <= 9.5) {
            ghost.y = 9.5;
            ghost.state = g.frightenedTimer > 0 ? "FRIGHTENED" : "NORMAL";
            ghost.dir = Math.random() < 0.5 ? DIRS.LEFT : DIRS.RIGHT;
            ghost.lastTurnTile = "10,9";
          }
          continue;
        }

        const speedMult =
          ghost.state === "EATEN" ? 1.85 : ghost.state === "FRIGHTENED" ? 0.6 : 1.0;

        if (
          ghost.state === "EATEN" &&
          Math.hypot(ghost.x - 10.5, ghost.y - 11.5) < 0.48
        ) {
          ghost.x = 10.5;
          ghost.y = 11.5;
          ghost.state = "EXITING_HOUSE";
          ghost.lastTurnTile = "";
          continue;
        }

        ghost.x += ghost.dir.x * ghost.speed * speedMult * dt;
        ghost.y += ghost.dir.y * ghost.speed * speedMult * dt;

        if (ghost.x < 0) {
          ghost.x += GRID_SIZE;
          ghost.lastTurnTile = "";
        } else if (ghost.x >= GRID_SIZE) {
          ghost.x -= GRID_SIZE;
          ghost.lastTurnTile = "";
        }

        const gc = Math.floor(ghost.x);
        const gr = Math.floor(ghost.y);
        const gcx = gc + 0.5;
        const gcy = gr + 0.5;
        const tileKey = `${gc},${gr}`;
        const dist = Math.hypot(ghost.x - gcx, ghost.y - gcy);
        const nc = Math.floor(ghost.x + ghost.dir.x * 0.48);
        const nr = Math.floor(ghost.y + ghost.dir.y * 0.48);
        const blocked = !isWalkableGhost(g, nc, nr, ghost);

        if ((dist < 0.22 && ghost.lastTurnTile !== tileKey) || blocked) {
          ghost.x = gcx;
          ghost.y = gcy;
          ghost.lastTurnTile = tileKey;

          const possible = [DIRS.UP, DIRS.LEFT, DIRS.DOWN, DIRS.RIGHT].filter((d) => {
            if (d.x === -ghost.dir.x && d.y === -ghost.dir.y) return false;
            return isWalkableGhost(g, gc + d.x, gr + d.y, ghost);
          });

          if (possible.length === 0) {
            ghost.dir = { x: -ghost.dir.x, y: -ghost.dir.y, name: "REV" };
          } else if (possible.length === 1) {
            ghost.dir = possible[0];
          } else {
            let target = ghost.scatterTarget;
            if (ghost.state === "EATEN") target = { x: 10.5, y: 11.5 };
            else if (ghost.state === "FRIGHTENED") {
              target = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE),
              };
            } else if (g.currentGhostMode === "CHASE") {
              if (ghost.id === "blinky") target = { x: p.x, y: p.y };
              else if (ghost.id === "pinky") {
                target = { x: p.x + p.dir.x * 4, y: p.y + p.dir.y * 4 };
              } else if (ghost.id === "inky") {
                target = { x: p.x + p.dir.x * 2, y: p.y + p.dir.y * 2 };
              } else {
                const cd = Math.hypot(ghost.x - p.x, ghost.y - p.y);
                target = cd > 6 ? { x: p.x, y: p.y } : ghost.scatterTarget;
              }
            }

            let bestDir = possible[0];
            let bestDist = Infinity;
            for (const d of possible) {
              const td = Math.hypot(
                gc + d.x + 0.5 - target.x,
                gr + d.y + 0.5 - target.y
              );
              if (td < bestDist) {
                bestDist = td;
                bestDir = d;
              }
            }
            ghost.dir = bestDir;
          }
        }
      }

      // Collisions
      for (const ghost of g.ghosts) {
        if (
          ghost.state === "IN_HOUSE" ||
          ghost.state === "EXITING_HOUSE" ||
          ghost.state === "EATEN"
        ) {
          continue;
        }
        if (Math.hypot(p.x - ghost.x, p.y - ghost.y) < 0.62) {
          if (ghost.state === "FRIGHTENED") {
            ghost.state = "EATEN";
            g.ghostCombo += 1;
            const bonus = 200 * Math.pow(2, g.ghostCombo - 1);
            addScore(g, bonus);
            discoverGhostRef.current(ghost.id);
            playSfxRef.current("coin");
            g.floatingScores.push({
              x: ghost.x,
              y: ghost.y,
              text: String(bonus),
              timer: 1.0,
              color: "#00ffff",
            });
          } else {
            g.state = "DYING";
            g.pacman.deathProgress = 0;
            playSfxRef.current("gameover");
            return;
          }
        }
      }
    };

    const draw = () => {
      const canvas = canvasRef.current;
      const g = gameRef.current;
      if (!canvas || !g) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const ts = g.tileSize;
      const size = ts * GRID_SIZE;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, size, size);

      const flashClear =
        g.state === "LEVEL_CLEAR" && Math.floor(g.globalTime * 8) % 2 === 0;
      ctx.drawImage(flashClear ? flashWallCanvas : normalWallCanvas, 0, 0);

      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = g.grid[r][c];
          if (cell === ".") {
            ctx.fillStyle = "#ffb897";
            ctx.beginPath();
            ctx.arc((c + 0.5) * ts, (r + 0.5) * ts, Math.max(1.8, ts * 0.11), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }
          if (cell === "O") {
            if (Math.floor(g.globalTime * 5) % 2 === 0 || g.state === "READY") {
              ctx.fillStyle = "#ffb897";
              ctx.beginPath();
              ctx.arc((c + 0.5) * ts, (r + 0.5) * ts, Math.max(4.5, ts * 0.29), 0, Math.PI * 2);
              ctx.fill();
            }
            continue;
          }
          if (cell === "=") {
            ctx.fillStyle = "#ffb8ff";
            ctx.fillRect(c * ts, (r + 0.4) * ts, ts, ts * 0.2);
          }
        }
      }

      // Pac-Man
      const p = g.pacman;
      const px = p.x * ts;
      const py = p.y * ts;
      const pr = ts * 0.44;
      ctx.fillStyle = "#ffff00";
      ctx.beginPath();
      if (g.state === "DYING") {
        const ang = Math.min(Math.PI, p.deathProgress * Math.PI);
        ctx.moveTo(px, py);
        ctx.arc(px, py, pr, -Math.PI / 2 + ang, Math.PI * 1.5 - ang);
        ctx.closePath();
        ctx.fill();
      } else {
        let baseAngle = 0;
        if (p.dir === DIRS.DOWN) baseAngle = Math.PI / 2;
        else if (p.dir === DIRS.LEFT) baseAngle = Math.PI;
        else if (p.dir === DIRS.UP) baseAngle = -Math.PI / 2;
        const mouth = p.mouthOpen * Math.PI;
        ctx.moveTo(px, py);
        ctx.arc(px, py, pr, baseAngle + mouth, baseAngle + Math.PI * 2 - mouth);
        ctx.closePath();
        ctx.fill();
      }

      // Ghosts
      if (g.state !== "DYING") {
        for (const gh of g.ghosts) {
          const cx = gh.x * ts;
          const cy = gh.y * ts;
          const r = ts * 0.44;
          if (gh.state !== "EATEN") {
            let bodyColor = gh.color;
            if (gh.state === "FRIGHTENED") {
              const flashing =
                g.frightenedTimer < 2.2 && Math.floor(g.globalTime * 8) % 2 === 0;
              bodyColor = flashing ? "#ffffff" : "#2121ff";
            }
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.arc(cx, cy - r * 0.1, r, Math.PI, 0, false);
            ctx.lineTo(cx + r, cy + r * 0.85);
            const wave = Math.floor(g.globalTime * 10) % 2 === 0;
            const steps = 3;
            const stepW = (r * 2) / steps;
            for (let i = 0; i < steps; i++) {
              const x1 = cx + r - i * stepW;
              ctx.lineTo(x1 - stepW / 2, cy + r * (wave ? 0.55 : 0.85));
              ctx.lineTo(x1 - stepW, cy + r * (wave ? 0.85 : 0.55));
            }
            ctx.closePath();
            ctx.fill();

            if (gh.state === "FRIGHTENED") {
              ctx.fillStyle =
                g.frightenedTimer < 2.2 && Math.floor(g.globalTime * 8) % 2 === 0
                  ? "#ff0000"
                  : "#ffb897";
              ctx.fillRect(cx - r * 0.42, cy - r * 0.25, r * 0.22, r * 0.22);
              ctx.fillRect(cx + r * 0.2, cy - r * 0.25, r * 0.22, r * 0.22);
              continue;
            }
          }
          const lookX = gh.dir.x * r * 0.18;
          const lookY = gh.dir.y * r * 0.18;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(
            cx - r * 0.34 + lookX * 0.5,
            cy - r * 0.15 + lookY * 0.5,
            r * 0.26,
            r * 0.34,
            0,
            0,
            Math.PI * 2
          );
          ctx.ellipse(
            cx + r * 0.34 + lookX * 0.5,
            cy - r * 0.15 + lookY * 0.5,
            r * 0.26,
            r * 0.34,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.fillStyle = "#0022cc";
          ctx.beginPath();
          ctx.arc(cx - r * 0.34 + lookX, cy - r * 0.15 + lookY, r * 0.14, 0, Math.PI * 2);
          ctx.arc(cx + r * 0.34 + lookX, cy - r * 0.15 + lookY, r * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Floating Scores & Status Text
      for (const fs of g.floatingScores) {
        ctx.fillStyle = fs.color;
        ctx.font = `${Math.max(8, Math.floor(ts * 0.36))}px "Press Start 2P", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(fs.text, fs.x * ts, fs.y * ts);
      }

      ctx.textAlign = "center";
      if (g.state === "READY") {
        ctx.fillStyle = "#ffff00";
        ctx.font = `${Math.max(10, Math.floor(ts * 0.46))}px "Press Start 2P", monospace`;
        ctx.fillText("READY!", size / 2, ts * 13.7);
      } else if (g.state === "GAME_OVER") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
        ctx.fillRect(ts * 3, ts * 11.8, ts * 15, ts * 5.4);
        ctx.strokeStyle = "#ff0000";
        ctx.lineWidth = 2;
        ctx.strokeRect(ts * 3, ts * 11.8, ts * 15, ts * 5.4);
        ctx.fillStyle = "#ff0000";
        ctx.font = `${Math.max(11, Math.floor(ts * 0.52))}px "Press Start 2P", monospace`;
        ctx.fillText("GAME OVER", size / 2, ts * 14.1);
        ctx.fillStyle = "#ffff00";
        ctx.font = `${Math.max(8, Math.floor(ts * 0.32))}px "Press Start 2P", monospace`;
        ctx.fillText("PRESS RESET / TAP", size / 2, ts * 15.8);
      } else if (g.paused) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(ts * 4, ts * 12.2, ts * 13, ts * 4.6);
        ctx.fillStyle = "#00ffff";
        ctx.font = `${Math.max(10, Math.floor(ts * 0.48))}px "Press Start 2P", monospace`;
        ctx.fillText("PAUSED", size / 2, ts * 14.3);
      }
    };

    const loop = (ts: number) => {
      if (!lastTime) lastTime = ts;
      const dt = Math.min((ts - lastTime) / 1000, 0.05);
      lastTime = ts;

      const g = gameRef.current;
      if (g && gameStartedRef.current && !g.paused && !powerPopupOpenRef.current) {
        g.globalTime += dt;
        update(dt);
      }
      draw();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Keyboard & Touch Swipe Controls (Any movement dismisses Power-Dot Popup & resumes!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (selectedEvent || craftEvent) return;

      const key = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        e.preventDefault();
      }

      if (key === "arrowup" || key === "w") setDirection(DIRS.UP);
      else if (key === "arrowdown" || key === "s") setDirection(DIRS.DOWN);
      else if (key === "arrowleft" || key === "a") setDirection(DIRS.LEFT);
      else if (key === "arrowright" || key === "d") setDirection(DIRS.RIGHT);
      else if (powerPopupOpenRef.current) {
        dismissPowerPopupAndResume();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedEvent, craftEvent, setDirection, dismissPowerPopupAndResume]);

  // Touch swipe on canvas wrapper
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 18 || Math.abs(dy) > 18) {
      if (Math.abs(dx) > Math.abs(dy)) {
        setDirection(dx > 0 ? DIRS.RIGHT : DIRS.LEFT);
      } else {
        setDirection(dy > 0 ? DIRS.DOWN : DIRS.UP);
      }
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const togglePause = () => {
    const g = gameRef.current;
    if (!g) return;
    g.paused = !g.paused;
    setUserPaused(g.paused);
    playSfx("blip");
  };

  const handleCtaClick = useCallback(
    (event: EventItem) => {
      if (event.stateRounds && event.stateRounds.length > 0) {
        playSfx("powerup");
        setCraftEvent(event);
      } else if (event.unstopLink) {
        playSfx("coin");
        window.open(event.unstopLink, "_blank", "noopener,noreferrer");
      } else {
        playSfx("blip");
      }
    },
    [playSfx]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FEST_CONFIG.events.filter((ev) => {
      if (selectedCategory !== "ALL" && ev.category !== selectedCategory) return false;
      if (onlySaved && !state.savedEventIds.includes(ev.id)) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.subtitle.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, onlySaved, state.savedEventIds]);

  // Layout around the centered Pac-Man cabinet:
  // Top Row (4 events) -> Middle Left (2) + Center Game + Middle Right (2) -> Bottom Flex Grid (10 events: 4/3/2/1 per row, leftover centered & slightly wider)
  const topRowEvents = filteredEvents.slice(0, 4);
  const leftEvents = filteredEvents.slice(4, 6);
  const rightEvents = filteredEvents.slice(6, 8);
  const bottomEvents = filteredEvents.slice(8);

  const renderPacManCard = useCallback(
    (ev: EventItem, idx: number) => {
    const hype = EXAGGERATED_EVENT_LINES[ev.id];
    const accent = CATEGORY_GHOST_COLORS[ev.category] ?? "#ffff00";
    const isSaved = state.savedEventIds.includes(ev.id);

    return (
      <div
        key={ev.id}
        className="group relative bg-[#020312]/95 border-2 border-[#2121ff] hover:border-[#ffff00] p-3.5 shadow-[0_0_18px_rgba(33,33,255,0.28),inset_0_0_12px_rgba(33,33,255,0.16)] hover:shadow-[0_0_26px_rgba(255,255,0,0.4)] transition-all flex flex-col justify-between overflow-hidden"
      >
        {/* Classic Pac-Man Header + Animated Ghost */}
        <div>
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#2121ff]/50">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className={state.reducedMotion ? "" : "animate-bounce shrink-0"}>
                <MiniGhostBadge color={accent} />
              </div>
              <span
                className="font-pixel text-[8px] tracking-wider truncate"
                style={{ color: accent }}
              >
                {ev.category.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897] animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897] animate-pulse" />
              <span className="w-2 h-2 rounded-full bg-[#ffff00] animate-ping" />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-pixel text-[10px] sm:text-xs text-[#ffff00] leading-snug min-w-0">
              {ev.title}
            </h3>
            {(ev.unstopLink || ev.stateRounds?.length) && ev.teamFormat && (
              <span className="px-1.5 py-0.5 bg-black/90 border border-[#00ffff]/50 font-vt323 text-sm leading-none text-[#00ffff] whitespace-nowrap shrink-0">
                {ev.teamFormat}
              </span>
            )}
          </div>
          <p className="font-pixel text-[7px] text-[#00ffff] mb-1.5">
            {ev.subtitle}
          </p>
          <p className="font-vt323 text-lg text-[#ffb897] leading-tight mb-2 line-clamp-2">
            {hype?.shortDesc ?? ev.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-vt323 text-base text-white mb-1.5">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#ffb852] shrink-0" />
              <span>{ev.venue}</span>
            </span>
            <span className="text-[#2121ff] select-none">|</span>
            {ev.category === "Workshops & Tech Talk" ||
            ev.category === "Ceremonies" ||
            ev.id === "experience-center" ? (
              <span className="inline-flex items-center gap-1 text-[#ffff00]">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{ev.time || "TBA"}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#ffff00]">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{ev.prize || "TBA"}</span>
              </span>
            )}
            <span className="text-[#2121ff] select-none">|</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#00ffff] shrink-0" />
              <span>{ev.date}</span>
            </span>
          </div>
        </div>

        {/* Continuous Pac-Man Chomp Track */}
        <div className="relative h-4 my-1.5 bg-black/70 border-y border-[#2121ff]/40 overflow-hidden flex items-center justify-around px-2">
          <span className="w-1 h-1 rounded-full bg-[#ffb897]/60" />
          <span className="w-1 h-1 rounded-full bg-[#ffb897]/60" />
          <span className="w-1 h-1 rounded-full bg-[#ffb897]/60" />
          <span className="w-1 h-1 rounded-full bg-[#ffb897]/60" />
          {!state.reducedMotion && (
            <div
              className="absolute left-0 top-1/2 w-3 h-3"
              style={{
                animation: `pacChompSlide ${4.2 + (idx % 3) * 0.8}s linear infinite`,
              }}
            >
              <svg viewBox="0 0 16 16" className="w-full h-full">
                <path d="M8 8 L15 3 A8 8 0 1 0 15 13 Z" fill="#ffff00" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-1.5">
          {ev.stateRounds?.length || ev.unstopLink ? (
            <button
              type="button"
              onClick={() => handleCtaClick(ev)}
              className="flex-1 py-1.5 bg-[#ffff00] hover:bg-[#fde047] text-black font-pixel text-[8px] font-bold border border-white cursor-pointer"
            >
              PLAY / REGISTER
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedEvent(ev)}
              className="flex-1 py-1.5 bg-[#0a0e36] border border-[#2121ff] text-[#ffb897] font-pixel text-[8px] cursor-pointer"
            >
              COMING SOON
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setSelectedEvent(ev);
            }}
            className="px-2 py-1.5 bg-black border border-[#00ffff]/50 hover:border-[#00ffff] text-[#00ffff] font-pixel text-[8px] cursor-pointer"
          >
            INFO
          </button>
          <button
            type="button"
            onClick={() => toggleSavedEvent(ev.id)}
            className={`p-1.5 border cursor-pointer ${
              isSaved
                ? "bg-[#39ff14]/20 border-[#39ff14] text-[#39ff14]"
                : "bg-black border-[#2121ff] text-zinc-300 hover:border-[#ffff00]"
            }`}
            aria-label="Bookmark event"
          >
            <Bookmark className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
    },
    [handleCtaClick, playSfx, state.reducedMotion, state.savedEventIds, toggleSavedEvent]
  );

  const topRowCards = useMemo(
    () => topRowEvents.map((ev, idx) => renderPacManCard(ev, idx)),
    [topRowEvents, renderPacManCard]
  );
  const leftCards = useMemo(
    () => leftEvents.map((ev, idx) => renderPacManCard(ev, idx + 4)),
    [leftEvents, renderPacManCard]
  );
  const rightCards = useMemo(
    () => rightEvents.map((ev, idx) => renderPacManCard(ev, idx + 6)),
    [rightEvents, renderPacManCard]
  );
  const bottomFullCards = useMemo(
    () =>
      bottomEvents
        .slice(0, 8)
        .map((ev, idx) => renderPacManCard(ev, idx + 8)),
    [bottomEvents, renderPacManCard]
  );
  const bottomLastCards = useMemo(
    () =>
      bottomEvents.slice(8).map((ev, idx) => (
        <div
          key={ev.id}
          className="w-[min(420px,36%)] min-w-0 flex [&>*]:w-full [&>*]:min-w-0"
        >
          {renderPacManCard(ev, idx + 16)}
        </div>
      )),
    [bottomEvents, renderPacManCard]
  );
  const allCompactCards = useMemo(
    () =>
      filteredEvents.map((ev, idx) => (
        <div
          key={ev.id}
          className="min-w-0 w-full sm:w-auto sm:basis-[calc((100%-16px)/2)] sm:max-w-[calc((100%-12px)/2)] md:basis-[calc((100%-28px)/3)] md:max-w-[360px] lg:basis-[calc((100%-40px)/4)] lg:max-w-[400px] grow flex"
        >
          <div className="min-w-0 w-full flex [&>*]:w-full [&>*]:min-w-0">
            {renderPacManCard(ev, idx)}
          </div>
        </div>
      )),
    [filteredEvents, renderPacManCard]
  );

  return (
    <div className="min-h-screen bg-transparent text-white pt-20 pb-20 px-3 sm:px-6 relative overflow-x-hidden">
      {/* ANIMATED PAC-MAN & GHOST CHASE (Moving only) */}
      {!state.reducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute bottom-10 left-0 flex items-center gap-6 opacity-25"
            style={{ animation: "pacChompSlide 24s linear infinite reverse" }}
          >
            <MiniGhostBadge color="#2121ff" />
            <MiniGhostBadge color="#2121ff" />
            <svg viewBox="0 0 16 16" className="w-7 h-7 rotate-180">
              <path d="M8 8 L15 3 A8 8 0 1 0 15 13 Z" fill="#ffff00" />
            </svg>
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto relative">
        {/* Pac-Man Arcade Marquee + Search */}
        <div className="text-center max-w-3xl mx-auto mb-5">
          <h1 className="font-pac text-2xl sm:text-4xl text-[#ffff00] tracking-wider mb-1.5 drop-shadow-[0_0_12px_rgba(255,255,0,0.45)]">
            D³ FEST EVENTS
          </h1>
          <p className="font-vt323 text-xl text-[#ffb897] mb-3">
            Eat the <span className="text-[#ffff00]">9 Blinking Big Dots</span> inside the <span className="text-[#00ffff]">D3 FEST</span> maze to pause &amp; reveal exaggerated 2-event spotlights!
          </p>
          <div className="relative w-full max-w-xs mx-auto">
            <Search className="w-3.5 h-3.5 text-[#ffff00] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 18 events..."
              className="w-full bg-black/90 border-2 border-[#2121ff] focus:border-[#ffff00] pl-8 pr-3 py-1.5 text-white font-vt323 text-lg outline-none"
            />
          </div>
        </div>

        {/* CATEGORY & MY QUESTS FILTER BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "ALL", value: "ALL", color: "#ffff00" },
              { label: "CEREMONIES", value: "Ceremonies", color: "#ffb8ff" },
              { label: "WORKSHOPS & TECH TALK", value: "Workshops & Tech Talk", color: "#ffb852" },
              { label: "TECH EVENTS", value: "Tech events", color: "#00ffff" },
              { label: "ROBOTICS (TARS)", value: "Robotics (Tars) events", color: "#ff0000" },
            ].map((cat) => {
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => {
                    playSfx("blip");
                    setSelectedCategory(cat.value);
                  }}
                  style={
                    active
                      ? { backgroundColor: cat.color, color: "#000", borderColor: "#fff" }
                      : { borderColor: `${cat.color}66`, color: cat.color }
                  }
                  className="px-2.5 py-1.5 bg-black border font-pixel text-[8px] font-bold cursor-pointer transition-colors"
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
              target="_blank"
              rel="noreferrer"
              onClick={() => playSfx("blip")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-[#00ffff]/60 hover:border-[#00ffff] text-[#00ffff] font-pixel text-[8px] font-bold"
            >
              <span>BROCHURE</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => {
                playSfx("blip");
                setOnlySaved((v) => !v);
              }}
              className={`px-3 py-1.5 font-pixel text-[8px] font-bold border cursor-pointer ${
                onlySaved
                  ? "bg-[#39ff14] text-black border-white"
                  : "bg-black text-[#39ff14] border-[#39ff14]/60 hover:border-[#39ff14]"
              }`}
            >
              MY QUESTS ({state.savedEventIds.length})
            </button>
          </div>
        </div>

        <div className="flex flex-col">
          {/* ONE ROW OF EVENTS DIRECTLY ABOVE THE GAME (Desktop xl+ only) */}
          {topRowEvents.length > 0 && (
            <div className="hidden xl:grid xl:grid-cols-4 gap-3 mb-6">
              {topRowCards}
            </div>
          )}

          {/* MIDDLE ROW: LEFT EVENTS (2) + CENTERED PAC-MAN + RIGHT EVENTS (2) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center mb-6">
          {/* Left Column (2 Events, Desktop xl+ only) */}
          <div className="hidden xl:grid xl:col-span-3 xl:grid-cols-1 gap-3 xl:order-1">
            {leftCards}
          </div>

          {/* CENTER: Mobile Crazy Launcher Button + Desktop Inline / Mobile Fullscreen Pac-Man Cabinet */}
          <div className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center w-full">
            {!mobileGameOpen && (
              <button
                type="button"
                onClick={() => {
                  playSfx("powerup");
                  setMobileGameOpen(true);
                  startGame();
                }}
                className="xl:hidden group relative w-full max-w-md overflow-hidden bg-gradient-to-r from-[#04061f] via-[#0b1045] to-[#04061f] border-4 border-[#ffff00] p-4 shadow-[0_0_30px_rgba(255,255,0,0.45),6px_6px_0_#2121ff] active:translate-y-0.5 cursor-pointer mb-2"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ffff00 0px, #ffff00 14px, #ff007f 14px, #ff007f 28px, #00ffff 28px, #00ffff 42px)",
                  }}
                />
                <div className="flex items-center justify-between gap-2 sm:gap-3 pt-1">
                  <div className="flex items-center gap-2 sm:gap-3 text-left min-w-0">
                    <svg viewBox="0 0 16 16" className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 drop-shadow-[0_0_8px_rgba(255,255,0,0.8)]">
                      <path d="M8 8 L15 3 A8 8 0 1 0 15 13 Z" fill="#ffff00" />
                    </svg>
                    <div className="min-w-0">
                      <p className="font-pac text-base sm:text-lg text-[#ffff00] tracking-wider leading-none whitespace-nowrap">
                        PLAY D³ PAC-MAN!
                      </p>
                      <p className="font-pixel text-[8px] sm:text-[8.5px] text-[#00ffff] mt-1.5 animate-pulse">
                        EAT 9 POWER DOTS • TAP TO LAUNCH
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <MiniGhostBadge color="#ff0000" />
                    <span className="hidden min-[380px]:inline-flex">
                      <MiniGhostBadge color="#00ffff" />
                    </span>
                  </div>
                </div>
              </button>
            )}

            <div
              className={
                mobileGameOpen
                  ? "fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex flex-col items-center p-2 sm:p-4 overflow-y-auto overflow-x-hidden overscroll-contain touch-none xl:static xl:inset-auto xl:z-auto xl:bg-transparent xl:backdrop-blur-none xl:p-0 xl:w-full xl:overflow-visible xl:touch-auto"
                  : "hidden xl:flex xl:flex-col xl:items-center w-full"
              }
            >
              <div className="my-auto w-full max-w-md xl:max-w-none flex flex-col items-center">
              {mobileGameOpen && (
                <div className="xl:hidden w-full flex items-center justify-between gap-2 mb-1.5 shrink-0">
                  <span className="font-pixel text-[clamp(7.5px,2.4vw,10px)] text-[#00ffff]">
                    SWIPE ANYWHERE TO MOVE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("blip");
                      if (gameRef.current) gameRef.current.paused = true;
                      setUserPaused(true);
                      setMobileGameOpen(false);
                    }}
                    aria-label="Close Pac-Man game"
                    className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-[#ff0000] hover:bg-[#dc2626] text-white border-2 border-white font-pixel text-sm font-bold shadow-[0_0_12px_rgba(255,0,0,0.6)] cursor-pointer shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="w-full flex flex-col items-center gap-[clamp(4px,1dvh,8px)] bg-black/90 border-4 border-[#2121ff] p-2 sm:p-4 rounded-xl shadow-[0_0_50px_rgba(33,33,255,0.45)]">
              {/* Top Arcade Scoreboard */}
              <div className="w-full flex items-center justify-between px-1 font-pixel text-[10px] sm:text-xs">
                <div>
                  <p className="text-white animate-pulse">1UP</p>
                  <p className="text-white">{hudScore === 0 ? "00" : hudScore}</p>
                </div>
                <div className="text-center">
                  <p className="text-[#ff0000]">HIGH SCORE</p>
                  <p className="text-white">{hudHighScore}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#00ffff]">BIG DOTS</p>
                  <p className="text-[#ffb897]">{hudBigDots}/9</p>
                </div>
              </div>

              {/* Stretched Game Screen (Fills column width & fits within one screen) */}
              <div
                ref={wrapperRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onClick={() => {
                  if (powerPopupOpenRef.current) dismissPowerPopupAndResume();
                }}
                className={`relative w-[min(100%,420px,calc(100dvh-11.5rem))] xl:w-[min(100%,540px,58dvh)] aspect-square bg-black border-2 border-[#1a1a40] rounded-lg overflow-hidden ${
                  gameStarted ? "touch-none" : "touch-pan-y"
                }`}
              >
                <canvas
                  ref={canvasRef}
                  className="w-full h-full block"
                  style={{ imageRendering: "pixelated" }}
                />

                {/* START GAME OVERLAY (Game starts ONLY when user clicks START GAME) */}
                {!gameStarted && (
                  <div className="absolute inset-0 z-25 bg-black/80 backdrop-blur-[1px] flex flex-col items-center justify-center p-[clamp(0.5rem,2dvh,1.25rem)] text-center overflow-hidden">
                    <p className="font-pac text-[clamp(1rem,min(5vw,4dvh),1.875rem)] text-[#ffff00] mb-[clamp(0.25rem,1dvh,0.5rem)] leading-tight drop-shadow-[0_0_12px_rgba(255,255,0,0.6)]">
                      D³ PAC-MAN
                    </p>
                    <p className="font-vt323 text-[clamp(0.85rem,min(3.8vw,2.6dvh),1.4rem)] text-[#ffb897] mb-[clamp(0.5rem,1.8dvh,1.25rem)] max-w-xs leading-snug">
                      Eat the 9 Big Power Dots to unlock wild event spotlights! Watch out for Blinky, Pinky, Inky &amp; Clyde!
                    </p>
                    <button
                      type="button"
                      onClick={startGame}
                      className="flex items-center gap-2 px-[clamp(0.9rem,3vw,1.75rem)] py-[clamp(0.45rem,1.4dvh,0.875rem)] bg-[#ffff00] hover:bg-[#fde047] text-black font-pixel text-[clamp(9px,min(2.5vw,1.8dvh),14px)] font-bold border-4 border-white shadow-[0_0_25px_rgba(255,255,0,0.6)] cursor-pointer active:translate-y-0.5"
                    >
                      <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-black shrink-0" />
                      START GAME
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Status Bar: Lives, Cherry, Pause, Reset */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.max(0, hudLives) }).map((_, i) => (
                      <svg key={i} width={16} height={16} viewBox="0 0 24 24">
                        <path
                          d="M12 2 A10 10 0 1 0 20.5 17.2 L12 12 L20.5 6.8 A10 10 0 0 0 12 2 Z"
                          fill="#ffff00"
                        />
                      </svg>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={togglePause}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-[#12123b] border-2 border-[#4848ff] hover:border-[#ffff00] font-pixel text-[8px] cursor-pointer"
                  >
                    {userPaused ? (
                      <Play className="w-3 h-3" />
                    ) : (
                      <Pause className="w-3 h-3" />
                    )}
                    {userPaused ? "RESUME" : "PAUSE"}
                  </button>
                  <button
                    type="button"
                    onClick={resetFullGame}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-[#12123b] border-2 border-[#4848ff] hover:border-[#ffff00] font-pixel text-[8px] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> RESET
                  </button>
                </div>
              </div>

              <p className="font-pixel text-[8px] text-zinc-400 text-center">
                ARROWS / WASD / SWIPE TO PLAY
              </p>
            </div>
            </div>
            </div>
          </div>

          {/* Right Column (2 Events, Desktop xl+ only) */}
          <div className="hidden xl:grid xl:col-span-3 xl:grid-cols-1 gap-3 xl:order-3">
            {rightCards}
          </div>
        </div>
        </div>

        {/* COMPACT (< xl): ALL EVENTS IN UNIFIED RESPONSIVE 1/2/3/4-COLUMN CENTERED FLEX GRID */}
        {filteredEvents.length > 0 && (
          <div className="xl:hidden flex flex-wrap justify-center gap-3 mb-10">
            {allCompactCards}
          </div>
        )}

        {/* DESKTOP (xl+): BOTTOM EVENTS IN GUARANTEED 4 + 4 + 2 CENTERED (SLIGHTLY WIDER 2) */}
        {bottomFullCards.length > 0 && (
          <div className="hidden xl:grid xl:grid-cols-4 gap-3 mb-3">
            {bottomFullCards}
          </div>
        )}
        {bottomLastCards.length > 0 && (
          <div className="hidden xl:flex xl:justify-center gap-3 mb-10">
            {bottomLastCards}
          </div>
        )}

        {/* Next Section Button -> Fest Schedule */}
        <div className="flex justify-center pt-4">
          <Link
            href="/schedule"
            onClick={() => playSfx("powerup")}
            className="px-7 py-4 bg-[#020312] hover:bg-[#0b1033] border-4 border-[#ffff00] text-[#ffff00] font-pixel text-xs sm:text-sm shadow-[0_0_24px_rgba(255,255,0,0.35)] transition-all"
          >
            NEXT: FEST SCHEDULE →
          </Link>
        </div>
      </div>

      {/* CRAZY EXAGGERATED POWER-DOT SPOTLIGHT OVERLAY */}
      {powerPopupEvents && (
        <div
          onClick={() => dismissPowerPopupAndResume()}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          className="fixed inset-0 z-[112] bg-black/85 backdrop-blur-md flex justify-center p-2.5 sm:p-5 overflow-y-auto overflow-x-hidden cursor-pointer"
        >
          <div
            className="my-auto w-full max-w-4xl bg-[#04061f] border-4 border-[#ffff00] p-[clamp(0.75rem,2.4dvh,2rem)] shadow-[0_0_70px_rgba(255,255,0,0.55),0_0_120px_rgba(255,0,127,0.35)] relative overflow-hidden"
          >
            {/* Electric Diagonal Stripes Accent */}
            <div
              className="absolute inset-x-0 top-0 h-1.5 sm:h-2"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #ffff00 0px, #ffff00 16px, #ff007f 16px, #ff007f 32px, #00ffff 32px, #00ffff 48px)",
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-[clamp(0.35rem,1.4dvh,1rem)] pt-1">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-[#ffff00] animate-bounce shrink-0" />
                <span className="font-pac text-[clamp(0.7rem,min(4vw,3dvh),1.5rem)] text-[#ffff00] drop-shadow-[0_0_10px_rgba(255,255,0,0.8)]">
                  POWER PELLET OVERDRIVE!!
                </span>
              </div>
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#ff007f] text-white font-pixel text-[clamp(5.5px,min(2vw,1.2dvh),9px)] border border-white animate-pulse">
                PAUSED // {powerPopupEvents.length} ARENAS
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-[clamp(0.3rem,1.2dvh,1rem)] mb-[clamp(0.35rem,1.4dvh,1.25rem)] ${
                powerPopupEvents.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
              }`}
            >
              {powerPopupEvents.map((ev, idx) => {
                const hype = EXAGGERATED_EVENT_LINES[ev.id];
                const col = hype?.ghostColor ?? "#ffff00";
                return (
                  <div
                    key={ev.id}
                    className="relative bg-black border-2 sm:border-4 p-[clamp(0.5rem,1.6dvh,1.25rem)] flex flex-col justify-between shadow-[4px_4px_0_#000] sm:shadow-[6px_6px_0_#000]"
                    style={{
                      borderColor: col,
                      transform: idx % 2 === 0 ? "rotate(-0.4deg)" : "rotate(0.4deg)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-[clamp(0.15rem,0.7dvh,0.5rem)]">
                        <span
                          className="px-1.5 py-0.5 font-pixel text-[clamp(5.5px,min(2vw,1.2dvh),9px)] text-black font-bold"
                          style={{ backgroundColor: col }}
                        >
                          {ev.category}
                        </span>
                        <MiniGhostBadge color={col} />
                      </div>
                      <h3 className="font-pixel text-[clamp(0.65rem,min(3.2vw,2.1dvh),1.1rem)] text-white mb-[clamp(0.2rem,0.6dvh,0.45rem)]">
                        {ev.title}
                      </h3>
                      <p
                        className="font-pac text-[clamp(0.7rem,min(3.4vw,2.4dvh),1.3rem)] leading-snug mb-[clamp(0.2rem,0.7dvh,0.55rem)]"
                        style={{ color: col }}
                      >
                        {hype?.line ?? ev.subtitle}
                      </p>
                    </div>
                    <p className="font-vt323 text-[clamp(0.85rem,min(4.2vw,2.7dvh),1.45rem)] text-zinc-100 leading-tight border-t border-white/15 pt-[clamp(0.25rem,0.8dvh,0.55rem)] line-clamp-2 sm:line-clamp-none">
                      {hype?.shortDesc ?? ev.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="text-center bg-[#0b1033] border-2 border-[#39ff14] py-[clamp(0.25rem,0.9dvh,0.6rem)] px-3">
              <p className="font-pixel text-[clamp(5.5px,min(2.2vw,1.3dvh),10px)] text-[#39ff14] animate-pulse">
                ▶ TAP / PRESS ANY KEY TO RESUME!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Craft N Code State Qualifier Modal — Pac-Man Maze Theme */}
      {craftEvent && (
        <div
          className="fixed inset-0 z-[125] flex justify-center p-2.5 sm:p-5 bg-black/90 backdrop-blur-md overflow-y-auto overflow-x-hidden"
          onClick={() => setCraftEvent(null)}
        >
          <div
            className="my-auto w-full max-w-xl bg-[#020312] border-4 border-[#2121ff] p-[clamp(0.65rem,2dvh,1.5rem)] shadow-[0_0_55px_rgba(33,33,255,0.55),inset_0_0_24px_rgba(33,33,255,0.2)] relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Pac-Man Pellet Strip */}
            <div className="flex items-center justify-between gap-2 pb-[clamp(0.35rem,1.2dvh,0.75rem)] mb-[clamp(0.45rem,1.4dvh,1rem)] border-b-2 border-[#2121ff]">
              <div className="flex items-center gap-2 min-w-0">
                <MiniGhostBadge color="#00ffff" />
                <div className="min-w-0">
                  <p className="font-pac text-[clamp(0.75rem,min(4vw,2.6dvh),1.25rem)] text-[#ffff00] tracking-wider leading-tight">
                    WARP TUNNEL SELECT
                  </p>
                  <p className="font-pixel text-[clamp(5.5px,min(2vw,1.2dvh),9px)] text-[#00ffff]">
                    CRAFT N CODE &apos;26 {"//"} STATE QUALIFIERS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCraftEvent(null)}
                className="p-1.5 bg-black border-2 border-[#ff0000] hover:bg-[#ff0000]/20 text-[#ff0000] cursor-pointer shrink-0"
                aria-label="Close qualifier modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-[clamp(0.45rem,1.4dvh,1rem)] bg-black border border-[#2121ff]/70 px-3 py-[clamp(0.25rem,0.9dvh,0.5rem)]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffff00] animate-ping shrink-0" />
              <p className="font-vt323 text-[clamp(0.85rem,min(4vw,2.6dvh),1.35rem)] text-[#ffb897] leading-tight">
                READY! Choose your regional Unstop qualifier maze:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[clamp(0.35rem,1.1dvh,0.65rem)]">
              {craftEvent.stateRounds?.map((sr, idx) => {
                const ghostCols = ["#ff0000", "#ffb8ff", "#00ffff", "#ffb852"];
                const col = ghostCols[idx % ghostCols.length];
                return (
                  <a
                    key={sr.state}
                    href={sr.link}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => playSfx("coin")}
                    className="group p-[clamp(0.4rem,1.2dvh,0.75rem)] bg-black border-2 border-[#2121ff] hover:border-[#ffff00] flex items-center justify-between font-pixel text-[clamp(7px,min(2.4vw,1.5dvh),10px)] text-white shadow-[0_0_12px_rgba(33,33,255,0.25)] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: col }}
                      />
                      <span className="group-hover:text-[#ffff00] transition-colors">
                        {sr.state}
                      </span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#00ffff] group-hover:text-[#ffff00]" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Event Info Modal — 1980 Pac-Man Arcade Theme */}
      {selectedEvent && (() => {
        const hype = EXAGGERATED_EVENT_LINES[selectedEvent.id];
        const ghostColor =
          CATEGORY_GHOST_COLORS[selectedEvent.category] ?? hype?.ghostColor ?? "#00ffff";
        return (
          <div
            className="fixed inset-0 z-[115] flex justify-center p-2.5 sm:p-5 bg-black/88 backdrop-blur-md overflow-y-auto overflow-x-hidden"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              className="my-auto w-full max-w-xl bg-[#020312] border-4 border-[#2121ff] p-[clamp(0.6rem,2dvh,1.5rem)] shadow-[0_0_60px_rgba(33,33,255,0.6),inset_0_0_26px_rgba(33,33,255,0.22)] relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Pac-Man Maze Header Bar */}
              <div className="flex items-center justify-between border-b-2 border-[#2121ff] pb-[clamp(0.35rem,1.2dvh,0.75rem)] mb-[clamp(0.4rem,1.4dvh,1rem)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={state.reducedMotion ? "" : "animate-bounce shrink-0"}>
                    <MiniGhostBadge color={ghostColor} />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="font-pixel text-[clamp(7px,min(2.6vw,1.6dvh),12px)] block uppercase truncate"
                      style={{ color: ghostColor }}
                    >
                      {selectedEvent.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {(selectedEvent.unstopLink || selectedEvent.stateRounds?.length) &&
                    selectedEvent.teamFormat && (
                      <span className="px-2 py-0.5 bg-black border border-[#00ffff]/60 font-vt323 text-base sm:text-lg leading-none text-[#00ffff] whitespace-nowrap">
                        {selectedEvent.teamFormat}
                      </span>
                    )}
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffff00] animate-pulse" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="p-1.5 bg-black border-2 border-[#ff0000] hover:bg-[#ff0000]/20 text-[#ff0000] cursor-pointer"
                    aria-label="Close event info modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Event Title & Exaggerated Hype Banner */}
              <h3 className="font-pac text-[clamp(0.95rem,min(5vw,3.4dvh),1.75rem)] text-[#ffff00] mb-1 drop-shadow-[0_0_10px_rgba(255,255,0,0.45)] leading-tight">
                {selectedEvent.title}
              </h3>
              <p className="font-pixel text-[clamp(6.5px,min(2.2vw,1.3dvh),10px)] text-[#ffb8ff] mb-[clamp(0.35rem,1.2dvh,0.75rem)]">
                {selectedEvent.subtitle}
              </p>

              {hype && (
                <div
                  className="mb-[clamp(0.35rem,1.2dvh,0.75rem)] px-[clamp(0.5rem,1.5vw,0.75rem)] py-[clamp(0.25rem,0.9dvh,0.5rem)] bg-black border-2 font-pixel text-[clamp(6px,min(2.2vw,1.3dvh),9.5px)] tracking-wide"
                  style={{ borderColor: ghostColor, color: ghostColor }}
                >
                  ★ {hype.line}
                </div>
              )}

              <p className="font-vt323 text-[clamp(0.85rem,min(4.2vw,2.7dvh),1.35rem)] text-[#ffb897] leading-snug mb-[clamp(0.4rem,1.3dvh,1rem)] bg-black/70 border border-[#2121ff]/60 p-[clamp(0.4rem,1.2dvh,0.75rem)]">
                {selectedEvent.description}
              </p>

              {/* Maze Telemetry Grid: Venue | Prize (or Time for non-competitions) | Date (+ Time for competitions) */}
              <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 bg-black p-[clamp(0.45rem,1.3dvh,0.8rem)] border-2 border-[#2121ff] font-vt323 text-[clamp(1rem,min(4.4vw,2.8dvh),1.4rem)] text-white mb-[clamp(0.4rem,1.3dvh,1rem)]">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#ffb852] shrink-0" />
                  <span>{selectedEvent.venue}</span>
                </div>
                <span className="text-[#2121ff] select-none">|</span>
                {selectedEvent.category === "Workshops & Tech Talk" ||
                selectedEvent.category === "Ceremonies" ||
                selectedEvent.id === "experience-center" ? (
                  <>
                    <div className="flex items-center gap-1.5 text-[#ffff00]">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Time: {selectedEvent.time || "TBA"}</span>
                    </div>
                    <span className="text-[#2121ff] select-none">|</span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#00ffff] shrink-0" />
                      <span>{selectedEvent.date}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-[#ffff00]">
                      <Trophy className="w-4 h-4 shrink-0" />
                      <span>Prize: {selectedEvent.prize || "TBA"}</span>
                    </div>
                    <span className="text-[#2121ff] select-none">|</span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#00ffff] shrink-0" />
                      <span>{selectedEvent.date}</span>
                    </div>
                    <span className="text-[#2121ff] select-none">|</span>
                    <div className="flex items-center gap-1.5 text-[#ffb852]">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>{selectedEvent.time || "TBA"}</span>
                    </div>
                  </>
                )}
              </div>

              {/* What Awaits Pellet List */}
              {selectedEvent.whatAwaits.length > 0 && (
                <div className="mb-[clamp(0.35rem,1.2dvh,1rem)]">
                  <p className="font-pixel text-[clamp(6px,min(2vw,1.2dvh),9px)] text-[#00ffff] mb-[clamp(0.2rem,0.8dvh,0.5rem)]">
                    BONUS FRUITS &amp; POWER-UPS:
                  </p>
                  <ul className="space-y-[clamp(0.15rem,0.6dvh,0.4rem)] font-vt323 text-[clamp(0.8rem,min(4vw,2.5dvh),1.25rem)] text-zinc-100 leading-tight">
                    {selectedEvent.whatAwaits.map((w) => (
                      <li key={w} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#ffff00] shrink-0" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Back-and-forth Pac-Man Chomp Divider */}
              <div className="relative h-4 sm:h-5 mb-[clamp(0.4rem,1.2dvh,1rem)] bg-black border-y border-[#2121ff]/60 overflow-hidden flex items-center justify-around px-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb897]/70" />
                {!state.reducedMotion && (
                  <div
                    className="absolute left-0 top-1/2 w-3.5 h-3.5"
                    style={{ animation: "pacChompSlide 4s linear infinite" }}
                  >
                    <svg viewBox="0 0 16 16" className="w-full h-full">
                      <path d="M8 8 L15 3 A8 8 0 1 0 15 13 Z" fill="#ffff00" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                {selectedEvent.stateRounds?.length || selectedEvent.unstopLink ? (
                  <button
                    type="button"
                    onClick={() => handleCtaClick(selectedEvent)}
                    className="flex-1 px-3 py-[clamp(0.4rem,1.2dvh,0.65rem)] bg-[#ffff00] hover:bg-[#fde047] text-black font-pixel text-[clamp(7px,min(2.3vw,1.4dvh),10px)] font-bold border-2 border-white shadow-[0_0_16px_rgba(255,255,0,0.45)] cursor-pointer"
                  >
                    INSERT COIN // REGISTER ON UNSTOP
                  </button>
                ) : (
                  <span className="flex-1 px-3 py-[clamp(0.4rem,1.2dvh,0.65rem)] bg-black text-[#ffb897] font-pixel text-[clamp(7px,min(2.3vw,1.4dvh),10px)] border-2 border-[#2121ff] text-center flex items-center justify-center gap-1.5">
                    <Lock className="w-3 h-3 text-[#ff0000] shrink-0" /> REGISTRATION OPENING SOON
                  </span>
                )}
                {selectedEvent.rulebookLink && (
                  <a
                    href={selectedEvent.rulebookLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-[clamp(0.4rem,1.2dvh,0.65rem)] bg-black border-2 border-[#00ffff] hover:bg-[#00ffff]/15 text-[#00ffff] font-pixel text-[clamp(7px,min(2.3vw,1.4dvh),10px)] flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" /> RULEBOOK
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* FULL-SCREEN CRAZY VICTORY CELEBRATION */}
      {showVictoryCelebration && (
        <div
          className="fixed inset-0 z-[120] flex justify-center p-2.5 sm:p-6 bg-black/90 backdrop-blur-sm overflow-y-auto overflow-x-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Pac-Man Victory Celebration"
        >
          {/* Full-screen party confetti & paper wrappers canvas */}
          <canvas
            ref={confettiCanvasRef}
            className="pointer-events-none fixed inset-0 z-0"
          />

          {/* Animated neon radial glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40 animate-pulse"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,215,0,0.45), rgba(255,0,127,0.25) 45%, rgba(0,229,255,0.2) 75%, transparent 100%)",
            }}
          />

          {/* CRT scanlines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.8) 2px, rgba(0,0,0,0.8) 4px)",
            }}
          />

          <div className="my-auto relative z-10 w-full max-w-2xl px-2.5 sm:px-6 py-2 text-center flex flex-col items-center gap-[clamp(0.45rem,1.6dvh,1.1rem)] animate-bounce-once">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 border-2 border-[#00E5FF] bg-black/80 px-[clamp(0.5rem,2vw,0.9rem)] py-[clamp(0.25rem,0.8dvh,0.4rem)] font-pixel text-[clamp(6px,min(2.2vw,1.4dvh),11px)] text-[#00E5FF] tracking-widest uppercase shadow-[0_0_20px_rgba(0,229,255,0.45)]">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFD700] animate-bounce shrink-0" />
              <span>ACHIEVEMENT UNLOCKED: MAZE CHAMPION</span>
            </div>

            <h2 className="font-pixel text-[clamp(1.1rem,min(7.5vw,6dvh),3.75rem)] text-[#FFD700] tracking-wider drop-shadow-[0_0_24px_rgba(255,215,0,0.9),4px_4px_0_#000] animate-pulse leading-tight">
              MAZE CLEARED!
            </h2>

            <p className="font-vt323 text-[clamp(0.95rem,min(5vw,3.8dvh),2.25rem)] text-white leading-tight sm:leading-snug drop-shadow-[2px_2px_0_#000] max-w-xl">
              &ldquo;{victoryRoast}&rdquo;
            </p>

            <p className="font-vt323 text-[clamp(0.85rem,min(4.2vw,3dvh),1.65rem)] text-[#00E5FF] drop-shadow-[2px_2px_0_#000] leading-tight">
              Now close the maze and come dominate D³ Fest for real.
            </p>

            <div className="inline-flex items-center gap-2 border-2 border-[#FFD700] bg-black/85 px-[clamp(0.65rem,2vw,1rem)] py-[clamp(0.25rem,0.8dvh,0.4rem)] font-pixel text-[clamp(7.5px,min(2.6vw,1.7dvh),14px)] text-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.5),3px_3px_0_#000]">
              +25 COINS AWARDED
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-center gap-[clamp(0.5rem,2vw,1rem)] pb-1">
              <button
                type="button"
                onClick={() => {
                  setShowVictoryCelebration(false);
                  resetFullGame();
                }}
                className="px-[clamp(0.85rem,3vw,1.5rem)] py-[clamp(0.45rem,1.2dvh,0.75rem)] bg-[#FFD700] hover:bg-[#ffe84d] text-black border-[3px] border-black font-pixel text-[clamp(8px,min(2.6vw,1.6dvh),13px)] shadow-[4px_4px_0_#FF007F] cursor-pointer active:translate-y-0.5"
              >
                PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVictoryCelebration(false);
                  setMobileGameOpen(false);
                  resetFullGame();
                  gameStartedRef.current = false;
                  setGameStarted(false);
                }}
                className="px-[clamp(0.85rem,3vw,1.5rem)] py-[clamp(0.45rem,1.2dvh,0.75rem)] bg-[#12123b]/90 hover:bg-[#1e1e5a] text-[#00E5FF] border-[3px] border-[#00E5FF] font-pixel text-[clamp(8px,min(2.6vw,1.6dvh),13px)] shadow-[4px_4px_0_#000] cursor-pointer active:translate-y-0.5"
              >
                GO TO EVENTS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
