"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { ArrowLeft, ArrowRight, ArrowUp, ExternalLink } from "lucide-react";

const LOGICAL_WIDTH = 384;
const LOGICAL_HEIGHT = 240;
const TILE = 16;
const GROUND_Y = 208; // 2-tile-tall ground (208 + 32 = 240)
const LEVEL_COLS = 115; // Compact World 1-1 (1840px logical)
const FLAG_COL = 110;
const CASTLE_COL = 113;

interface BlockEntity {
  col: number;
  row: number;
  x: number;
  y: number;
  baseY: number;
  type: "question" | "brick" | "used";
  content: "coin" | "mushroom" | "multicoin" | "none";
  coinsLeft: number;
  bumpOffset: number;
}

interface PipeEntity {
  col: number;
  heightTiles: number;
}

interface PitEntity {
  startCol: number;
  endCol: number;
}

interface StairEntity {
  col: number;
  row: number;
}

interface SceneryEntity {
  type: "cloud" | "hill" | "bush";
  x: number;
  y: number;
  size?: number;
  large?: boolean;
  humps?: number;
}

interface EnemyEntity {
  type: "goomba";
  x: number;
  y: number;
  vx: number;
  vy: number;
  squished: boolean;
  squishTimer: number;
  alive: boolean;
}

interface ItemEntity {
  type: "mushroom";
  x: number;
  y: number;
  targetY: number;
  emerging: boolean;
  vx: number;
  vy: number;
  collected: boolean;
}

interface ParticleEntity {
  type: "coin" | "brick";
  x: number;
  y: number;
  vx?: number;
  vy: number;
  timer?: number;
}

interface FloatingScore {
  x: number;
  y: number;
  text: string;
  timer: number;
}

interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "ground" | "block" | "pipe" | "stair";
  ref?: BlockEntity;
}

const AVATAR_HERO_COLORS: Record<
  string,
  { red: string; skin: string; brown: string }
> = {
  mario: { red: "#D82800", skin: "#FC9838", brown: "#6B4400" },
  male: { red: "#ef4444", skin: "#fcd34d", brown: "#2563eb" },
  female: { red: "#ec4899", skin: "#fde68a", brown: "#4f46e5" },
  ninja: { red: "#09090b", skin: "#fde68a", brown: "#ef4444" },
  boxer: { red: "#b45309", skin: "#fbbf24", brown: "#dc2626" },
  spaceman: { red: "#f8fafc", skin: "#bae6fd", brown: "#0284c7" },
};

function createWorldData() {
  const blocks: BlockEntity[] = [];
  const pipes: PipeEntity[] = [];
  const pits: PitEntity[] = [];
  const stairs: StairEntity[] = [];
  const scenery: SceneryEntity[] = [];
  const enemies: EnemyEntity[] = [];

  const addBlock = (
    col: number,
    row: number,
    type: "question" | "brick",
    content: "coin" | "mushroom" | "multicoin" | "none" = "coin"
  ) => {
    blocks.push({
      col,
      row,
      x: col * TILE,
      y: row * TILE,
      baseY: row * TILE,
      type,
      content,
      coinsLeft: content === "multicoin" ? 6 : 1,
      bumpOffset: 0,
    });
  };

  // CLEAN OPENING SCREEN (COLS 0..23): No blocks/pipes/enemies behind Stage 0 Hero!
  // FIRST 1985 WORLD 1-1 CLUSTER STARTS AT COL 25 (appears right after Start Game / scroll)
  addBlock(25, 9, "question", "mushroom");
  addBlock(29, 9, "brick", "none");
  addBlock(30, 9, "question", "coin");
  addBlock(31, 9, "brick", "none");
  addBlock(32, 9, "question", "coin");
  addBlock(33, 9, "brick", "none");
  addBlock(31, 5, "question", "coin");
  pipes.push({ col: 37, heightTiles: 2 });

  enemies.push({
    type: "goomba",
    x: 29 * TILE + 2,
    y: GROUND_Y - 16,
    vx: -0.55,
    vy: 0,
    squished: false,
    squishTimer: 0,
    alive: true,
  });

  // WORLD 1-1 CONTINUATION (COLS 43..115)
  pipes.push({ col: 44, heightTiles: 3 });
  pipes.push({ col: 52, heightTiles: 4 });

  enemies.push(
    { type: "goomba", x: 48 * TILE, y: GROUND_Y - 16, vx: -0.55, vy: 0, squished: false, squishTimer: 0, alive: true },
    { type: "goomba", x: 50 * TILE, y: GROUND_Y - 16, vx: -0.55, vy: 0, squished: false, squishTimer: 0, alive: true }
  );

  pits.push({ startCol: 58, endCol: 59 });

  addBlock(64, 9, "brick", "none");
  addBlock(65, 9, "question", "mushroom");
  addBlock(66, 9, "brick", "none");
  for (let c = 67; c <= 73; c++) {
    addBlock(c, 5, "brick", "none");
  }
  enemies.push(
    { type: "goomba", x: 68 * TILE, y: 5 * TILE - 16, vx: -0.55, vy: 0, squished: false, squishTimer: 0, alive: true },
    { type: "goomba", x: 71 * TILE, y: 5 * TILE - 16, vx: -0.55, vy: 0, squished: false, squishTimer: 0, alive: true }
  );

  pits.push({ startCol: 76, endCol: 78 });

  addBlock(82, 9, "brick", "none");
  addBlock(83, 9, "question", "multicoin");
  addBlock(84, 9, "brick", "none");
  addBlock(83, 5, "question", "coin");

  pipes.push({ col: 88, heightTiles: 2 });
  enemies.push({
    type: "goomba",
    x: 93 * TILE,
    y: GROUND_Y - 16,
    vx: -0.6,
    vy: 0,
    squished: false,
    squishTimer: 0,
    alive: true,
  });

  // Final 5-step Two-Sided Staircase (open to both sides!) + Flagpole at col 110
  for (let step = 0; step < 5; step++) {
    for (let h = 0; h <= step; h++) stairs.push({ col: 98 + step, row: 12 - h });
  }
  for (let step = 0; step < 4; step++) {
    for (let h = 0; h <= 3 - step; h++) stairs.push({ col: 103 + step, row: 12 - h });
  }
  stairs.push({ col: FLAG_COL, row: 12 });

  // Exact opening scenery + repeating World 1-1 scenery
  scenery.push(
    { type: "cloud", x: -10, y: 40, size: 1 },
    { type: "cloud", x: 176, y: 24, size: 1 },
    { type: "cloud", x: 314, y: 40, size: 2 },
    { type: "bush", x: 40, y: GROUND_Y, humps: 3 },
    { type: "hill", x: 116, y: GROUND_Y, large: false },
    { type: "bush", x: 242, y: GROUND_Y, humps: 1 }
  );

  for (let offset = 384; offset < LEVEL_COLS * TILE; offset += 384) {
    scenery.push(
      { type: "hill", x: offset + 16, y: GROUND_Y, large: true },
      { type: "cloud", x: offset + 85, y: 32, size: 1 },
      { type: "bush", x: offset + 140, y: GROUND_Y, humps: 3 },
      { type: "cloud", x: offset + 210, y: 20, size: 3 },
      { type: "hill", x: offset + 250, y: GROUND_Y, large: false },
      { type: "cloud", x: offset + 330, y: 38, size: 2 },
      { type: "bush", x: offset + 350, y: GROUND_Y, humps: 1 }
    );
  }

  return { blocks, pipes, pits, stairs, scenery, enemies };
}

function aabbOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function MarioWorld() {
  const router = useRouter();
  const { state, collectCoin } = usePlayer();
  const { playSfx } = useRetroAudio();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const marioCanvasRef = useRef<HTMLCanvasElement>(null);
  const worldLayerRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef(state.selectedAvatar);
  const reducedMotionRef = useRef(state.reducedMotion);
  const playSfxRef = useRef(playSfx);
  const collectCoinRef = useRef(collectCoin);

  useEffect(() => {
    avatarRef.current = state.selectedAvatar;
  }, [state.selectedAvatar]);
  useEffect(() => {
    reducedMotionRef.current = state.reducedMotion;
  }, [state.reducedMotion]);
  useEffect(() => {
    playSfxRef.current = playSfx;
  }, [playSfx]);
  useEffect(() => {
    collectCoinRef.current = collectCoin;
  }, [collectCoin]);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const targetMs = new Date("2027-02-04T00:00:00+05:30").getTime();
    const updateCountdown = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, mins, secs });
    };
    updateCountdown();
    const id = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(id);
  }, []);

  const [cameraPct, setCameraPct] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [courseCleared, setCourseCleared] = useState(false);

  const worldRef = useRef(createWorldData());
  const keysRef = useRef({
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    run: false,
  });

  const marioRef = useRef({
    x: 42,
    y: GROUND_Y - 16,
    vx: 0,
    vy: 0,
    width: 12,
    height: 16,
    facing: 1 as 1 | -1,
    onGround: true,
    isSuper: false,
    invulnTimer: 0,
    walkFrame: 0,
    winSequence: false,
  });

  const gameRef = useRef({
    cameraX: 0,
    scrollTargetX: 42,
    autopilot: false,
    animTick: 0,
    score: 0,
    coins: 0,
    flagY: 3 * TILE + 8,
    flagTriggered: false,
    blockHitIdCounter: 0,
  });

  const itemsRef = useRef<ItemEntity[]>([]);
  const particlesRef = useRef<ParticleEntity[]>([]);
  const scoresRef = useRef<FloatingScore[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const maxCamX = (LEVEL_COLS + 6) * TILE - LOGICAL_WIDTH;

  const driveScrollBy = useCallback((delta: number) => {
    const m = marioRef.current;
    const g = gameRef.current;
    if (m.winSequence) return;

    // Sync target to Mario if switching from keyboard to scroll
    if (!g.autopilot) {
      g.scrollTargetX = m.x;
    }
    g.autopilot = true;
    const nextTarget = Math.min(
      Math.max(42, g.scrollTargetX + delta * 0.22),
      (LEVEL_COLS + 1) * TILE
    );
    g.scrollTargetX = Math.max(m.x - 110, Math.min(m.x + 110, nextTarget));
  }, []);

  const startGameDirect = useCallback(() => {
    const m = marioRef.current;
    const g = gameRef.current;
    playSfxRef.current("start");
    // Directly move to Stage 1 text part so Stage 0 hero disappears immediately
    m.x = 340;
    m.y = GROUND_Y - m.height;
    m.vx = 1.8;
    m.vy = 0;
    m.facing = 1;
    m.onGround = true;
    g.cameraX = 260;
    g.scrollTargetX = 360;
    g.autopilot = true;
    setActiveStage(1);
    setCameraPct(Math.round((260 / maxCamX) * 100));
  }, [maxCamX]);

  const triggerManualJump = useCallback(() => {
    const m = marioRef.current;
    if (m.onGround && !m.winSequence) {
      m.vy = -5.45;
      m.onGround = false;
      keysRef.current.jump = true;
      playSfxRef.current("jump");
      window.setTimeout(() => {
        keysRef.current.jump = false;
      }, 240);
    }
  }, []);

  // Wheel, Keyboard & Touch listeners
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      driveScrollBy(delta);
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

      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        gameRef.current.autopilot = false;
        keysRef.current.left = true;
      }
      if (e.code === "ArrowRight" || e.code === "KeyD") {
        gameRef.current.autopilot = false;
        keysRef.current.right = true;
      }
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        gameRef.current.autopilot = false;
        if (!keysRef.current.jump) keysRef.current.jumpPressed = true;
        keysRef.current.jump = true;
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyZ") {
        keysRef.current.run = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") keysRef.current.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") keysRef.current.right = false;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        keysRef.current.jump = false;
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyZ") {
        keysRef.current.run = false;
      }
    };

    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overscrollBehavior = "none";
    document.body.style.overscrollBehavior = "none";

    const onTouchStart = (e: TouchEvent) => {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touchStartRef.current) return;
      if (e.cancelable) e.preventDefault();
      const dx = touchStartRef.current.x - e.touches[0].clientX;
      const dy = touchStartRef.current.y - e.touches[0].clientY;
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      driveScrollBy(delta * 2.05);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [driveScrollBy]);

  // Main 60fps 1985 NES Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const marioCanvas = marioCanvasRef.current;
    const mCtx = marioCanvas?.getContext("2d") ?? null;

    let viewW = LOGICAL_WIDTH;
    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        viewW = Math.min(
          LOGICAL_WIDTH,
          Math.max(
            160,
            Math.round(LOGICAL_HEIGHT * (rect.width / rect.height))
          )
        );
      }
      if (canvas.width !== viewW) {
        canvas.width = viewW;
      }
      if (canvas.height !== LOGICAL_HEIGHT) {
        canvas.height = LOGICAL_HEIGHT;
      }
      if (marioCanvas) {
        if (marioCanvas.width !== viewW) marioCanvas.width = viewW;
        if (marioCanvas.height !== LOGICAL_HEIGHT) marioCanvas.height = LOGICAL_HEIGHT;
      }
      if (worldLayerRef.current) {
        worldLayerRef.current.style.setProperty("--view-w", String(viewW));
      }
    };
    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    let rafId = 0;
    let lastReactSync = 0;

    const isPitAtCol = (col: number) =>
      worldRef.current.pits.some((p) => col >= p.startCol && col <= p.endCol);

    const getSolidRectsNear = (x: number, w: number): SolidRect[] => {
      const rects: SolidRect[] = [];
      const minCol = Math.floor((x - 16) / TILE);
      const maxCol = Math.floor((x + w + 16) / TILE);

      for (let c = minCol; c <= maxCol; c++) {
        if (c >= 0 && !isPitAtCol(c)) {
          rects.push({ x: c * TILE, y: GROUND_Y, w: TILE, h: 32, kind: "ground" });
        }
      }
      for (const b of worldRef.current.blocks) {
        if (b.x + TILE >= x - 16 && b.x <= x + w + 16) {
          rects.push({ x: b.x, y: b.baseY, w: TILE, h: TILE, kind: "block", ref: b });
        }
      }
      for (const p of worldRef.current.pipes) {
        const px = p.col * TILE;
        const ph = p.heightTiles * TILE;
        if (px + 32 >= x - 16 && px <= x + w + 16) {
          rects.push({ x: px, y: GROUND_Y - ph, w: 32, h: ph, kind: "pipe" });
        }
      }
      for (const s of worldRef.current.stairs) {
        const sx = s.col * TILE;
        if (sx + TILE >= x - 16 && sx <= x + w + 16) {
          rects.push({ x: sx, y: s.row * TILE, w: TILE, h: TILE, kind: "stair" });
        }
      }
      return rects;
    };

    const hitBlockFromBelow = (block: BlockEntity) => {
      if (block.type === "used") return;
      block.bumpOffset = -5;

      if (block.type === "question") {
        if (block.content === "mushroom") {
          block.type = "used";
          playSfxRef.current("powerup");
          itemsRef.current.push({
            type: "mushroom",
            x: block.x,
            y: block.baseY - 4,
            targetY: block.baseY - 16,
            emerging: true,
            vx: 0.75,
            vy: 0,
            collected: false,
          });
        } else {
          gameRef.current.coins += 1;
          gameRef.current.score += 200;
          const coinIdx = gameRef.current.blockHitIdCounter++;
          collectCoinRef.current(`smb-qblock-${block.col}-${block.row}-${coinIdx}`, 2);
          particlesRef.current.push({
            type: "coin",
            x: block.x + 4,
            y: block.baseY - 16,
            vy: -4.2,
            timer: 24,
          });
          scoresRef.current.push({
            x: block.x,
            y: block.baseY - 18,
            text: "200",
            timer: 40,
          });
          block.coinsLeft -= 1;
          if (block.coinsLeft <= 0) block.type = "used";
        }
      } else if (block.type === "brick" && marioRef.current.isSuper) {
        playSfxRef.current("blip");
        gameRef.current.score += 50;
        const vels = [
          [-1.4, -4.5],
          [1.4, -4.5],
          [-1.0, -2.6],
          [1.0, -2.6],
        ];
        vels.forEach(([vx, vy], i) => {
          particlesRef.current.push({
            type: "brick",
            x: block.x + (i % 2) * 8,
            y: block.baseY + Math.floor(i / 2) * 8,
            vx,
            vy,
          });
        });
        worldRef.current.blocks = worldRef.current.blocks.filter((b) => b !== block);
      } else {
        playSfxRef.current("blip");
      }
    };

    const update = () => {
      const g = gameRef.current;
      const m = marioRef.current;
      const k = keysRef.current;
      g.animTick += 1;

      for (const b of worldRef.current.blocks) {
        if (b.bumpOffset < 0) {
          b.bumpOffset = Math.min(0, b.bumpOffset + 0.8);
        }
      }

      particlesRef.current = particlesRef.current.filter((p) => {
        if (p.type === "coin") {
          p.y += p.vy;
          p.vy += 0.35;
          p.timer = (p.timer ?? 1) - 1;
          return p.timer > 0;
        }
        p.x += p.vx ?? 0;
        p.y += p.vy;
        p.vy += 0.28;
        return p.y < LOGICAL_HEIGHT + 20;
      });

      scoresRef.current = scoresRef.current.filter((fs) => {
        fs.y -= 0.45;
        fs.timer -= 1;
        return fs.timer > 0;
      });

      if (m.winSequence) {
        const wantsBack =
          k.left || (g.autopilot && g.scrollTargetX < m.x - 6);
        if (wantsBack) {
          m.winSequence = false;
        } else if (m.y + m.height < GROUND_Y) {
          m.y += 2.0;
          if (g.flagY < 12 * TILE - 16) g.flagY += 2.0;
          k.jumpPressed = false;
          return;
        } else if (m.x < (CASTLE_COL + 1) * TILE + 8) {
          m.facing = 1;
          m.walkFrame += 0.25;
          m.x += 1.2;
          k.jumpPressed = false;
          return;
        } else {
          m.winSequence = false;
        }
      }

      if (m.invulnTimer > 0) m.invulnTimer -= 1;

      // Direct Keyboard Movement (immediate response, no unwanted auto-moving)
      const maxSpeed = k.run ? 2.6 : 1.9;
      const accel = m.onGround ? 0.45 : 0.25;
      const friction = m.onGround ? 0.52 : 0.08;

      if (k.left || k.right) {
        g.autopilot = false;
      }

      if (g.autopilot) {
        const dx = g.scrollTargetX - m.x;
        if (Math.abs(dx) <= 4) {
          m.vx = 0;
          g.autopilot = false;
        } else {
          m.facing = dx > 0 ? 1 : -1;
          const desiredSpeed = Math.min(2.2, Math.max(1.2, Math.abs(dx) * 0.08));
          m.vx = m.facing * desiredSpeed;

          // Jump ONLY when required (pipe/wall/pit/goomba ahead or '?' block overhead)
          if (m.onGround) {
            const lookDir = m.facing;
            const probeX = m.x + (lookDir > 0 ? m.width + 14 : -14);
            const probeCol = Math.floor(probeX / TILE);
            const hasPitAhead = isPitAtCol(probeCol);

            const solidsAhead = getSolidRectsNear(m.x + lookDir * 22, m.width);
            const wallAhead = solidsAhead.some(
              (r) =>
                r.kind !== "ground" &&
                aabbOverlap(
                  m.x + lookDir * 22,
                  m.y + 2,
                  m.width,
                  m.height - 4,
                  r.x,
                  r.y,
                  r.w,
                  r.h
                )
            );

            const goombaAhead = worldRef.current.enemies.some(
              (e) =>
                e.alive &&
                !e.squished &&
                Math.abs(e.x - (m.x + lookDir * 24)) < 18 &&
                Math.abs(e.y - m.y) < 18
            );

            const qBlockOverhead = worldRef.current.blocks.some(
              (b) =>
                b.type === "question" &&
                Math.abs(b.x - m.x) < 10 &&
                b.baseY < m.y &&
                m.y - b.baseY <= 72
            );

            if (hasPitAhead || wallAhead || goombaAhead || qBlockOverhead) {
              m.vy = -5.65;
              m.onGround = false;
              playSfxRef.current("jump");
            }
          }
        }
      } else if (k.left && !k.right) {
        m.facing = -1;
        m.vx = m.vx > 0 ? m.vx - accel * 2.2 : Math.max(-maxSpeed, m.vx - accel);
      } else if (k.right && !k.left) {
        m.facing = 1;
        m.vx = m.vx < 0 ? m.vx + accel * 2.2 : Math.min(maxSpeed, m.vx + accel);
      } else {
        m.vx = Math.abs(m.vx) <= friction ? 0 : m.vx - Math.sign(m.vx) * friction;
      }

      // Horizontal collision
      const prevX = m.x;
      m.x = Math.max(8, Math.min((LEVEL_COLS + 3) * TILE, m.x + m.vx));
      let solids = getSolidRectsNear(m.x, m.width);
      for (const r of solids) {
        if (aabbOverlap(m.x, m.y, m.width, m.height, r.x, r.y, r.w, r.h)) {
          if (m.vx > 0) {
            m.x = r.x - m.width;
            if (g.autopilot && m.onGround) {
              m.vy = -5.55;
              m.onGround = false;
            } else {
              m.vx = 0;
            }
          } else if (m.vx < 0) {
            m.x = r.x + r.w;
            if (g.autopilot && m.onGround) {
              m.vy = -5.55;
              m.onGround = false;
            } else {
              m.vx = 0;
            }
          }
        }
      }

      // Vertical physics
      if (k.jumpPressed && m.onGround) {
        m.vy = Math.abs(m.vx) > 2.0 ? -5.65 : -5.25;
        m.onGround = false;
        playSfxRef.current("jump");
      }

      // Full NES held-jump arc when autopilot is clearing pipes/stairs/pits
      const gravity = m.vy < 0 && (k.jump || g.autopilot) ? 0.155 : 0.34;
      m.vy = Math.min(5.2, m.vy + gravity);
      m.y += m.vy;
      m.onGround = false;

      solids = getSolidRectsNear(m.x, m.width);
      for (const r of solids) {
        if (aabbOverlap(m.x, m.y, m.width, m.height, r.x, r.y, r.w, r.h)) {
          if (m.vy > 0) {
            m.y = r.y - m.height;
            m.vy = 0;
            m.onGround = true;
          } else if (m.vy < 0) {
            m.y = r.y + r.h;
            m.vy = 0;
            if (r.kind === "block" && r.ref) hitBlockFromBelow(r.ref);
          }
        }
      }

      if (m.onGround && Math.abs(m.vx) > 0.15) {
        m.walkFrame += Math.abs(m.vx) * 0.16;
      } else if (m.onGround) {
        m.walkFrame = 0;
      }

      // Respawn smoothly above nearest safe ground if fallen in pit
      if (m.y > LOGICAL_HEIGHT + 8) {
        m.x = Math.max(42, prevX - 32);
        m.y = 40;
        m.vy = 0;
      }

      // Flagpole win trigger at FLAG_COL (hides banner if player moves back left)
      const flagX = FLAG_COL * TILE + 6;
      if (!g.flagTriggered && m.x + m.width >= flagX) {
        g.flagTriggered = true;
        m.winSequence = true;
        m.x = flagX - m.width + 2;
        m.vx = 0;
        m.vy = 0;
        g.score += 1000;
        collectCoinRef.current("smb-flagpole-clear", 10);
        playSfxRef.current("powerup");
        setCourseCleared(true);
      } else if (g.flagTriggered) {
        if (m.x < (FLAG_COL - 4) * TILE) {
          setCourseCleared(false);
        } else if (m.x + m.width >= flagX) {
          setCourseCleared(true);
        }
      }

      // Bidirectional smooth NES camera
      const activeMaxCam = Math.max(0, (LEVEL_COLS + 6) * TILE - viewW);
      const targetCam = Math.max(0, Math.min(activeMaxCam, m.x - viewW * 0.32));
      g.cameraX += (targetCam - g.cameraX) * 0.14;

      // Update Super Mushrooms
      for (const item of itemsRef.current) {
        if (item.collected) continue;
        if (item.emerging) {
          item.y -= 0.4;
          if (item.y <= item.targetY) {
            item.y = item.targetY;
            item.emerging = false;
          }
          continue;
        }
        item.x += item.vx;
        const iRects = getSolidRectsNear(item.x, 16);
        for (const r of iRects) {
          if (aabbOverlap(item.x, item.y, 16, 16, r.x, r.y, r.w, r.h)) {
            item.x = item.vx > 0 ? r.x - 16 : r.x + r.w;
            item.vx = -item.vx;
          }
        }
        item.vy = Math.min(4.5, item.vy + 0.25);
        item.y += item.vy;
        for (const r of iRects) {
          if (aabbOverlap(item.x, item.y, 16, 16, r.x, r.y, r.w, r.h) && item.vy > 0) {
            item.y = r.y - 16;
            item.vy = 0;
          }
        }
        if (aabbOverlap(m.x, m.y, m.width, m.height, item.x, item.y, 16, 16)) {
          item.collected = true;
          g.score += 1000;
          playSfxRef.current("powerup");
          if (!m.isSuper) {
            m.isSuper = true;
            m.y -= 16;
            m.height = 32;
          }
        }
      }

      // Update Goombas
      for (const e of worldRef.current.enemies) {
        if (!e.alive) continue;
        if (e.squished) {
          e.squishTimer -= 1;
          if (e.squishTimer <= 0) e.alive = false;
          continue;
        }
        if (e.x > g.cameraX + viewW + 48) continue;

        e.x += e.vx;
        const eRects = getSolidRectsNear(e.x, 16);
        for (const r of eRects) {
          if (aabbOverlap(e.x, e.y, 16, 16, r.x, r.y, r.w, r.h)) {
            e.x = e.vx > 0 ? r.x - 16 : r.x + r.w;
            e.vx = -e.vx;
          }
        }
        e.vy = Math.min(4.5, e.vy + 0.25);
        e.y += e.vy;
        for (const r of eRects) {
          if (aabbOverlap(e.x, e.y, 16, 16, r.x, r.y, r.w, r.h) && e.vy > 0) {
            e.y = r.y - 16;
            e.vy = 0;
          }
        }

        if (aabbOverlap(m.x, m.y, m.width, m.height, e.x + 1, e.y + 2, 14, 14)) {
          const mBottom = m.y + m.height;
          if (m.vy > 0 && mBottom - m.vy <= e.y + 10) {
            e.squished = true;
            e.squishTimer = 26;
            m.vy = -3.4;
            g.score += 100;
            collectCoinRef.current(`smb-goomba-${Math.round(e.x)}`, 3);
            scoresRef.current.push({ x: e.x, y: e.y - 4, text: "100", timer: 40 });
            playSfxRef.current("coin");
          } else if (m.invulnTimer === 0 && m.isSuper) {
            m.isSuper = false;
            m.height = 16;
            m.y += 16;
            m.invulnTimer = 80;
            playSfxRef.current("blip");
          }
        }
      }

      k.jumpPressed = false;
    };

    const drawCloud = (x: number, y: number, size = 1) => {
      for (let i = 0; i < size; i++) {
        const px = Math.round(x + i * 24);
        const py = Math.round(y);
        ctx.fillStyle = "#000000";
        ctx.fillRect(px + 6, py - 1, 14, 24);
        ctx.fillRect(px + 2, py + 4, 22, 18);
        ctx.fillRect(px - 1, py + 9, 28, 11);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(px + 7, py, 12, 20);
        ctx.fillRect(px + 3, py + 5, 20, 15);
        ctx.fillRect(px, py + 10, 26, 9);
        ctx.fillStyle = "#3CBCFC";
        ctx.fillRect(px + 2, py + 18, 6, 2);
        ctx.fillRect(px + 10, py + 19, 8, 2);
        ctx.fillRect(px + 20, py + 18, 5, 2);
      }
    };

    const drawHill = (x: number, y: number, large = false) => {
      const w = large ? 80 : 52;
      const h = large ? 36 : 22;
      const px = Math.round(x);
      const py = Math.round(y - h);
      ctx.fillStyle = "#000000";
      for (let row = 0; row < h; row++) {
        const span = Math.min(w, Math.floor((row + 4) * (w / h)));
        const left = px + Math.floor((w - span) / 2);
        ctx.fillRect(left - 1, py + row, span + 2, 1);
      }
      ctx.fillStyle = "#00A800";
      for (let row = 1; row < h; row++) {
        const span = Math.min(w - 2, Math.floor((row + 3) * ((w - 2) / h)));
        const left = px + Math.floor((w - span) / 2);
        ctx.fillRect(left, py + row, span, 1);
      }
      ctx.fillStyle = "#000000";
      ctx.fillRect(px + Math.floor(w * 0.56), py + 7, 2, 4);
      ctx.fillRect(px + Math.floor(w * 0.66), py + 10, 2, 4);
    };

    const drawBush = (x: number, y: number, humps = 1) => {
      for (let i = 0; i < humps; i++) {
        const bx = Math.round(x + i * 20);
        const by = Math.round(y - 16);
        ctx.fillStyle = "#000000";
        ctx.fillRect(bx + 5, by - 1, 14, 17);
        ctx.fillRect(bx + 1, by + 4, 22, 12);
        ctx.fillRect(bx - 1, by + 9, 26, 7);
        ctx.fillStyle = "#80D010";
        ctx.fillRect(bx + 6, by, 12, 16);
        ctx.fillRect(bx + 2, by + 5, 20, 11);
        ctx.fillRect(bx, by + 10, 24, 6);
        ctx.fillStyle = "#B8F818";
        ctx.fillRect(bx + 7, by + 2, 4, 2);
        ctx.fillRect(bx + 3, by + 7, 3, 2);
      }
    };

    const drawGroundTile = (x: number, y: number) => {
      ctx.fillStyle = "#D82800";
      ctx.fillRect(x, y, 16, 16);
      ctx.fillStyle = "#FC9838";
      ctx.fillRect(x, y, 15, 2);
      ctx.fillRect(x, y, 2, 15);
      ctx.fillRect(x + 9, y + 8, 6, 2);
      ctx.fillRect(x + 9, y + 8, 2, 7);
      ctx.fillStyle = "#000000";
      ctx.fillRect(x + 15, y, 1, 16);
      ctx.fillRect(x, y + 15, 16, 1);
      ctx.fillRect(x + 8, y + 7, 8, 1);
      ctx.fillRect(x + 8, y + 7, 1, 9);
      ctx.fillRect(x + 3, y + 11, 5, 1);
      ctx.fillRect(x + 3, y + 11, 1, 4);
    };

    const drawBrickBlock = (x: number, y: number) => {
      ctx.fillStyle = "#D82800";
      ctx.fillRect(x, y, 16, 16);
      ctx.fillStyle = "#FC9838";
      ctx.fillRect(x, y, 16, 1);
      ctx.fillRect(x, y + 8, 16, 1);
      ctx.fillStyle = "#000000";
      ctx.fillRect(x, y + 3, 16, 1);
      ctx.fillRect(x, y + 7, 16, 1);
      ctx.fillRect(x, y + 11, 16, 1);
      ctx.fillRect(x, y + 15, 16, 1);
      ctx.fillRect(x + 7, y, 1, 4);
      ctx.fillRect(x + 15, y, 1, 4);
      ctx.fillRect(x + 3, y + 4, 1, 4);
      ctx.fillRect(x + 11, y + 4, 1, 4);
      ctx.fillRect(x + 7, y + 8, 1, 4);
      ctx.fillRect(x + 15, y + 8, 1, 4);
      ctx.fillRect(x + 3, y + 12, 1, 4);
      ctx.fillRect(x + 11, y + 12, 1, 4);
    };

    const drawQuestionBlock = (x: number, y: number) => {
      const phase = Math.floor(gameRef.current.animTick / 12) % 4;
      const colors = ["#FC9838", "#F8D878", "#C84C0C", "#F8D878"];
      ctx.fillStyle = "#000000";
      ctx.fillRect(x, y, 16, 16);
      ctx.fillStyle = colors[phase];
      ctx.fillRect(x + 1, y + 1, 14, 14);
      ctx.fillStyle = "#FCBCB0";
      ctx.fillRect(x + 1, y + 1, 14, 1);
      ctx.fillRect(x + 1, y + 1, 1, 14);
      ctx.fillStyle = "#000000";
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x + 13, y + 2, 1, 1);
      ctx.fillRect(x + 2, y + 13, 1, 1);
      ctx.fillRect(x + 13, y + 13, 1, 1);
      const drawGlyph = (ox: number, oy: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(x + 5 + ox, y + 3 + oy, 6, 2);
        ctx.fillRect(x + 4 + ox, y + 4 + oy, 2, 2);
        ctx.fillRect(x + 9 + ox, y + 4 + oy, 2, 4);
        ctx.fillRect(x + 7 + ox, y + 7 + oy, 3, 2);
        ctx.fillRect(x + 7 + ox, y + 9 + oy, 2, 1);
        ctx.fillRect(x + 7 + ox, y + 11 + oy, 2, 2);
      };
      drawGlyph(1, 1, "#000000");
      drawGlyph(0, 0, "#7C2C00");
    };

    const drawPipe = (px: number, heightTiles: number) => {
      const totalH = heightTiles * TILE;
      const topY = GROUND_Y - totalH;
      const bodyX = px + 2;
      const bodyW = 28;
      const bodyY = topY + 16;
      const bodyH = totalH - 16;
      if (bodyH > 0) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
        ctx.fillStyle = "#00A800";
        ctx.fillRect(bodyX + 1, bodyY, bodyW - 2, bodyH);
        ctx.fillStyle = "#80D010";
        ctx.fillRect(bodyX + 3, bodyY, 4, bodyH);
        ctx.fillRect(bodyX + 9, bodyY, 2, bodyH);
        ctx.fillStyle = "#005800";
        ctx.fillRect(bodyX + 20, bodyY, 3, bodyH);
        ctx.fillRect(bodyX + 24, bodyY, 3, bodyH);
      }
      ctx.fillStyle = "#000000";
      ctx.fillRect(px, topY, 32, 16);
      ctx.fillStyle = "#00A800";
      ctx.fillRect(px + 1, topY + 1, 30, 14);
      ctx.fillStyle = "#80D010";
      ctx.fillRect(px + 2, topY + 2, 5, 12);
      ctx.fillRect(px + 9, topY + 2, 2, 12);
      ctx.fillStyle = "#005800";
      ctx.fillRect(px + 22, topY + 2, 4, 12);
      ctx.fillRect(px + 27, topY + 2, 4, 12);
    };

    const render = () => {
      const g = gameRef.current;
      const m = marioRef.current;

      ctx.fillStyle = "#5C94FC";
      ctx.fillRect(0, 0, viewW, LOGICAL_HEIGHT);

      ctx.save();
      ctx.translate(-Math.round(g.cameraX), 0);

      for (const s of worldRef.current.scenery) {
        if (s.x + 100 < g.cameraX || s.x - 40 > g.cameraX + viewW) continue;
        if (s.type === "cloud") drawCloud(s.x, s.y, s.size);
        else if (s.type === "hill") drawHill(s.x, s.y, s.large);
        else drawBush(s.x, s.y, s.humps);
      }

      // Flagpole + End Castle
      const fx = FLAG_COL * TILE + 6;
      ctx.fillStyle = "#80D010";
      ctx.fillRect(fx + 1, 3 * TILE, 2, 9 * TILE);
      ctx.fillStyle = "#000000";
      ctx.fillRect(fx - 2, 3 * TILE - 6, 8, 8);
      ctx.fillStyle = "#80D010";
      ctx.fillRect(fx - 1, 3 * TILE - 5, 6, 6);
      const fy = Math.round(g.flagY);
      ctx.fillStyle = "#000000";
      ctx.fillRect(fx - 14, fy, 15, 12);
      ctx.fillStyle = "#80D010";
      ctx.fillRect(fx - 13, fy + 1, 13, 10);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(fx - 7, fy + 4, 4, 4);

      const cx = CASTLE_COL * TILE;
      const cy = GROUND_Y - 80;
      ctx.fillStyle = "#D82800";
      ctx.fillRect(cx + 8, cy + 32, 64, 48);
      ctx.fillRect(cx + 20, cy + 8, 40, 24);
      for (let i = 0; i < 5; i++) ctx.fillRect(cx + 8 + i * 14, cy + 26, 8, 6);
      for (let i = 0; i < 3; i++) ctx.fillRect(cx + 20 + i * 16, cy + 2, 8, 6);
      ctx.fillStyle = "#000000";
      ctx.fillRect(cx + 32, cy + 56, 16, 24);
      ctx.fillRect(cx + 34, cy + 52, 12, 4);

      const startCol = Math.max(0, Math.floor(g.cameraX / TILE) - 1);
      const endCol = Math.min(
        LEVEL_COLS + 12,
        Math.ceil((g.cameraX + viewW) / TILE) + 1
      );
      for (let c = startCol; c <= endCol; c++) {
        if (!isPitAtCol(c)) {
          drawGroundTile(c * TILE, GROUND_Y);
          drawGroundTile(c * TILE, GROUND_Y + 16);
        }
      }

      for (const s of worldRef.current.stairs) {
        if (s.col >= startCol && s.col <= endCol) {
          const sx = s.col * TILE;
          const sy = s.row * TILE;
          ctx.fillStyle = "#000000";
          ctx.fillRect(sx, sy, 16, 16);
          ctx.fillStyle = "#D82800";
          ctx.fillRect(sx + 1, sy + 1, 14, 14);
          ctx.fillStyle = "#FC9838";
          ctx.fillRect(sx + 1, sy + 1, 14, 2);
          ctx.fillRect(sx + 1, sy + 1, 2, 14);
          ctx.fillStyle = "#000000";
          ctx.fillRect(sx + 4, sy + 4, 8, 8);
          ctx.fillStyle = "#D82800";
          ctx.fillRect(sx + 5, sy + 5, 6, 6);
        }
      }

      for (const item of itemsRef.current) {
        if (!item.collected) {
          const ix = Math.round(item.x);
          const iy = Math.round(item.y);
          ctx.fillStyle = "#000000";
          ctx.fillRect(ix + 4, iy, 8, 2);
          ctx.fillRect(ix + 2, iy + 2, 12, 2);
          ctx.fillRect(ix + 1, iy + 4, 14, 7);
          ctx.fillStyle = "#D82800";
          ctx.fillRect(ix + 5, iy + 1, 6, 2);
          ctx.fillRect(ix + 3, iy + 3, 10, 2);
          ctx.fillRect(ix + 2, iy + 5, 12, 5);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(ix + 6, iy + 2, 4, 3);
          ctx.fillRect(ix + 2, iy + 6, 3, 3);
          ctx.fillRect(ix + 11, iy + 6, 3, 3);
          ctx.fillStyle = "#000000";
          ctx.fillRect(ix + 4, iy + 11, 8, 5);
          ctx.fillStyle = "#FCBCB0";
          ctx.fillRect(ix + 5, iy + 11, 6, 4);
        }
      }

      for (const b of worldRef.current.blocks) {
        if (b.col < startCol || b.col > endCol) continue;
        const dy = Math.round(b.baseY + b.bumpOffset);
        if (b.type === "question") drawQuestionBlock(b.x, dy);
        else if (b.type === "brick") drawBrickBlock(b.x, dy);
        else {
          ctx.fillStyle = "#000000";
          ctx.fillRect(b.x, dy, 16, 16);
          ctx.fillStyle = "#9C4A00";
          ctx.fillRect(b.x + 1, dy + 1, 14, 14);
        }
      }

      for (const p of worldRef.current.pipes) {
        if (p.col + 2 >= startCol && p.col <= endCol) {
          drawPipe(p.col * TILE, p.heightTiles);
        }
      }

      for (const e of worldRef.current.enemies) {
        if (!e.alive || e.x + 20 < g.cameraX || e.x - 20 > g.cameraX + viewW) {
          continue;
        }
        const ex = Math.round(e.x);
        const ey = Math.round(e.y);
        if (e.squished) {
          ctx.fillStyle = "#000000";
          ctx.fillRect(ex + 1, ey + 10, 14, 6);
          ctx.fillStyle = "#C84C0C";
          ctx.fillRect(ex + 2, ey + 11, 12, 3);
          ctx.fillStyle = "#FCBCB0";
          ctx.fillRect(ex + 4, ey + 14, 8, 2);
        } else {
          const step = Math.floor(g.animTick / 10) % 2;
          ctx.fillStyle = "#000000";
          ctx.fillRect(ex + 5, ey, 6, 2);
          ctx.fillRect(ex + 3, ey + 2, 10, 2);
          ctx.fillRect(ex + 1, ey + 4, 14, 6);
          ctx.fillStyle = "#C84C0C";
          ctx.fillRect(ex + 6, ey + 1, 4, 2);
          ctx.fillRect(ex + 4, ey + 3, 8, 2);
          ctx.fillRect(ex + 2, ey + 5, 12, 4);
          ctx.fillStyle = "#000000";
          ctx.fillRect(ex + 4, ey + 4, 2, 1);
          ctx.fillRect(ex + 10, ey + 4, 2, 1);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(ex + 4, ey + 5, 2, 3);
          ctx.fillRect(ex + 10, ey + 5, 2, 3);
          ctx.fillStyle = "#000000";
          ctx.fillRect(ex + 5, ey + 6, 1, 2);
          ctx.fillRect(ex + 10, ey + 6, 1, 2);
          ctx.fillStyle = "#FCBCB0";
          ctx.fillRect(ex + 5, ey + 10, 6, 3);
          ctx.fillStyle = "#000000";
          ctx.fillRect(ex + 2, ey + (step === 0 ? 13 : 12), 5, 3);
          ctx.fillRect(ex + 9, ey + (step === 0 ? 12 : 13), 5, 3);
        }
      }

      for (const p of particlesRef.current) {
        if (p.type === "coin") {
          ctx.fillStyle = "#000000";
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 8, 12);
          ctx.fillStyle = "#FC9838";
          ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 6, 10);
          ctx.fillStyle = "#F8D878";
          ctx.fillRect(Math.round(p.x) + 3, Math.round(p.y) + 2, 2, 8);
        } else {
          ctx.fillStyle = "#000000";
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 7, 7);
          ctx.fillStyle = "#D82800";
          ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 5, 5);
        }
      }

      // Draw Mario (or chosen character palette)
      const heroCtx = mCtx ?? ctx;
      if (mCtx && marioCanvas) {
        mCtx.clearRect(0, 0, marioCanvas.width, marioCanvas.height);
        mCtx.save();
        mCtx.translate(-Math.round(g.cameraX), 0);
      }
      {
        const pal = AVATAR_HERO_COLORS[avatarRef.current] ?? AVATAR_HERO_COLORS.mario;
        const mx = Math.round(m.x) - 2;
        const my = Math.round(m.y);
        heroCtx.save();
        heroCtx.globalAlpha =
          m.invulnTimer > 0 && Math.floor(m.invulnTimer / 4) % 2 === 0 ? 0.35 : 1;
        if (m.facing === -1) {
          heroCtx.translate(mx + 16, my);
          heroCtx.scale(-1, 1);
        } else {
          heroCtx.translate(mx, my);
        }

        if (!m.isSuper) {
          heroCtx.fillStyle = pal.red;
          heroCtx.fillRect(4, 0, 7, 2);
          heroCtx.fillRect(3, 2, 11, 2);
          heroCtx.fillStyle = pal.brown;
          heroCtx.fillRect(3, 4, 4, 4);
          heroCtx.fillStyle = pal.skin;
          heroCtx.fillRect(6, 4, 7, 5);
          heroCtx.fillRect(11, 6, 3, 2);
          heroCtx.fillStyle = "#000000";
          heroCtx.fillRect(9, 4, 1, 2);
          heroCtx.fillRect(9, 7, 4, 1);
          if (pal.red === "#09090b") {
            heroCtx.fillStyle = "#09090b";
            heroCtx.fillRect(6, 6, 8, 3);
          }
          heroCtx.fillStyle = pal.red;
          heroCtx.fillRect(3, 9, 9, 4);
          heroCtx.fillStyle = pal.brown;
          heroCtx.fillRect(5, 9, 2, 4);
          heroCtx.fillRect(8, 9, 2, 4);
          heroCtx.fillRect(4, 12, 8, 2);
          heroCtx.fillStyle = "#F8D878";
          heroCtx.fillRect(6, 11, 1, 1);
          heroCtx.fillRect(9, 11, 1, 1);
          heroCtx.fillStyle = pal.skin;
          heroCtx.fillRect(2, 10, 2, 2);
          heroCtx.fillRect(12, 10, 2, 2);
          heroCtx.fillStyle = pal.brown;
          const frame = Math.floor(m.walkFrame) % 3;
          if (!m.onGround) {
            heroCtx.fillRect(2, 13, 4, 3);
            heroCtx.fillRect(10, 12, 4, 3);
          } else if (frame === 1) {
            heroCtx.fillRect(2, 14, 4, 2);
            heroCtx.fillRect(10, 14, 4, 2);
          } else {
            heroCtx.fillRect(3, 14, 4, 2);
            heroCtx.fillRect(9, 14, 4, 2);
          }
        } else {
          heroCtx.fillStyle = pal.red;
          heroCtx.fillRect(4, 0, 8, 3);
          heroCtx.fillRect(3, 3, 12, 2);
          heroCtx.fillStyle = pal.brown;
          heroCtx.fillRect(3, 5, 4, 6);
          heroCtx.fillStyle = pal.skin;
          heroCtx.fillRect(6, 5, 8, 8);
          heroCtx.fillRect(12, 8, 3, 3);
          heroCtx.fillStyle = "#000000";
          heroCtx.fillRect(10, 6, 1, 3);
          heroCtx.fillRect(10, 10, 4, 2);
          if (pal.red === "#09090b") {
            heroCtx.fillStyle = "#09090b";
            heroCtx.fillRect(6, 9, 9, 4);
          }
          heroCtx.fillStyle = pal.red;
          heroCtx.fillRect(2, 13, 12, 8);
          heroCtx.fillStyle = pal.brown;
          heroCtx.fillRect(5, 13, 2, 9);
          heroCtx.fillRect(9, 13, 2, 9);
          heroCtx.fillRect(4, 20, 8, 6);
          heroCtx.fillStyle = "#F8D878";
          heroCtx.fillRect(6, 17, 1, 2);
          heroCtx.fillRect(9, 17, 1, 2);
          heroCtx.fillStyle = pal.skin;
          heroCtx.fillRect(1, 16, 2, 4);
          heroCtx.fillRect(13, 16, 2, 4);
          heroCtx.fillStyle = pal.brown;
          heroCtx.fillRect(2, 26, 5, 6);
          heroCtx.fillRect(9, 26, 5, 6);
        }
        heroCtx.restore();
      if (mCtx) mCtx.restore();
      }

      ctx.font = '7px "Press Start 2P", monospace';
      for (const fs of scoresRef.current) {
        ctx.fillStyle = "#000000";
        ctx.fillText(fs.text, Math.round(fs.x) + 1, Math.round(fs.y) + 1);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(fs.text, Math.round(fs.x), Math.round(fs.y));
      }

      ctx.restore();
    };

    const tick = () => {
      if (!reducedMotionRef.current) {
        update();
      }
      render();

      if (worldLayerRef.current) {
        const pct = (gameRef.current.cameraX / viewW) * 100;
        worldLayerRef.current.style.setProperty("--view-w", String(viewW));
        worldLayerRef.current.style.transform = `translate3d(-${pct}%, 0, 0)`;
      }

      const now = performance.now();
      if (now - lastReactSync > 120) {
        lastReactSync = now;
        const g = gameRef.current;
        const cx = g.cameraX;
        const nextStage =
          cx < 200 ? 0 : cx < 560 ? 1 : cx < 920 ? 2 : cx < 1260 ? 3 : 4;
        setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
        const activeMaxCam = Math.max(1, (LEVEL_COLS + 6) * TILE - viewW);
        const nextPct = Math.min(100, Math.round((cx / activeMaxCam) * 100));
        setCameraPct((prev) => (prev === nextPct ? prev : nextPct));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [maxCamX]);

  // activeStage (0..4) is synced only when crossing milestone thresholds

  return (
    <div className="relative h-dvh w-full overflow-hidden overscroll-none touch-none bg-[#5C94FC] pt-14 sm:pt-16 select-none">
      {/* FULL-BLEED PIXELATED 1985 SUPER MARIO BROS WORLD 1-1 CANVAS */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ imageRendering: "pixelated" }}
      />

      {/* TOP-LAYER MARIO CANVAS (Renders Mario above all blocks & sky texts) */}
      <canvas
        ref={marioCanvasRef}
        className="pointer-events-none absolute inset-x-0 top-14 sm:top-16 w-full h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] z-30 block"
        style={{ imageRendering: "pixelated" }}
      />

      {/* STAGE 0 OPENING HERO (Disappears immediately when Start Game clicked or scrolled past) */}
      {activeStage === 0 && (
        <section className="fixed inset-x-0 top-[clamp(2.75rem,7dvh,4rem)] bottom-[clamp(2.5rem,7dvh,4rem)] z-20 px-2.5 sm:px-6 flex justify-center text-center pointer-events-none overflow-y-auto overflow-x-hidden">
          <div className="my-auto w-full max-w-5xl mx-auto pointer-events-auto flex flex-col items-center">
            <div className="relative w-[clamp(90px,min(76vw,52dvh),580px)] sm:w-[clamp(140px,min(58vw,64dvh),620px)] 2xl:w-[clamp(260px,min(55vw,66dvh),680px)] h-[clamp(28px,21dvh,210px)] mx-auto mb-[clamp(2px,1dvh,10px)] drop-shadow-[0_6px_0_rgba(0,0,0,0.7)]">
              <Image
                src="/assets/logo.png"
                alt="D³ FEST '26"
                fill
                priority
                className="object-contain"
              />
            </div>

            <h1 className="font-mario text-[clamp(0.5rem,min(4.8vw,4dvh),2.5rem)] text-[#ffe600] drop-shadow-[4px_4px_0_#000] mb-[clamp(2px,1dvh,10px)] leading-tight">
              {FEST_CONFIG.motto}
            </h1>

            <div className="inline-block bg-[#070b1e]/85 border-2 border-black px-[clamp(6px,2vw,20px)] py-[clamp(1px,0.7dvh,7px)] mb-[clamp(3px,1.5dvh,14px)] shadow-[4px_4px_0_#000]">
              <p className="font-vt323 text-[clamp(0.6rem,min(5vw,4dvh),2rem)] text-[#ffe600] leading-tight">
                DATES: 4-7 FEB 2027 • {FEST_CONFIG.stats.days.toUpperCase()} NON-STOP
              </p>
            </div>

            {/* CRAZY ARCADE COUNTDOWN TO 4 FEB 2027 */}
            <div className="mb-[clamp(3px,1.6dvh,18px)] flex items-center justify-center gap-[clamp(3px,1vw,14px)]">
              {[
                { label: "DAYS", value: countdown.days, accent: "#ffe600" },
                { label: "HRS", value: countdown.hours, accent: "#00e5ff" },
                { label: "MIN", value: countdown.mins, accent: "#ff55a3" },
                { label: "SEC", value: countdown.secs, accent: "#4ade80", pulse: true },
              ].map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  <div
                    className="relative min-w-[clamp(26px,min(12vw,9dvh),86px)] bg-[#070b1e]/95 border-[2px] sm:border-[3px] border-black px-[clamp(4px,1.4vw,16px)] py-[clamp(2px,0.8dvh,10px)] shadow-[3px_3px_0_#000] sm:shadow-[4px_4px_0_#000]"
                    style={{ borderTopColor: unit.accent, borderTopWidth: "clamp(2px, 0.5dvh, 4px)" }}
                  >
                    <div
                      className={`font-pixel text-[clamp(0.5rem,min(4vw,3.4dvh),1.9rem)] leading-none drop-shadow-[2px_2px_0_#000] ${
                        unit.pulse ? "animate-pulse" : ""
                      }`}
                      style={{ color: unit.accent }}
                    >
                      {String(unit.value).padStart(2, "0")}
                    </div>
                    <div className="mt-[clamp(1px,0.4dvh,5px)] font-pixel text-[clamp(4px,min(1.8vw,1.2dvh),10px)] text-zinc-300 tracking-wider">
                      {unit.label}
                    </div>
                  </div>
                  {idx < 3 && (
                    <span className="font-pixel text-[clamp(7px,min(2.5vw,2.2dvh),18px)] text-[#ffe600] animate-pulse drop-shadow-[2px_2px_0_#000]">
                      :
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="flex flex-col items-center gap-[clamp(3px,1.2dvh,14px)] pb-1.5">
              <div className="flex flex-wrap items-center justify-center gap-[clamp(6px,1.8vw,16px)]">
                <Link
                  href="/events"
                  onClick={() => playSfx("blip")}
                  className="px-[clamp(8px,2.5vw,28px)] py-[clamp(3px,1dvh,11px)] rounded-full bg-[#ef4444] hover:bg-[#dc2626] text-white font-pixel text-[clamp(6px,min(2.4vw,1.8dvh),14px)] font-bold border-[2px] sm:border-4 border-black shadow-[0_4px_0_#000] sm:shadow-[0_5px_0_#000]"
                >
                  EXPLORE EVENTS
                </Link>
                <Link
                  href="/schedule"
                  onClick={() => playSfx("blip")}
                  className="px-[clamp(8px,2.5vw,28px)] py-[clamp(3px,1dvh,11px)] rounded-full bg-[#4ade80] hover:bg-[#22c55e] text-black font-pixel text-[clamp(6px,min(2.4vw,1.8dvh),14px)] font-bold border-[2px] sm:border-4 border-black shadow-[0_4px_0_#000] sm:shadow-[0_5px_0_#000]"
                >
                  FEST SCHEDULE
                </Link>
              </div>

              <button
                type="button"
                onClick={startGameDirect}
                className="px-[clamp(14px,4.5vw,48px)] py-[clamp(3px,1.2dvh,13px)] rounded-full bg-[#facc15] hover:bg-[#fde047] text-black font-pixel text-[clamp(7px,min(3vw,2.3dvh),18px)] font-bold border-[2px] sm:border-4 border-black shadow-[0_4px_0_#000] sm:shadow-[0_6px_0_#000] cursor-pointer active:translate-y-0.5"
              >
                Start Game
              </button>
            </div>
          </div>
        </section>
      )}

      {/* WORLD-SPACE SKY-WRITTEN STAGES (Move 1:1 with the map in open sky, staggered naturally) */}
      {cameraPct < 98 && !courseCleared && (
        <div className="pointer-events-none absolute inset-x-0 top-14 sm:top-16 bottom-0 z-10 overflow-hidden">
          <div
            ref={worldLayerRef}
            className="relative w-full h-full will-change-transform"
          >
            {/* STAGE 1: 2025 BENCHMARK HIGHLIGHTS — [557..693], off-screen at start, below clouds (y<=61) */}
            <section
              style={{
                left: "calc(625 / var(--view-w, 384) * 100%)",
                width: "calc(136 / var(--view-w, 384) * 100%)",
              }}
              className="absolute top-[20%] sm:top-[28%] -translate-x-1/2 px-2 text-center pointer-events-none"
            >
              <div className="pointer-events-auto pb-2">
                <p className="font-pixel text-[clamp(0.45rem,min(2.5vw,1.6dvh),0.72rem)] tracking-widest text-[#ffe600] [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.85)] mb-[clamp(2px,0.6dvh,4px)]">
                  2025 BENCHMARK HIGHLIGHTS
                </p>
                <h2 className="font-mario text-[clamp(0.65rem,min(4.8vw,3.8dvh),1.65rem)] leading-snug text-white [-webkit-text-stroke:1px_#000] drop-shadow-[3px_3px_0_rgba(0,0,0,0.85)] mb-[clamp(4px,1.2dvh,10px)]">
                  EAST INDIA&apos;S BIGGEST TECHFEST
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-[clamp(8px,min(3vw,2.2dvh),28px)]">
                  {[
                    { val: FEST_CONFIG.stats.participants, lbl: "PARTICIPANTS" },
                    { val: "1.9L+", lbl: "PRIZE POOL" },
                    { val: "17+", lbl: "ARENAS" },
                  ].map((s) => (
                    <div key={s.lbl} className="px-1">
                      <p className="font-pixel text-[clamp(0.65rem,min(4.5vw,3.4dvh),1.4rem)] text-[#ffe600] [-webkit-text-stroke:0.75px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.9)]">
                        {s.val}
                      </p>
                      <p className="font-vt323 text-[clamp(0.75rem,min(4.2vw,3dvh),1.25rem)] text-white tracking-wider [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.85)] leading-none mt-0.5">
                        {s.lbl}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* STAGE 2: FEATURED ARENAS — [852..1008], below clouds (y<=55), zero blocks */}
            <section
              style={{
                left: "calc(930 / var(--view-w, 384) * 100%)",
                width: "calc(156 / var(--view-w, 384) * 100%)",
              }}
              className="absolute top-[20%] sm:top-[28%] -translate-x-1/2 px-2 text-center pointer-events-none"
            >
              <div className="pointer-events-auto pb-2">
                <p className="font-pixel text-[clamp(0.45rem,min(2.5vw,1.6dvh),0.72rem)] tracking-widest text-[#ffe600] [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.85)] mb-[clamp(2px,0.6dvh,4px)]">
                  FEATURED ARENAS
                </p>
                <h2 className="font-mario text-[clamp(0.65rem,min(4.6vw,3.6dvh),1.55rem)] leading-snug text-white [-webkit-text-stroke:1px_#000] drop-shadow-[3px_3px_0_rgba(0,0,0,0.85)] mb-[clamp(4px,1.2dvh,12px)]">
                  CRAFT N CODE &apos;26 • CODE KOMBAT • BOT BOWL
                </h2>
                <div className="flex flex-wrap justify-center gap-[clamp(6px,1.5vw,12px)]">
                  <Link
                    href="/events"
                    className="px-[clamp(10px,2.5vw,20px)] py-[clamp(4px,0.9dvh,8px)] rounded-full bg-[#ffe600] hover:bg-[#fde047] text-black font-pixel text-[clamp(6.5px,min(2.3vw,1.5dvh),10px)] font-bold border-2 border-black shadow-[0_4px_0_#000] transition-transform active:translate-y-0.5"
                  >
                    VIEW ALL 17 EVENTS →
                  </Link>
                  <a
                    href="https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-[clamp(10px,2.5vw,20px)] py-[clamp(4px,0.9dvh,8px)] rounded-full bg-white hover:bg-zinc-100 text-black font-pixel text-[clamp(6.5px,min(2.3vw,1.5dvh),10px)] font-bold border-2 border-black shadow-[0_4px_0_#000] transition-transform active:translate-y-0.5"
                  >
                    BROCHURE <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </a>
                </div>
              </div>
            </section>

            {/* STAGE 3: 4 DAYS OF ARCADE ENGINEERING — [1190..1322], strictly between col 73 (1184) and col 83 (1328) */}
            <section
              style={{
                left: "calc(1256 / var(--view-w, 384) * 100%)",
                width: "calc(132 / var(--view-w, 384) * 100%)",
              }}
              className="absolute top-[20%] sm:top-[28%] -translate-x-1/2 px-2 text-center pointer-events-none"
            >
              <div className="pointer-events-auto pb-2">
                <p className="font-pixel text-[clamp(0.45rem,min(2.5vw,1.6dvh),0.72rem)] tracking-widest text-[#ffe600] [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.85)] mb-[clamp(2px,0.6dvh,4px)]">
                  4 DAYS OF ARCADE ENGINEERING
                </p>
                <h2 className="font-mario text-[clamp(0.65rem,min(4.4vw,3.4dvh),1.45rem)] leading-snug text-white [-webkit-text-stroke:1px_#000] drop-shadow-[3px_3px_0_rgba(0,0,0,0.85)] mb-[clamp(4px,1.2dvh,12px)]">
                  HACKATHONS • ROBOTICS • MERCH • SPONSORS
                </h2>
                <div className="flex flex-wrap justify-center gap-[clamp(6px,1.5vw,12px)]">
                  <Link
                    href="/merch"
                    className="px-[clamp(10px,2.5vw,20px)] py-[clamp(4px,0.9dvh,8px)] rounded-full bg-[#ff7bf5] hover:bg-[#f472b6] text-black font-pixel text-[clamp(6.5px,min(2.3vw,1.5dvh),10px)] font-bold border-2 border-black shadow-[0_4px_0_#000] transition-transform active:translate-y-0.5"
                  >
                    ITEM SHOP
                  </Link>
                  <Link
                    href="/sponsors"
                    className="px-[clamp(10px,2.5vw,20px)] py-[clamp(4px,0.9dvh,8px)] rounded-full bg-[#00f0ff] hover:bg-[#22d3ee] text-black font-pixel text-[clamp(6.5px,min(2.3vw,1.5dvh),10px)] font-bold border-2 border-black shadow-[0_4px_0_#000] transition-transform active:translate-y-0.5"
                  >
                    SPONSORS
                  </Link>
                </div>
              </div>
            </section>

            {/* STAGE 4: CASTLE APPROACH — [1502..1658], below clouds (y<=61), above staircase (y>=144) */}
            <section
              style={{
                left: "calc(1580 / var(--view-w, 384) * 100%)",
                width: "calc(156 / var(--view-w, 384) * 100%)",
              }}
              className="absolute top-[20%] sm:top-[27%] -translate-x-1/2 px-2 text-center pointer-events-none"
            >
              <div className="pointer-events-auto pb-2">
                <p className="font-pixel text-[clamp(0.45rem,min(2.5vw,1.6dvh),0.72rem)] tracking-widest text-[#ffe600] [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.85)] mb-[clamp(2px,0.6dvh,4px)]">
                  APPROACHING CASTLE {"//"} KEEP SCROLLING TO THE END!
                </p>
                <h2 className="font-mario text-[clamp(0.65rem,min(4.6vw,3.6dvh),1.55rem)] leading-snug text-white [-webkit-text-stroke:1px_#000] drop-shadow-[3px_3px_0_rgba(0,0,0,0.85)]">
                  POWERED BY TECHSOC &amp; TARS, IIIT-BH
                </h2>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* CENTERED COURSE CLEAR OVERLAY (Always visible on mobile & desktop at end of course, clear of clouds/flagpole) */}
      {(cameraPct >= 98 || courseCleared) && (
        <section className="fixed inset-x-0 top-[20%] sm:top-[29%] z-20 px-4 text-center pointer-events-none">
          <div className="max-w-md mx-auto sm:mr-[28%] pointer-events-auto pb-2">
            <p className="font-pixel text-[clamp(0.5rem,min(2.8vw,2dvh),0.85rem)] tracking-widest text-[#ffe600] [-webkit-text-stroke:0.5px_#000] drop-shadow-[2px_2px_0_rgba(0,0,0,0.9)] mb-[clamp(2px,0.8dvh,6px)] animate-pulse">
              ★ COURSE CLEAR! ★
            </p>
            <h2 className="font-mario text-[clamp(0.75rem,min(5.2vw,4dvh),2rem)] leading-snug text-white [-webkit-text-stroke:1px_#000] drop-shadow-[3px_3px_0_rgba(0,0,0,0.85)] mb-[clamp(6px,1.5dvh,16px)]">
              READY FOR EVENTS?
            </h2>
            <button
              type="button"
              onClick={() => {
                playSfx("powerup");
                router.push("/events");
              }}
              className="px-[clamp(14px,3.5vw,28px)] py-[clamp(5px,1.2dvh,10px)] rounded-full bg-[#39ff14] hover:bg-[#4ade80] text-black font-pixel text-[clamp(7.5px,min(2.5vw,1.8dvh),12px)] font-bold border-2 border-black shadow-[0_4px_0_#000] cursor-pointer transition-transform active:translate-y-0.5"
            >
              GO TO EVENTS →
            </button>
          </div>
        </section>
      )}

      {/* Bottom Controls */}
      <div className="fixed bottom-3 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 z-40 flex items-center justify-between gap-2 pb-1 pointer-events-none">
        <div className="hidden sm:flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => driveScrollBy(-360)}
            className="p-2.5 bg-black/80 hover:bg-black text-white border-2 border-white/40 cursor-pointer"
            aria-label="Run Left"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => driveScrollBy(360)}
            className="p-2.5 bg-black/80 hover:bg-black text-white border-2 border-white/40 cursor-pointer"
            aria-label="Run Right"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="w-full flex sm:hidden justify-center pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-sm border border-white/15 text-[11px] font-mono text-white/80 tracking-wide">
            ↕ Scroll to explore
          </span>
        </div>

        <button
          type="button"
          onClick={triggerManualJump}
          title="Jump (Space)"
          className="hidden sm:flex pointer-events-auto p-2.5 sm:px-5 sm:py-2.5 bg-[#ffe600] hover:bg-[#fde047] text-black font-pixel text-[10px] font-bold border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-0.5 cursor-pointer items-center gap-1.5 whitespace-nowrap"
          aria-label="Jump (Space)"
        >
          <ArrowUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span>JUMP</span>
        </button>
      </div>
    </div>
  );
}
