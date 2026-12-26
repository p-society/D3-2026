"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { ACCOMMODATION_INFO, GALLERY_IMAGES, type AvatarId } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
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
  ArrowUp,
} from "lucide-react";

// ============================================================================
// EXACT 1981 DONKEY KONG PALETTE & SPRITES + MARIO SKIN SYNC
// ============================================================================
const NATIVE_W = 224;
const NATIVE_H = 256;

const DK_PALETTE: Record<string, string | null> = {
  ".": null,
  R: "#ff1e38",
  B: "#2448ff",
  S: "#ffb884",
  H: "#6b2c00",
  Y: "#ffe600",
  W: "#ffffff",
  K: "#8b3a08",
  T: "#d97b43",
  P: "#ff66b2",
  M: "#d41c68",
  C: "#00e5ff",
  O: "#ff7b00",
  D: "#6e2600",
};

const AVATAR_SKIN_PALETTES: Record<
  AvatarId,
  { hat: string; hair: string; skin: string; shirt: string; accent: string }
> = {
  mario: {
    hat: "#d82800",
    hair: "#887000",
    skin: "#fc9838",
    shirt: "#887000",
    accent: "#fc9838",
  },
  male: {
    hat: "#ef4444",
    hair: "#451a03",
    skin: "#fcd34d",
    shirt: "#dc2626",
    accent: "#fbbf24",
  },
  female: {
    hat: "#ec4899",
    hair: "#3b0764",
    skin: "#fde68a",
    shirt: "#db2777",
    accent: "#38bdf8",
  },
  ninja: {
    hat: "#1e1b4b",
    hair: "#0f172a",
    skin: "#fde68a",
    shirt: "#312e81",
    accent: "#ef4444",
  },
  boxer: {
    hat: "#f59e0b",
    hair: "#7c2d12",
    skin: "#fbbf24",
    shirt: "#b45309",
    accent: "#ef4444",
  },
  spaceman: {
    hat: "#e2e8f0",
    hair: "#0f172a",
    skin: "#fde68a",
    shirt: "#cbd5e1",
    accent: "#06b6d4",
  },
};

const SPRITE_ROWS: Record<string, string[]> = {
  mario_idle: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...HHHSSHS......",
    "..HSHSSSHSSS....",
    "..HSHHSSSHSSS...",
    "..HHSSSSHHHH....",
    "....SSSSSSS.....",
    "...BBRRRRBB.....",
    "..BBBRRRRBBB....",
    ".BBBBRYRRBBBB...",
    ".SSBRRRRRRBSS...",
    ".SSSRRRRRRSSS...",
    "..SSRRRRRRSS....",
    "...RRR..RRR.....",
    "..HHH....HHH....",
    ".HHHH....HHHH...",
  ],
  mario_run1: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...HHHSSHS......",
    "..HSHSSSHSSS....",
    "..HSHHSSSHSSS...",
    "..HHSSSSHHHH....",
    "....SSSSSSS.....",
    "..BBBRRRRBB.....",
    ".SSSBRYRRBBB....",
    ".SSSRRRRRRBSS...",
    "..SSRRRRRRSSS...",
    "...RRRRRRRR.....",
    "..RRRR..RRRR....",
    ".HHH......RRR...",
    "HHHH......HHH...",
    "..........HHHH..",
  ],
  mario_run2: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...HHHSSHS......",
    "..HSHSSSHSSS....",
    "..HSHHSSSHSSS...",
    "..HHSSSSHHHH....",
    "....SSSSSSS.....",
    "...BBRRRRBB.....",
    "..BBBRYRRBBB....",
    "..BBRRRRRRBB....",
    "...SSRRRRSS.....",
    "....RRRRRR......",
    "...RRRRRRR......",
    "..HHH..HHH......",
    ".HHHH..HHHH.....",
    "................",
  ],
  mario_jump: [
    "..........SSS...",
    "....RRRRR.SSS...",
    "...RRRRRRRRRS...",
    "...HHHSSHS.BB...",
    "..HSHSSSHSBB....",
    "..HSHHSSSHB.....",
    "..HHSSSSHHHH....",
    "....SSSSSSS.....",
    "..BBBRRRRBB.....",
    ".SSSBRYRRRRB....",
    ".SSSRRRRRRRR....",
    "..SSRRRRRRRR....",
    "...RRRR..RRR....",
    "..HHH.....HHH...",
    ".HHHH.....HHHH..",
    "................",
  ],
  mario_climb1: [
    "....RRRRRR......",
    "...RRRRRRRR.....",
    "...HHHHHHHH.....",
    "..HHHHHHHHHH....",
    "..SSHHHHHHSS....",
    ".SSSBBRRBBSSS...",
    ".SSBBBRRBBBSS...",
    "..BBRRRRRRBB....",
    "...RRRRRRRR.....",
    "...RRRRRRRR.....",
    "...RRR..RRR.....",
    "..HHH....RRR....",
    ".HHHH....HHH....",
    ".........HHHH...",
    "................",
    "................",
  ],
  mario_climb2: [
    "....RRRRRR......",
    "...RRRRRRRR.....",
    "...HHHHHHHH.....",
    "..HHHHHHHHHH....",
    "..SSHHHHHHSS....",
    ".SSSBBRRBBSSS...",
    ".SSBBBRRBBBSS...",
    "..BBRRRRRRBB....",
    "...RRRRRRRR.....",
    "...RRRRRRRR.....",
    "...RRR..RRR.....",
    "...RRR..HHH.....",
    "...HHH..HHHH....",
    "..HHHH..........",
    "................",
    "................",
  ],
  dk_idle: [
    ".............KKKKKKKKKKK................",
    "...........KKKKKKKKKKKKKKK..............",
    "..........KKKKTTTTTTTTTKKKK.............",
    ".........KKKKTTWWKTTWWTTKKKK............",
    ".........KKKTTWKWTTWKWTTTKKK............",
    "........KKKKTTTTTTTTTTTTTKKKK...........",
    "........KKKTTTTDDDDDDDTTTTKKK...........",
    ".......KKKKTTDDDDWWWWDDDDTTKKKK.........",
    ".......KKKKTTDDDWWWWWWDDDTTKKKK.........",
    ".......KKKKKTTTTTTTTTTTTTTKKKKK.........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKTTTTTTTTTTKKKKKKKKK.......",
    "....KKKKKKKKKTTTTTTTTTTTTKKKKKKKKK......",
    "...KKKKKKKKKKTTTTTTTTTTTTKKKKKKKKKK.....",
    "..KKKKKKKKKKKKTTTTTTTTTTKKKKKKKKKKKK....",
    ".KKKKKKKKKKKKKKTTTTTTTTKKKKKKKKKKKKKK...",
    ".KKKKKKKKK.KKKKKKKKKKKKKKKK.KKKKKKKKK...",
    "KKKKKKKKK..KKKKKKKKKKKKKKKK..KKKKKKKKK..",
    "KKKKKKKK...KKKKKKKKKKKKKKKK...KKKKKKKK..",
    "KKKKKKK....KKKKKKKKKKKKKKKK....KKKKKKK..",
    "KKKKKK.....KKKKKKKKKKKKKKKK.....KKKKKK..",
    "TTTTTT.....KKKKKKKKKKKKKKKK.....TTTTTT..",
    "TTTTTT.....KKKKKKK..KKKKKKK.....TTTTTT..",
    "TTTTT.....KKKKKKKK..KKKKKKKK.....TTTTT..",
    "..........KKKKKKK....KKKKKKK............",
    ".........KKKKKKKK....KKKKKKKK...........",
    "........KKKKKKKK......KKKKKKKK..........",
    ".......KKKKKKKK........KKKKKKKK.........",
    "......TTTTTTTT..........TTTTTTTT........",
    ".....TTTTTTTTT..........TTTTTTTTT.......",
    "....TTTTTTTTTT..........TTTTTTTTTT......",
    "........................................",
  ],
  dk_chest: [
    ".............KKKKKKKKKKK................",
    "...........KKKKKKKKKKKKKKK..............",
    "..........KKKKTTTTTTTTTKKKK.............",
    ".........KKKKTTWWKTTWWTTKKKK............",
    ".........KKKTTWKWTTWKWTTTKKK............",
    "........KKKKTTTTTTTTTTTTTKKKK...........",
    "........KKKTTTTDDDDDDDTTTTKKK...........",
    ".......KKKKTTDDDWWWWWWDDDTTKKKK.........",
    ".......KKKKTTDDWWWWWWWWDDTTKKKK.........",
    ".......KKKKKTTTTTTTTTTTTTTKKKKK.........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "....KKKKKKKKKKTTTTTTTTTTKKKKKKKKKK......",
    "...KKKKKKKKKKTTTTTTTTTTTTKKKKKKKKKK.....",
    "..KKKKKKKKKKKTTTTTTTTTTTTKKKKKKKKKKK....",
    ".KKKKKKKKKKKKKTTTTTTTTTTKKKKKKKKKKKKK...",
    ".KKKKKKKK.KKKKKTTTTTTTTKKKKK.KKKKKKKK...",
    "KKKKKKKK...KKKKKKTTTTKKKKKK...KKKKKKKK..",
    "KKKKKKK.....TTTTTTTTTTTTTT.....KKKKKKK..",
    "KKKKKK......TTTTTTTTTTTTTT......KKKKKK..",
    ".KKKKKK....KKKKKKKKKKKKKKKK....KKKKKK...",
    "..TTTTTT..KKKKKKKKKKKKKKKKKK..TTTTTT....",
    "...TTTTTTKKKKKKKKK..KKKKKKKKKTTTTTT.....",
    ".........KKKKKKKK....KKKKKKKK...........",
    "........KKKKKKKK......KKKKKKKK..........",
    ".......KKKKKKKK........KKKKKKKK.........",
    "......KKKKKKKK..........KKKKKKKK........",
    ".....KKKKKKKK............KKKKKKKK.......",
    "....TTTTTTTT..............TTTTTTTT......",
    "...TTTTTTTTT..............TTTTTTTTT.....",
    "..TTTTTTTTTT..............TTTTTTTTTT....",
    "........................................",
    "........................................",
  ],
  dk_throw: [
    ".............KKKKKKKKKKK................",
    "...........KKKKKKKKKKKKKKK..............",
    "..........KKKKTTTTTTTTTKKKK.............",
    ".........KKKKTTWWKTTWWTTKKKK............",
    ".........KKKTTWKWTTWKWTTTKKK............",
    "........KKKKTTTTTTTTTTTTTKKKK...........",
    "........KKKTTTTDDDDDDDTTTTKKK...........",
    ".......KKKKTTDDDDWWWWDDDDTTKKKK.........",
    ".......KKKKKTTTTTTTTTTTTTTKKKKK.........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKTTTTTTTTTTKKKKKKKKK.......",
    "....KKKKKKKKKTTTTTTTTTTTTKKKKKKKKK......",
    "...KKKKKKKKKKTTTTTTTTTTTTKKKKKKKKKK.....",
    "..KKKKKKKKKKKKTTTTTTTTTTKKKKKKKKKKKK....",
    ".KKKKKKKKKKKKKKTTTTTTTTKKKKKKKKKKKKKK...",
    "KKKKKKKK..KKKKKKKKKKKKKKKK..KKKKKKKKKK..",
    "KKKKKKK...KKKKKKKKKKKKKKKK...KKKKKKKKKK.",
    "KKKKKK....KKKKKKKKKKKKKKKK....KKKKKKKKTT",
    "TTTTTT....KKKKKKKKKKKKKKKK.....KKKKKKKTT",
    "TTTTT.....KKKKKKKKKKKKKKKK......TTTTTT..",
    "..........KKKKKKK..KKKKKKK..............",
    ".........KKKKKKKK..KKKKKKKK.............",
    "........KKKKKKKK....KKKKKKKK............",
    ".......KKKKKKKK......KKKKKKKK...........",
    "......KKKKKKKK........KKKKKKKK..........",
    ".....TTTTTTTT..........TTTTTTTT.........",
    "....TTTTTTTTT..........TTTTTTTTT........",
    "...TTTTTTTTTT..........TTTTTTTTTT.......",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
  ],
  pauline_1: [
    ".....YYYYYY.....",
    "....YYYYYYYY....",
    "...YYYYYYYYYY...",
    "...YYSSSSSSYY...",
    "...YSSWSSWSSY...",
    "...YSSSSSSSSY...",
    "....YSSSSSSY....",
    ".....PPPPPP.....",
    "....PPPPPPPP....",
    "...SSPPPPPPSS...",
    "..SSSPPPPPPSPP..",
    "..SS.PPPPPP.SS..",
    ".....PPPPPP.....",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "..PPPPPPPPPPPP..",
    ".PPPPPPPPPPPPPP.",
    ".PPPPPPPPPPPPPP.",
    ".....SS..SS.....",
    ".....SS..SS.....",
    "....PPP..PPP....",
    "................",
  ],
  pauline_2: [
    ".....YYYYYY.....",
    "....YYYYYYYY....",
    "...YYYYYYYYYY...",
    "...YYSSSSSSYY...",
    "...YSSWSSWSSY...",
    "...YSSSSSSSSY...",
    "....YSSSSSSY....",
    "..SS.PPPPPP.SS..",
    ".SSSPPPPPPPPSSS.",
    ".SS.PPPPPPPP.SS.",
    "....PPPPPPPP....",
    ".....PPPPPP.....",
    ".....PPPPPP.....",
    "....PPPPPPPP....",
    "...PPPPPPPPPP...",
    "..PPPPPPPPPPPP..",
    ".PPPPPPPPPPPPPP.",
    ".PPPPPPPPPPPPPP.",
    ".....SS..SS.....",
    ".....SS..SS.....",
    "....PPP..PPP....",
    "................",
  ],
  barrel_1: [
    "...DDDDDD...",
    "..DOOOOOOD..",
    ".DOOYYYYOOD.",
    "DOOYOOOODOOD",
    "DOOOOOOOOOOD",
    "DDDDDDDDDDDD",
    "DOOOOOOOOOOD",
    "DOODOOOOYOOD",
    ".DOOYYYYOOD.",
    "..DOOOOOOD..",
    "...DDDDDD...",
    "............",
  ],
  barrel_2: [
    "...DDDDDD...",
    "..DOOOOOOD..",
    ".DOOOOOOOOD.",
    "DOOYOOOOYOOD",
    "DOOYYYYYYOOD",
    "DDDDDDDDDDDD",
    "DOOYYYYYYOOD",
    "DOOYOOOOYOOD",
    ".DOOOOOOOOD.",
    "..DOOOOOOD..",
    "...DDDDDD...",
    "............",
  ],
  barrel_blue: [
    "...BBBBBB...",
    "..BCCCCCCB..",
    ".BCCWWWWCCB.",
    "BCCWCCCCBCCB",
    "BCCCCCCCCCCB",
    "BBBBBBBBBBBB",
    "BCCCCCCCCCCB",
    "BCCBCCCCWCCB",
    ".BCCWWWWCCB.",
    "..BCCCCCCB..",
    "...BBBBBB...",
    "............",
  ],
  barrel_fall: [
    "..DDDDDDDDDDDD..",
    ".DOOOOOOOOOOOOD.",
    "DOOOYYYYYYYYOOOD",
    "DDDDDDDDDDDDDDDD",
    "DOOOOOOOOOOOOOOD",
    "DOOOYYYYYYYYOOOD",
    "DDDDDDDDDDDDDDDD",
    ".DOOOOOOOOOOOOD.",
    "..DDDDDDDDDDDD..",
    "................",
  ],
  hammer: [
    "..DDDDDDDD..",
    ".DYYYYYYYYD.",
    "DYYYYYYYYYYD",
    "DYYYYYYYYYYD",
    ".DYYYYYYYYD.",
    "..DDDDDDDD..",
    ".....OO.....",
    ".....OO.....",
    ".....OO.....",
    ".....OO.....",
    ".....OO.....",
    ".....OO.....",
  ],
  purse: [
    "....YYYY....",
    "...Y....Y...",
    "..PPPPPPPP..",
    ".PPPPYYPPPP.",
    "PPPPPPPPPPPP",
    "PPPPPPPPPPPP",
    "PPPPPPPPPPPP",
    ".PPPPPPPPPP.",
    "............",
  ],
  parasol: [
    ".....CC.....",
    "...CCCCCC...",
    ".CCCCCCCCCC.",
    "CCWWCCCCWWCC",
    "CWWWWCCWWWWC",
    ".....YY.....",
    ".....YY.....",
    ".....YY.....",
    "....YYY.....",
  ],
  heart_full: [
    ".RR..RR.",
    "RRRRRRRR",
    "RRRRRRRR",
    ".RRRRRR.",
    "..RRRR..",
    "...RR...",
  ],
};

interface Girder {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface Ladder {
  x: number;
  yTop: number;
  yBot: number;
  broken?: boolean;
  gapTop?: number;
  gapBot?: number;
}

const STAGE_25M_GIRDERS: Girder[] = [
  { x1: 0, y1: 248, x2: 112, y2: 248 },
  { x1: 112, y1: 248, x2: 224, y2: 241 },
  { x1: 0, y1: 208, x2: 208, y2: 221 },
  { x1: 16, y1: 188, x2: 224, y2: 175 },
  { x1: 0, y1: 142, x2: 208, y2: 155 },
  { x1: 16, y1: 122, x2: 224, y2: 109 },
  { x1: 0, y1: 84, x2: 144, y2: 84 },
  { x1: 144, y1: 84, x2: 208, y2: 88 },
  { x1: 88, y1: 56, x2: 136, y2: 56 },
];

const STAGE_25M_LADDERS: Ladder[] = [
  { x: 184, yTop: 218, yBot: 244 },
  { x: 80, yTop: 213, yBot: 248, broken: true, gapTop: 223, gapBot: 237 },
  { x: 32, yTop: 187, yBot: 210 },
  { x: 112, yTop: 182, yBot: 215 },
  { x: 184, yTop: 153, yBot: 178 },
  { x: 96, yTop: 148, yBot: 183 },
  { x: 64, yTop: 146, yBot: 185, broken: true, gapTop: 158, gapBot: 172 },
  { x: 32, yTop: 121, yBot: 144 },
  { x: 128, yTop: 115, yBot: 150 },
  { x: 168, yTop: 112, yBot: 152, broken: true, gapTop: 125, gapBot: 139 },
  { x: 184, yTop: 86, yBot: 112 },
  { x: 88, yTop: 84, yBot: 117, broken: true, gapTop: 94, gapBot: 106 },
  { x: 128, yTop: 56, yBot: 84 },
];

function getGirderYAtX(g: Girder, x: number): number {
  if (g.x2 === g.x1) return g.y1;
  const t = Math.max(0, Math.min(1, (x - g.x1) / (g.x2 - g.x1)));
  return g.y1 + t * (g.y2 - g.y1);
}

function getTierY(tier: number, x: number): number {
  switch (tier) {
    case 0:
      return x <= 112 ? 248 : 248 - ((x - 112) / 112) * 7;
    case 1:
      return 208 + (x / 208) * 13;
    case 2:
      return 188 - ((x - 16) / 208) * 13;
    case 3:
      return 142 + (x / 208) * 13;
    case 4:
      return 122 - ((x - 16) / 208) * 13;
    case 5:
      return x <= 144 ? 84 : 84 + ((x - 144) / 64) * 4;
    default:
      return 56;
  }
}

interface WinningSeg {
  type: "walk" | "climb";
  tier: number;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  len: number;
}

const WINNING_PATH: WinningSeg[] = (() => {
  const raw: Omit<WinningSeg, "len">[] = [
    { type: "walk", tier: 0, x1: 36, x2: 184, y1: 248, y2: getTierY(0, 184) },
    { type: "climb", tier: 0, x1: 184, x2: 184, y1: getTierY(0, 184), y2: getTierY(1, 184) },
    { type: "walk", tier: 1, x1: 184, x2: 32, y1: getTierY(1, 184), y2: getTierY(1, 32) },
    { type: "climb", tier: 1, x1: 32, x2: 32, y1: getTierY(1, 32), y2: getTierY(2, 32) },
    { type: "walk", tier: 2, x1: 32, x2: 184, y1: getTierY(2, 32), y2: getTierY(2, 184) },
    { type: "climb", tier: 2, x1: 184, x2: 184, y1: getTierY(2, 184), y2: getTierY(3, 184) },
    { type: "walk", tier: 3, x1: 184, x2: 32, y1: getTierY(3, 184), y2: getTierY(3, 32) },
    { type: "climb", tier: 3, x1: 32, x2: 32, y1: getTierY(3, 32), y2: getTierY(4, 32) },
    { type: "walk", tier: 4, x1: 32, x2: 184, y1: getTierY(4, 32), y2: getTierY(4, 184) },
    { type: "climb", tier: 4, x1: 184, x2: 184, y1: getTierY(4, 184), y2: getTierY(5, 184) },
    { type: "walk", tier: 5, x1: 184, x2: 128, y1: getTierY(5, 184), y2: getTierY(5, 128) },
    { type: "climb", tier: 5, x1: 128, x2: 128, y1: getTierY(5, 128), y2: 56 },
    { type: "walk", tier: 6, x1: 128, x2: 114, y1: 56, y2: 56 },
  ];
  return raw.map((s) => ({
    ...s,
    len: Math.max(1, Math.hypot(s.x2 - s.x1, s.y2 - s.y1)),
  }));
})();

const TOTAL_PATH_LEN = WINNING_PATH.reduce((acc, s) => acc + s.len, 0);

function sampleWinningMario(t: number) {
  const clamped = Math.max(0, Math.min(1, t));
  let targetDist = clamped * TOTAL_PATH_LEN;
  for (let i = 0; i < WINNING_PATH.length; i++) {
    const seg = WINNING_PATH[i];
    if (targetDist <= seg.len || i === WINNING_PATH.length - 1) {
      const f = Math.min(1, targetDist / seg.len);
      return {
        x: seg.x1 + (seg.x2 - seg.x1) * f,
        y: seg.y1 + (seg.y2 - seg.y1) * f,
        mode: seg.type,
        facing: seg.type === "walk" ? (seg.x2 >= seg.x1 ? 1 : -1) : -1,
        tier: seg.tier,
        dist: clamped * TOTAL_PATH_LEN,
        won: clamped >= 0.985,
      };
    }
    targetDist -= seg.len;
  }
  return {
    x: 114,
    y: 56,
    mode: "walk" as const,
    facing: -1,
    tier: 6,
    dist: TOTAL_PATH_LEN,
    won: true,
  };
}

interface RollingBarrel {
  x: number;
  y: number;
  tier: number;
  vx: number;
  blue: boolean;
}

const TOTAL_TIERS = 8;

export function DonkeyKongWorld() {
  const router = useRouter();
  const { state } = usePlayer();
  const { playSfx } = useRetroAudio();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollPctRef = useRef(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [exitingOffScreen, setExitingOffScreen] = useState(false);
  const [featuredGalleryIdx, setFeaturedGalleryIdx] = useState(0);
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);
  const exitTriggeredRef = useRef(false);

  const triggerExitToMerch = useCallback(() => {
    if (exitTriggeredRef.current) return;
    exitTriggeredRef.current = true;
    setExitingOffScreen(true);
    playSfx("powerup");
    window.setTimeout(() => {
      router.push("/merch");
    }, 650);
  }, [playSfx, router]);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollPctRef.current = pct;
      setScrollPct(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      if ((e.code === "Space" || e.code === "Enter") && scrollPctRef.current >= 0.85) {
        e.preventDefault();
        triggerExitToMerch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerExitToMerch]);

  // Exact 1981 Donkey Kong 25m Background Engine (Scroll-Driven Winning Autoplay + Mario Skin Sync)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const skinPal =
      AVATAR_SKIN_PALETTES[state.selectedAvatar] ?? AVATAR_SKIN_PALETTES.mario;

    const spriteCache: Record<string, { normal: HTMLCanvasElement; flip: HTMLCanvasElement }> = {};
    for (const [name, rows] of Object.entries(SPRITE_ROWS)) {
      const isMarioSprite = name.startsWith("mario_");
      const h = rows.length;
      const w = rows[0].length;
      const cN = document.createElement("canvas");
      cN.width = w;
      cN.height = h;
      const cxN = cN.getContext("2d");
      const cF = document.createElement("canvas");
      cF.width = w;
      cF.height = h;
      const cxF = cF.getContext("2d");
      if (cxN && cxF) {
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const ch = rows[y][x];
            let col = DK_PALETTE[ch];
            if (isMarioSprite && col) {
              if (ch === "R") col = skinPal.hat;
              else if (ch === "B") col = skinPal.shirt;
              else if (ch === "H") col = skinPal.hair;
              else if (ch === "S") col = skinPal.skin;
              else if (ch === "Y") col = skinPal.accent;
            }
            if (col) {
              cxN.fillStyle = col;
              cxN.fillRect(x, y, 1, 1);
              cxF.fillStyle = col;
              cxF.fillRect(w - 1 - x, y, 1, 1);
            }
          }
        }
      }
      spriteCache[name] = { normal: cN, flip: cF };
    }

    const stageLayer = document.createElement("canvas");
    stageLayer.width = NATIVE_W;
    stageLayer.height = NATIVE_H;
    const sctx = stageLayer.getContext("2d");
    if (sctx) {
      sctx.fillStyle = "#000000";
      sctx.fillRect(0, 0, NATIVE_W, NATIVE_H);

      sctx.fillStyle = "#00e5ff";
      for (const lad of STAGE_25M_LADDERS) {
        const xLeft = lad.x - 4;
        const xRight = lad.x + 3;
        for (let y = lad.yTop; y < lad.yBot; y++) {
          if (
            lad.broken &&
            lad.gapTop !== undefined &&
            lad.gapBot !== undefined &&
            y >= lad.gapTop &&
            y <= lad.gapBot
          ) {
            continue;
          }
          sctx.fillRect(xLeft, y, 1, 1);
          sctx.fillRect(xRight, y, 1, 1);
          if ((y - lad.yTop) % 4 === 2) {
            sctx.fillRect(xLeft + 1, y, 6, 1);
          }
        }
      }

      for (const g of STAGE_25M_GIRDERS) {
        const steps = Math.max(1, Math.floor((g.x2 - g.x1) / 4));
        for (let i = 0; i < steps; i++) {
          const sx = g.x1 + i * 4;
          const sy = Math.round(getGirderYAtX(g, sx));
          sctx.fillStyle = "#ff55a3";
          sctx.fillRect(sx, sy, 4, 2);
          sctx.fillRect(sx, sy + 6, 4, 2);
          sctx.fillStyle = "#c4185c";
          if (i % 2 === 0) {
            sctx.fillRect(sx, sy + 2, 2, 2);
            sctx.fillRect(sx + 2, sy + 4, 2, 2);
          } else {
            sctx.fillRect(sx + 2, sy + 2, 2, 2);
            sctx.fillRect(sx, sy + 4, 2, 2);
          }
        }
      }

      const stackBarrel = spriteCache.barrel_fall?.normal;
      if (stackBarrel) {
        sctx.drawImage(stackBarrel, 2, 64);
        sctx.drawImage(stackBarrel, 2, 74);
        sctx.drawImage(stackBarrel, 16, 64);
        sctx.drawImage(stackBarrel, 16, 74);
      }
    }

    const barrels: RollingBarrel[] = [
      { x: 70, y: 0, tier: 5, vx: 46, blue: false },
      { x: 145, y: 0, tier: 3, vx: -48, blue: true },
      { x: 92, y: 0, tier: 1, vx: -50, blue: false },
    ];

    let camW = NATIVE_W;
    let camH = 140;

    const handleResize = () => {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(360, window.innerHeight);
      canvas.width = vw;
      canvas.height = vh;
      ctx.imageSmoothingEnabled = false;
      const aspect = vh / vw;
      camW = NATIVE_W;
      camH = Math.min(NATIVE_H, Math.max(115, Math.round(NATIVE_W * aspect)));
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const drawSpr = (name: string, x: number, y: number, flip = false) => {
      const sp = spriteCache[name];
      if (!sp) return;
      ctx.drawImage(flip ? sp.flip : sp.normal, Math.round(x), Math.round(y));
    };

    let lastTs = 0;
    let globalTime = 0;
    let smoothT = scrollPctRef.current;
    let lastDist = 0;
    let rafId = 0;

    const loop = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (!state.reducedMotion) {
        globalTime += dt;
      }

      const targetT = scrollPctRef.current;
      smoothT += (targetT - smoothT) * Math.min(1, dt * 14);
      const mario = sampleWinningMario(smoothT);
      const isMoving = Math.abs(mario.dist - lastDist) > 0.12;
      lastDist = mario.dist;

      if (!state.reducedMotion && !mario.won) {
        for (const b of barrels) {
          b.x += b.vx * dt;
          if (b.tier === 5 && b.x > 184) {
            b.tier = 4;
            b.vx = -48;
          } else if (b.tier === 4 && b.x < 32) {
            b.tier = 3;
            b.vx = 48;
          } else if (b.tier === 3 && b.x > 184) {
            b.tier = 2;
            b.vx = -50;
          } else if (b.tier === 2 && b.x < 32) {
            b.tier = 1;
            b.vx = 52;
          } else if (b.tier === 1 && b.x > 184) {
            b.tier = 0;
            b.vx = -54;
          } else if (b.tier === 0 && b.x < 22) {
            b.tier = 5;
            b.x = 64;
            b.vx = 46;
          }
          b.y = getTierY(b.tier, b.x) - 11;
        }
      }

      let jumpOffset = 0;
      if (!mario.won && mario.mode === "walk") {
        for (const b of barrels) {
          if (b.tier === mario.tier) {
            const dx = Math.abs(b.x + 6 - mario.x);
            if (dx < 18) {
              jumpOffset = Math.max(jumpOffset, Math.sin((1 - dx / 18) * Math.PI) * 15);
            }
          }
        }
      }

      const maxCamY = Math.max(0, NATIVE_H - camH);
      const camY = maxCamY * (1 - smoothT);

      ctx.save();
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.scale(canvas.width / camW, canvas.height / camH);
      ctx.translate(0, -camY);

      ctx.drawImage(stageLayer, 0, 0);

      // Flaming OIL Drum
      ctx.fillStyle = "#2448ff";
      ctx.fillRect(16, 232, 14, 16);
      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(16, 232, 14, 2);
      ctx.fillRect(16, 239, 14, 2);
      ctx.fillRect(16, 246, 14, 2);
      const flicker = Math.floor(globalTime * 10) % 2 === 0;
      ctx.fillStyle = flicker ? "#ff1e38" : "#ff7b00";
      ctx.fillRect(18, 226, 10, 6);
      ctx.fillStyle = "#ffe600";
      ctx.fillRect(20, 228, 6, 4);

      drawSpr("hammer", 18, 156);
      drawSpr("hammer", 162, 92);
      drawSpr("purse", 188, 198);
      drawSpr("parasol", 48, 128);

      const pFrame = mario.won
        ? "pauline_1"
        : Math.floor(globalTime * 4) % 2 === 0
        ? "pauline_1"
        : "pauline_2";
      drawSpr(pFrame, 96, 34);

      let dkSprite = "dk_idle";
      if (!mario.won) {
        const cycle = Math.floor(globalTime * 2.5) % 4;
        dkSprite = cycle === 1 ? "dk_chest" : cycle === 3 ? "dk_throw" : "dk_idle";
      }
      drawSpr(dkSprite, 22, 52);

      if (!mario.won) {
        const bFrame = Math.floor(globalTime * 8) % 2 === 0 ? "barrel_1" : "barrel_2";
        for (const b of barrels) {
          drawSpr(b.blue ? "barrel_blue" : bFrame, b.x, b.y);
        }
      }

      let marioSprite = "mario_idle";
      if (jumpOffset > 2) {
        marioSprite = "mario_jump";
      } else if (mario.mode === "climb") {
        marioSprite = Math.floor(mario.dist / 5) % 2 === 0 ? "mario_climb1" : "mario_climb2";
      } else if (isMoving) {
        marioSprite = Math.floor(mario.dist / 6) % 2 === 0 ? "mario_run1" : "mario_run2";
      }
      drawSpr(marioSprite, mario.x - 8, mario.y - 16 - jumpOffset, mario.facing === 1);

      if (mario.won) {
        drawSpr("heart_full", 106, 22);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [state.reducedMotion, state.selectedAvatar]);

  const pos = scrollPct * (TOTAL_TIERS - 1);
  const altitudeMeters = Math.min(25, Math.round(scrollPct * 25));
  const featuredImg = GALLERY_IMAGES[featuredGalleryIdx] ?? GALLERY_IMAGES[0];

  // Auto-advance highlight slideshow on desktop (when compact marquee is hidden)
  useEffect(() => {
    if (state.reducedMotion || lightboxImg) return;
    const id = window.setInterval(() => {
      const el = galleryTrackRef.current;
      if (!el || el.scrollWidth === 0) {
        setFeaturedGalleryIdx((i) => (i + 1) % GALLERY_IMAGES.length);
      }
    }, 3500);
    return () => window.clearInterval(id);
  }, [state.reducedMotion, lightboxImg]);

  // Single-row endless marquee for Tier 6 on compact/mobile screens (synced 1:1 with central photo)
  const galleryViewportRef = useRef<HTMLDivElement | null>(null);
  const galleryTrackRef = useRef<HTMLDivElement | null>(null);
  const galleryOffsetRef = useRef(0);
  const galleryTouchXRef = useRef<number | null>(null);
  const galleryDragDistRef = useRef(0);
  const galleryPausedRef = useRef(false);
  const lastSyncedGalleryIdxRef = useRef(0);

  const syncSlideshowToMarquee = useCallback(() => {
    const el = galleryTrackRef.current;
    const vp = galleryViewportRef.current;
    if (!el || !vp || el.scrollWidth === 0 || vp.clientWidth === 0) return;
    const half = el.scrollWidth / 2;
    const cardStep = half / GALLERY_IMAGES.length;
    if (cardStep <= 0) return;
    const centerX = -galleryOffsetRef.current + vp.clientWidth / 2;
    const rawIdx = Math.floor(centerX / cardStep);
    const idx =
      ((rawIdx % GALLERY_IMAGES.length) + GALLERY_IMAGES.length) %
      GALLERY_IMAGES.length;
    lastSyncedGalleryIdxRef.current = idx;
    setFeaturedGalleryIdx((prev) => (prev === idx ? prev : idx));
  }, []);

  useEffect(() => {
    if (state.reducedMotion || lightboxImg) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const el = galleryTrackRef.current;
      if (el && !galleryPausedRef.current) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          galleryOffsetRef.current -= 22 * dt;
          while (galleryOffsetRef.current <= -half) galleryOffsetRef.current += half;
          while (galleryOffsetRef.current > 0) galleryOffsetRef.current -= half;
          el.style.transform = `translate3d(${galleryOffsetRef.current}px, 0, 0)`;
          syncSlideshowToMarquee();
        }
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [state.reducedMotion, lightboxImg, syncSlideshowToMarquee]);

  // Reverse-Ascent Tier Transform:
  // Reverse-Ascent Tier Transform:
  // Cleanly separates every tier with zero overlap and zero card scrollbars.
  const getTierStyle = (idx: number): React.CSSProperties => {
    const rel = pos - idx;
    const absRel = Math.abs(rel);
    const ty = state.reducedMotion ? (absRel < 0.5 ? 0 : 145) : rel * 145;
    const sc = state.reducedMotion ? 1 : Math.max(0.86, 1 - absRel * 0.08);
    const rotX = state.reducedMotion
      ? 0
      : Math.max(-16, Math.min(16, rel * 14));
    const op = absRel <= 0.6 ? 1 : Math.max(0, 1 - (absRel - 0.6) / 0.25);
    const active = absRel < 0.5;
    return {
      transform: `perspective(1000px) translate3d(0, ${ty}vh, 0) scale(${sc}) rotateX(${rotX}deg)`,
      opacity: op,
      pointerEvents: active ? "auto" : "none",
    };
  };

  // Dynamic counter progress for Tier 2 (10m Benchmarks)
  const benchProgress = Math.max(0, Math.min(1, 1 - Math.abs(pos - 2) * 0.9));

  return (
    <div className="relative h-[640vh] bg-transparent text-white">
      {/* FIXED ASCENT VIEWPORT (Works reliably even with body overflow-x-hidden) */}
      <div className="fixed inset-0 z-10 overflow-hidden">
        {/* FULLSCREEN SCROLL-DRIVEN 1981 DONKEY KONG 25m WINNING AUTOPLAY BACKGROUND */}
        <div className="absolute inset-0 z-0 pointer-events-none bg-black">
          <canvas
            ref={canvasRef}
            className="w-full h-full block opacity-80"
            style={{ imageRendering: "pixelated" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/50" />
        </div>

        {/* TIER 0 (00m): BASE GIRDER — OPEN HERO & MANIFESTO */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(0)}
        >
          <div className="w-full max-w-5xl 2xl:max-w-6xl py-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2 sm:mb-4">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 bg-[#06060b]/92 border-l-4 border-[#00e5ff] font-pixel text-[8.5px] sm:text-[9px] text-[#00e5ff] shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                <ArrowUp className="w-3.5 h-3.5 text-[#ffe600] animate-bounce shrink-0" />
                <span>00m // BASE GIRDER — SCROLL DOWN TO CLIMB UP ▲</span>
              </div>
              <CoinCollectible coinId="about-coin-1" amount={5} label="Hidden tower coin 1" />
            </div>

            <div className="inline-block max-w-full bg-[#06060b]/85 backdrop-blur-[2px] border-l-4 border-[#ff55a3] px-3 py-2 sm:px-5 sm:py-4 mb-2 sm:mb-4 shadow-[0_8px_28px_rgba(0,0,0,0.9)]">
              <h1 className="font-pixel text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-tight mb-1.5 sm:mb-2 drop-shadow-[4px_4px_0_#000] leading-tight">
                DREAM. <span className="text-[#ff55a3]">DARE.</span>{" "}
                <span className="text-[#ffe600]">DEVELOP.</span>
              </h1>
              <p className="font-vt323 text-xl sm:text-2xl lg:text-3xl text-[#00e5ff] drop-shadow-[2px_2px_0_#000] leading-tight">
                EAST INDIA&apos;S PREMIER TECHFEST AT IIIT BHUBANESWAR
              </p>
            </div>

            <div className="max-w-3xl bg-[#06060b]/92 border-l-4 border-[#ffe600] px-4 py-3 sm:px-5 sm:py-4 backdrop-blur-[2px] shadow-[0_8px_24px_rgba(0,0,0,0.9)]">
              <p className="font-pixel text-[9px] sm:text-[10px] text-[#ffe600] flex items-center gap-2 mb-1.5">
                <Terminal className="w-4 h-4 text-[#ff1e38]" /> THE D³ MANIFESTO
              </p>
              <p className="font-vt323 text-lg sm:text-2xl lg:text-3xl text-white leading-snug">
                Brought to life by the <strong className="text-[#00e5ff]">Technical Society</strong> and{" "}
                <strong className="text-[#ff55a3]">The Automation and Robotics Society</strong> of{" "}
                <strong className="text-[#ffe600]">IIIT Bhubaneswar</strong>, D³ is a four-day symphony of arcade
                aesthetics and futuristic innovation crafted for dreamers, doers, and
                disruptors.
              </p>
            </div>
          </div>
        </div>

        {/* TIER 1 (04m): STEPPED ASCENDING GIRDER PILLARS */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(1)}
        >
          <div className="w-full max-w-5xl 2xl:max-w-6xl py-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#06060b]/92 border-l-4 border-[#ff55a3] font-pixel text-[9px] sm:text-[10px] text-[#ff55a3] mb-2 sm:mb-5 shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
              <ArrowUp className="w-3.5 h-3.5 text-[#ffe600]" />
              <span>05m // ASCENDING GIRDER PILLARS ({altitudeMeters}m)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 lg:gap-6 items-end">
              {[
                {
                  step: "01",
                  name: "DREAM",
                  tag: "REWIND THE PAST",
                  color: "#00e5ff",
                  lift: "lg:translate-y-0",
                  desc: "Channel the iconic energy of 80s coin-op cabinets, synthwave aesthetics, and fearless curiosity.",
                },
                {
                  step: "02",
                  name: "DARE",
                  tag: "ENTER THE ARENA",
                  color: "#ff55a3",
                  lift: "lg:-translate-y-4",
                  desc: "Step into 24-hour hackathons, ICPC-style team coding battles, soccer bot arenas, and cyber CTF challenges.",
                },
                {
                  step: "03",
                  name: "DEVELOP",
                  tag: "FAST-FORWARD THE FUTURE",
                  color: "#ffe600",
                  lift: "lg:-translate-y-8",
                  desc: "Convert experimental prototypes into scalable software, intelligent automation, and startup solutions.",
                },
              ].map((p) => (
                <div key={p.step} className={`transition-transform ${p.lift}`}>
                  <div className="bg-[#06060b]/92 backdrop-blur-[2px] p-2.5 sm:p-4 lg:p-5 border-t-2 border-x border-[#ff55a3]/40 shadow-[0_8px_24px_rgba(0,0,0,0.9)]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-pixel text-[8px] sm:text-[9px] text-white/85">{p.tag}</span>
                      <span className="font-pixel text-xs" style={{ color: p.color }}>
                        {p.step}
                      </span>
                    </div>
                    <h2
                      className="font-pixel text-lg sm:text-xl mb-1.5 drop-shadow-[2px_2px_0_#000]"
                      style={{ color: p.color }}
                    >
                      {p.name}
                    </h2>
                    <p className="font-vt323 text-lg sm:text-xl lg:text-2xl text-white leading-snug">{p.desc}</p>
                  </div>
                  <div
                    className="h-1 sm:h-1.5 w-full"
                    style={{ backgroundColor: p.color }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TIER 2 (08m): DYNAMIC HIGH-SCORE BENCHMARKS */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(2)}
        >
          <div className="w-full max-w-5xl 2xl:max-w-6xl py-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-5">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#06060b]/92 border-l-4 border-[#ffe600] font-pixel text-[9px] sm:text-[10px] text-[#ffe600] shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                <Trophy className="w-3.5 h-3.5" /> 10m // 2025 HIGH-SCORE BENCHMARKS
              </span>
              <CoinCollectible coinId="about-coin-2" amount={5} label="Hidden tower coin 2" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 bg-[#06060b]/92 border-y-4 border-[#00e5ff] py-4 sm:py-6 px-3 sm:px-4 backdrop-blur-[2px] shadow-[0_12px_32px_rgba(0,0,0,0.9)]">
              {[
                { val: FEST_CONFIG.stats.participants, lbl: "PARTICIPANTS", col: "#00e5ff" },
                { val: FEST_CONFIG.stats.unstopImpressions, lbl: "UNSTOP VIEWS", col: "#ffe600" },
                { val: FEST_CONFIG.stats.websiteViews, lbl: "PAGEVIEWS", col: "#ff55a3" },
                { val: FEST_CONFIG.stats.socialReach, lbl: "SOCIAL REACH", col: "#00e5ff" },
                {
                  val: `${Math.round((parseInt(String(FEST_CONFIG.stats.colleges), 10) || 0) * benchProgress)}+`,
                  lbl: `${Math.round((parseInt(String(FEST_CONFIG.stats.states), 10) || 0) * benchProgress)} STATES`,
                  col: "#ffe600",
                },
                { val: FEST_CONFIG.stats.days, lbl: "TECHFEST", col: "#ff55a3" },
              ].map((s, i) => (
                <div
                  key={i}
                  className="text-center transition-transform duration-300"
                  style={{
                    transform: `translateY(${(1 - benchProgress) * (i % 2 === 0 ? 12 : -12)}px)`,
                  }}
                >
                  <p
                    className="font-pixel text-xl sm:text-2xl lg:text-3xl mb-1 drop-shadow-[2px_2px_0_#000]"
                    style={{ color: s.col }}
                  >
                    {s.val}
                  </p>
                  <p className="font-pixel text-[8px] sm:text-[9px] text-white tracking-wider">
                    {s.lbl}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TIER 3 (12m): ORGANIZING SOCIETIES */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(3)}
        >
          <div className="w-full max-w-4xl lg:max-w-5xl py-1">
            <div className="bg-[#06060b]/92 backdrop-blur-[2px] border border-white/10 border-t-4 border-t-[#00e5ff] p-4 sm:p-7 lg:p-9 shadow-[0_12px_36px_rgba(0,0,0,0.92)]">
              <p className="font-pixel text-[10px] sm:text-xs lg:text-sm text-[#00e5ff] flex items-center gap-2 mb-3 sm:mb-5 tracking-wider">
                <Cpu className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> 15m // ORGANIZING SOCIETIES
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 lg:gap-7">
                <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 bg-white/[0.03] border border-[#00e5ff]/30 border-l-4 border-l-[#00e5ff] p-3 sm:p-4 lg:p-5">
                  <div className="relative w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 shrink-0 bg-black border-2 border-[#00e5ff] overflow-hidden shadow-[0_0_16px_rgba(0,229,255,0.25)]">
                    <Image
                      src="/assets/techsoc.jpg"
                      alt="Technical Society (TechSoc) Logo"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[10px] sm:text-xs lg:text-sm text-[#00e5ff] leading-snug mb-1 sm:mb-1.5">
                      Technical Society (TechSoc)
                    </h3>
                    <p className="font-vt323 text-lg sm:text-2xl lg:text-[26px] text-white leading-[1.15]">
                      Software hackathons, competitive programming &amp; web3 tracks.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 bg-white/[0.03] border border-[#ff55a3]/30 border-l-4 border-l-[#ff55a3] p-3 sm:p-4 lg:p-5">
                  <div className="relative w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 shrink-0 bg-black border-2 border-[#ff55a3] overflow-hidden shadow-[0_0_16px_rgba(255,85,163,0.25)]">
                    <Image
                      src="/assets/tars.jpg"
                      alt="The Automation & Robotics Society (TARS) Logo"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-pixel text-[10px] sm:text-xs lg:text-sm text-[#ff55a3] leading-snug mb-1 sm:mb-1.5">
                      The Automation &amp; Robotics Society (TARS)
                    </h3>
                    <p className="font-vt323 text-lg sm:text-2xl lg:text-[26px] text-white leading-[1.15]">
                      Soccer bots, autonomous drones &amp; IoT showcases.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TIER 4 (16m): HOW TO REACH IIIT BHUBANESWAR */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(4)}
        >
          <div className="w-full max-w-3xl py-1">
            <div className="bg-[#06060b]/95 backdrop-blur-[2px] border-2 border-[#ff55a3]/50 border-t-4 border-t-[#ff55a3] p-4 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
              <p className="font-pixel text-[9px] sm:text-[11px] text-[#ffe600] mb-3 sm:mb-4 tracking-wide flex items-center gap-2">
                <Train className="w-4 h-4 text-[#ff55a3] shrink-0" />
                16m // HOW TO REACH IIIT BHUBANESWAR
              </p>
              <div className="space-y-3 sm:space-y-4">
                {ACCOMMODATION_INFO.travelModes.map((m, i) => (
                  <div
                    key={i}
                    className="bg-white/[0.04] border border-white/10 border-l-4 border-l-[#ff55a3] p-3 sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-pixel text-[9px] sm:text-[10px] text-[#ffe600] flex items-center gap-1.5">
                        {i === 0 ? (
                          <Train className="w-3.5 h-3.5 text-[#ff55a3]" />
                        ) : (
                          <Plane className="w-3.5 h-3.5 text-[#00e5ff]" />
                        )}
                        {m.type}
                      </span>
                      <span className="font-pixel text-[8px] sm:text-[9px] px-2 py-0.5 bg-[#ff55a3]/20 border border-[#ff55a3]/60 text-[#ff99c8]">
                        {m.distance}
                      </span>
                    </div>
                    <p className="font-pixel text-xs sm:text-sm text-white mb-1">{m.name}</p>
                    <p className="font-vt323 text-lg sm:text-xl lg:text-2xl text-zinc-200 leading-snug">
                      {m.instructions}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* TIER 5 (20m): QUICK FAQS */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(5)}
        >
          <div className="w-full max-w-3xl py-1">
            <div className="bg-[#06060b]/95 backdrop-blur-[2px] border-2 border-[#00e5ff]/50 border-t-4 border-t-[#00e5ff] p-4 sm:p-7 lg:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.9)]">
              <p className="font-pixel text-[10px] sm:text-xs lg:text-sm text-[#00e5ff] flex items-center gap-2 mb-3.5 sm:mb-5 tracking-wide">
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> 20m // QUICK FAQS
              </p>
              <div className="space-y-3.5 sm:space-y-5">
                {ACCOMMODATION_INFO.faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="bg-white/[0.04] border border-white/10 border-l-4 border-l-[#00e5ff] p-3.5 sm:p-5 lg:p-6"
                  >
                    <div className="flex items-start gap-2.5 mb-1.5 sm:mb-2">
                      <span className="shrink-0 font-pixel text-[9px] sm:text-[10px] px-2 py-0.5 bg-[#00e5ff]/20 border border-[#00e5ff]/60 text-[#00e5ff]">
                        Q{i + 1}
                      </span>
                      <p className="font-pixel text-[10px] sm:text-xs lg:text-sm text-[#00e5ff] leading-relaxed">
                        {faq.q}
                      </p>
                    </div>
                    <p className="font-vt323 text-xl sm:text-2xl lg:text-[28px] text-zinc-100 leading-snug pl-1">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* TIER 6 (23m): CRT HIGHLIGHT REEL & ARCADE CARTRIDGE FILMSTRIP */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(6)}
        >
          <div className="w-full max-w-5xl 2xl:max-w-6xl py-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-[clamp(0.4rem,1.2dvh,1rem)]">
              <span className="inline-flex items-center gap-2 px-3 py-1 sm:py-1.5 bg-[#06060b]/92 border-l-4 border-[#ff55a3] font-pixel text-[8px] sm:text-[9px] text-white shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                <Camera className="w-3.5 h-3.5 text-[#ffe600]" /> 22m // RETRO MEMORY HIGHLIGHTS
              </span>
              <CoinCollectible coinId="about-coin-3" amount={5} label="Hidden tower coin 3" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-[clamp(0.45rem,1.4dvh,1.25rem)] items-center">
              <button
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setLightboxImg(featuredImg);
                }}
                className="lg:col-span-5 group text-left cursor-pointer focus:outline-none"
              >
                <div className="bg-black border-4 border-[#ff55a3] group-hover:border-[#ffe600] p-[clamp(0.35rem,1dvh,0.65rem)] shadow-[0_0_30px_rgba(255,85,163,0.4)] transition-colors">
                  <div className="flex items-center justify-between px-1 pb-1 sm:pb-2 font-pixel text-[7px] sm:text-[8px]">
                    <span className="text-[#00e5ff] animate-pulse">
                      ▶ TAPE #{String(featuredGalleryIdx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[#ffe600]">CLICK TO EXPAND</span>
                  </div>
                  <div className="relative w-full h-[clamp(9.5rem,30dvh,16rem)] lg:h-auto lg:aspect-[16/10] bg-black overflow-hidden">
                    <Image
                      src={featuredImg.src}
                      alt={featuredImg.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="font-pixel text-[8px] sm:text-[9px] text-white mt-1.5 sm:mt-2 truncate">
                    {featuredImg.title}
                  </p>
                </div>
              </button>

              {/* Desktop (lg+): Full 4x2 grid */}
              <div className="hidden lg:grid lg:col-span-7 grid-cols-4 gap-3">
                {GALLERY_IMAGES.map((img, i) => {
                  const isActive = i === featuredGalleryIdx;
                  return (
                    <button
                      key={i}
                      type="button"
                      onMouseEnter={() => setFeaturedGalleryIdx(i)}
                      onClick={() => {
                        playSfx("blip");
                        setFeaturedGalleryIdx(i);
                        setLightboxImg(img);
                      }}
                      className={`group relative aspect-[4/3] bg-black border-2 overflow-hidden cursor-pointer transition-all duration-300 ${
                        isActive
                          ? "border-[#ffe600] -translate-y-1.5 shadow-[0_8px_18px_rgba(255,230,0,0.45)]"
                          : "border-[#00e5ff]/60 hover:border-[#ffe600] hover:-translate-y-1"
                      }`}
                      style={{
                        transform: i % 2 === 0 ? "rotate(-1deg)" : "rotate(1deg)",
                      }}
                    >
                      <Image
                        src={img.src}
                        alt={img.title}
                        fill
                        sizes="18vw"
                        loading="lazy"
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Compact / Mobile (< lg): 1-row endless bidirectional swipable marquee strip */}
              <div
                ref={galleryViewportRef}
                className="lg:hidden w-full overflow-hidden py-1.5 touch-pan-y select-none cursor-grab active:cursor-grabbing"
                onTouchStart={(e) => {
                  galleryPausedRef.current = true;
                  galleryTouchXRef.current = e.touches[0].clientX;
                  galleryDragDistRef.current = 0;
                }}
                onTouchMove={(e) => {
                  if (galleryTouchXRef.current === null) return;
                  const x = e.touches[0].clientX;
                  const dx = x - galleryTouchXRef.current;
                  galleryTouchXRef.current = x;
                  galleryDragDistRef.current += Math.abs(dx);
                  const el = galleryTrackRef.current;
                  if (!el) return;
                  const half = el.scrollWidth / 2;
                  if (half <= 0) return;
                  galleryOffsetRef.current += dx;
                  while (galleryOffsetRef.current > 0) galleryOffsetRef.current -= half;
                  while (galleryOffsetRef.current <= -half) galleryOffsetRef.current += half;
                  el.style.transform = `translate3d(${galleryOffsetRef.current}px, 0, 0)`;
                  syncSlideshowToMarquee();
                }}
                onTouchEnd={() => {
                  galleryTouchXRef.current = null;
                  galleryPausedRef.current = false;
                }}
                onTouchCancel={() => {
                  galleryTouchXRef.current = null;
                  galleryPausedRef.current = false;
                }}
                onMouseDown={(e) => {
                  galleryPausedRef.current = true;
                  galleryTouchXRef.current = e.clientX;
                  galleryDragDistRef.current = 0;
                }}
                onMouseMove={(e) => {
                  if (galleryTouchXRef.current === null) return;
                  const dx = e.clientX - galleryTouchXRef.current;
                  galleryTouchXRef.current = e.clientX;
                  galleryDragDistRef.current += Math.abs(dx);
                  const el = galleryTrackRef.current;
                  if (!el) return;
                  const half = el.scrollWidth / 2;
                  if (half <= 0) return;
                  galleryOffsetRef.current += dx;
                  while (galleryOffsetRef.current > 0) galleryOffsetRef.current -= half;
                  while (galleryOffsetRef.current <= -half) galleryOffsetRef.current += half;
                  el.style.transform = `translate3d(${galleryOffsetRef.current}px, 0, 0)`;
                  syncSlideshowToMarquee();
                }}
                onMouseUp={() => {
                  galleryTouchXRef.current = null;
                  galleryPausedRef.current = false;
                }}
                onMouseLeave={() => {
                  galleryTouchXRef.current = null;
                  galleryPausedRef.current = false;
                }}
              >
                <div ref={galleryTrackRef} className="flex w-max will-change-transform">
                  {[0, 1].map((copyIdx) => (
                    <div key={copyIdx} className="flex shrink-0 gap-2.5 pr-2.5">
                      {GALLERY_IMAGES.map((img, i) => {
                        const isActive = i === featuredGalleryIdx;
                        return (
                          <button
                            key={`${copyIdx}-${i}`}
                            type="button"
                            onClick={() => {
                              if (galleryDragDistRef.current > 8) return;
                              playSfx("blip");
                              setFeaturedGalleryIdx(i);
                              setLightboxImg(img);
                            }}
                            className={`relative w-24 sm:w-32 aspect-[4/3] shrink-0 bg-black border-2 overflow-hidden cursor-pointer ${
                              isActive
                                ? "border-[#ffe600] shadow-[0_0_12px_rgba(255,230,0,0.55)]"
                                : "border-[#00e5ff]/60"
                            }`}
                          >
                            <Image
                              src={img.src}
                              alt={img.title}
                              fill
                              sizes="130px"
                              loading="lazy"
                              className="object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TIER 7 (25m): SUMMIT STAGE CLEAR & EXIT LADDER TO MERCH */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pt-14 sm:pt-16 pb-2 px-3 sm:px-8 overflow-hidden will-change-transform"
          style={getTierStyle(7)}
        >
          <div className="flex flex-col items-center text-center p-3">
            <div className="px-4 py-1.5 bg-[#06060b]/92 border-2 border-[#00e5ff] font-pixel text-[10px] text-[#00e5ff] mb-4">
              ▲ 25m SUMMIT // {scrollPct >= 0.96 ? "STAGE CLEAR! PAULINE RESCUED ♥" : "ALMOST THERE!"}
            </div>
            <button
              type="button"
              onClick={triggerExitToMerch}
              className="group cursor-pointer focus:outline-none"
            >
              <div className="px-7 py-5 bg-[#06060b]/95 border-4 border-[#ff55a3] shadow-[8px_8px_0_#000] group-hover:border-[#ffe600] group-hover:scale-105 transition-all">
                <p className="font-pixel text-sm sm:text-base text-[#ffe600] mb-1.5">
                  NEXT PAGE (MERCH) →
                </p>
                <p className="font-vt323 text-lg sm:text-xl lg:text-3xl text-white">
                  {exitingOffScreen
                    ? "HEADING TO MERCH..."
                    : "CLICK OR PRESS SPACE TO ENTER MERCH"}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Gallery Lightbox (Fits cleanly below top navbar on all screens) */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 flex items-start sm:items-center justify-center pt-18 sm:pt-20 pb-4 px-4 overflow-y-auto overscroll-contain"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="my-auto relative max-w-3xl w-full max-h-[calc(100dvh-5.5rem)] sm:max-h-[calc(100dvh-6rem)] flex flex-col bg-[#09090d] border-4 border-[#ff55a3] p-3 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="font-pixel text-[10px] text-[#ffe600] truncate pr-2">
                {lightboxImg.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer shrink-0"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative w-full h-[clamp(160px,52dvh,540px)] bg-black shrink-0">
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
