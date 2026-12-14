"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MERCH_ITEMS, type MerchItem } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { PixelAvatar, type AvatarAnimState } from "@/components/arcade/PixelAvatar";
import { CoinCollectible } from "@/components/arcade/CoinCollectible";
import {
  ShoppingBag,
  ShoppingCart,
  Bell,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Trash2,
  Eye,
} from "lucide-react";

interface CartEntry {
  item: MerchItem;
  size: string;
  qty: number;
}

interface FloatingSparkle {
  id: number;
  x: number;
  y: number;
  text: string;
}

const SHELF_POSITIONS: { itemIdx: number; x: number; y: number; accent: string }[] = [
  { itemIdx: 0, x: 50, y: 36, accent: "#ec4899" },
  { itemIdx: 1, x: 79, y: 36, accent: "#0284c7" },
  { itemIdx: 2, x: 52, y: 65, accent: "#eab308" },
  { itemIdx: 3, x: 81, y: 65, accent: "#16a34a" },
];

function parsePrice(priceStr: string): number {
  const num = parseInt(priceStr.replace(/[^0-9]/g, ""), 10);
  return Number.isNaN(num) ? 0 : num;
}

function PixelShopkeeper() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={46}
      height={46}
      shapeRendering="crispEdges"
      aria-label="Store Clerk"
    >
      <rect x="4" y="1" width="8" height="2" fill="#1d4ed8" />
      <rect x="3" y="3" width="10" height="1" fill="#60a5fa" />
      <rect x="4" y="4" width="8" height="4" fill="#fde68a" />
      <rect x="6" y="5" width="1" height="1" fill="#1f2937" />
      <rect x="9" y="5" width="1" height="1" fill="#1f2937" />
      <rect x="3" y="8" width="10" height="5" fill="#2563eb" />
      <rect x="5" y="9" width="6" height="4" fill="#ffffff" />
    </svg>
  );
}

function PottedPlant() {
  return (
    <div className="flex flex-col items-center pointer-events-none select-none">
      <div className="w-8 h-8 rounded-full bg-[#22c55e] border-2 border-[#15803d] shadow-sm" />
      <div className="w-6 h-4 bg-[#ec4899] border-2 border-[#be185d] -mt-1 rounded-b-md" />
    </div>
  );
}

export function ItemShopWorld() {
  const router = useRouter();
  const { state, collectCoin, hasCollectedCoin } = usePlayer();
  const { playSfx } = useRetroAudio();

  const floorRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: 30, y: 76 });
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const nextSparkleIdRef = useRef(1);

  const [pos, setPos] = useState({ x: 30, y: 76 });
  const [facing, setFacing] = useState<"right" | "left">("right");
  const [avatarState, setAvatarState] = useState<AvatarAnimState>("shop");

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MerchItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("L");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [orderCompleted, setOrderCompleted] = useState(false);

  const [email, setEmail] = useState("");
  const [notified, setNotified] = useState(false);
  const [npcPos, setNpcPos] = useState({ x: 60, dir: 1 as 1 | -1 });
  const [tickerBlink, setTickerBlink] = useState(false);
  const [sparkles, setSparkles] = useState<FloatingSparkle[]>([]);

  const spawnSparkle = useCallback((x: number, y: number, text: string) => {
    const id = nextSparkleIdRef.current++;
    setSparkles((prev) => [...prev.slice(-6), { id, x, y, text }]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
    }, 950);
  }, []);

  // Patrolling NPC shopper + LED sign blink
  useEffect(() => {
    if (state.reducedMotion) return;
    const t = window.setInterval(() => {
      setTickerBlink((b) => !b);
      setNpcPos((prev) => {
        const nx = prev.x + prev.dir * 1.3;
        if (nx >= 86) return { x: 86, dir: -1 };
        if (nx <= 40) return { x: 40, dir: 1 };
        return { x: nx, dir: prev.dir };
      });
    }, 180);
    return () => window.clearInterval(t);
  }, [state.reducedMotion]);

  // Solid collision check (blocks walking through the checkout counter on the left)
  const isBlocked = (nx: number, ny: number) => {
    // Counter zone: x < 23, y between 24 and 58
    if (nx < 23 && ny >= 24 && ny <= 58) return true;
    return false;
  };

  // Smooth 60fps movement loop (Keyboard held keys OR Click-to-Walk target)
  useEffect(() => {
    let lastTs = 0;
    let rafId = 0;
    let wasMoving = false;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const modalOpen = Boolean(catalogOpen || checkoutOpen || selectedItem);
      if (!modalOpen) {
        const k = keysRef.current;
        let dx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
        let dy = (k.down ? 1 : 0) - (k.up ? 1 : 0);

        if (dx !== 0 || dy !== 0) {
          targetPosRef.current = null;
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;
        } else if (targetPosRef.current) {
          const tx = targetPosRef.current.x - posRef.current.x;
          const ty = targetPosRef.current.y - posRef.current.y;
          const dist = Math.hypot(tx, ty);
          if (dist < 1.5) {
            targetPosRef.current = null;
          } else {
            dx = tx / dist;
            dy = ty / dist;
          }
        }

        if (dx !== 0 || dy !== 0) {
          const speed = 34; // % per second
          const cur = posRef.current;
          let nx = Math.min(92, Math.max(8, cur.x + dx * speed * dt));
          let ny = Math.min(89, Math.max(22, cur.y + dy * speed * dt));

          if (isBlocked(nx, cur.y)) nx = cur.x;
          if (isBlocked(nx, ny)) ny = cur.y;

          posRef.current = { x: nx, y: ny };
          setPos({ x: nx, y: ny });
          if (Math.abs(dx) > 0.1) setFacing(dx > 0 ? "right" : "left");
          if (!wasMoving) {
            setAvatarState("run");
            wasMoving = true;
          }
        } else if (wasMoving) {
          setAvatarState("shop");
          wasMoving = false;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [catalogOpen, checkoutOpen, selectedItem]);

  // Proximity detection
  const nearShopkeeper = pos.x < 30 && pos.y >= 24 && pos.y <= 62;
  const nearCoin = Math.hypot(pos.x - 42, pos.y - 24) < 11;
  const atExitMat = pos.x >= 21 && pos.x <= 39 && pos.y >= 82;

  const nearestShelf = SHELF_POSITIONS.find(
    (s) => Math.hypot(pos.x - s.x, pos.y - s.y) < 13
  );

  useEffect(() => {
    if (nearCoin && !hasCollectedCoin("merch-coin-1")) {
      collectCoin("merch-coin-1", 5);
      spawnSparkle(42, 20, "+5 COINS!");
    }
  }, [nearCoin, collectCoin, hasCollectedCoin, spawnSparkle]);

  const openItemInspect = useCallback(
    (item: MerchItem) => {
      playSfx("blip");
      setSelectedItem(item);
      setSelectedSize(item.sizes?.[0] ?? "STD");
    },
    [playSfx]
  );

  // Keyboard WASD / Arrows + [E] / [Enter] context interaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (catalogOpen || checkoutOpen || selectedItem) {
        if (e.key === "Escape") {
          setSelectedItem(null);
          setCatalogOpen(false);
          setCheckoutOpen(false);
        }
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") {
        e.preventDefault();
        keysRef.current.up = true;
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        keysRef.current.down = true;
      } else if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        keysRef.current.left = true;
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        keysRef.current.right = true;
      } else if (key === "e" || key === "enter") {
        e.preventDefault();
        if (atExitMat) {
          playSfx("powerup");
          router.push("/sponsors");
        } else if (nearestShelf) {
          const item = MERCH_ITEMS[nearestShelf.itemIdx];
          if (item) openItemInspect(item);
        } else if (nearShopkeeper) {
          playSfx("coin");
          setCheckoutOpen(true);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") keysRef.current.up = false;
      else if (key === "arrowdown" || key === "s") keysRef.current.down = false;
      else if (key === "arrowleft" || key === "a") keysRef.current.left = false;
      else if (key === "arrowright" || key === "d") keysRef.current.right = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    atExitMat,
    catalogOpen,
    checkoutOpen,
    nearShopkeeper,
    nearestShelf,
    openItemInspect,
    playSfx,
    router,
    selectedItem,
  ]);

  const nudgePlayer = (dx: number, dy: number) => {
    targetPosRef.current = null;
    const cur = posRef.current;
    let nx = Math.min(92, Math.max(8, cur.x + dx));
    let ny = Math.min(89, Math.max(22, cur.y + dy));
    if (isBlocked(nx, cur.y)) nx = cur.x;
    if (isBlocked(nx, ny)) ny = cur.y;
    posRef.current = { x: nx, y: ny };
    setPos({ x: nx, y: ny });
    if (dx !== 0) setFacing(dx > 0 ? "right" : "left");
  };

  const handleFloorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = floorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tx = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const ty = Math.min(89, Math.max(22, ((e.clientY - rect.top) / rect.height) * 100));
    targetPosRef.current = { x: tx, y: ty };
  };

  const addToBasket = (item: MerchItem, size: string) => {
    playSfx("coin");
    setOrderCompleted(false);
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id && c.size === size);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id && c.size === size ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { item, size, qty: 1 }];
    });
    spawnSparkle(posRef.current.x, posRef.current.y - 8, `+1 ${item.name.split(" ")[0]}!`);
    setSelectedItem(null);
  };

  const removeFromBasket = (id: string, size: string) => {
    playSfx("blip");
    setCart((prev) => prev.filter((c) => !(c.item.id === id && c.size === size)));
  };

  const totalItems = cart.reduce((acc, c) => acc + c.qty, 0);
  const rawTotal = cart.reduce((acc, c) => acc + parsePrice(c.item.price) * c.qty, 0);

  const handleCompleteReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/merch-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          items: cart.map((c) => `${c.item.id}:${c.size}x${c.qty}`),
        }),
      });
    } catch {
      // Graceful offline fallback
    }
    playSfx("powerup");
    setOrderCompleted(true);
    setNotified(true);
    setCart([]);
    spawnSparkle(24, 34, "ORDER LOGGED! ★");
  };

  return (
    <div className="min-h-screen bg-[#e0f2fe] text-slate-900 pt-20 pb-20 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* TOP SHOP GAME MARQUEE + CLEAR "SEE ITEMS" BUTTONS */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border-4 border-slate-900 p-4 shadow-[6px_6px_0_#0f172a]">
          <div>
            <h1 className="font-pixel text-lg sm:text-2xl text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#1d4ed8]" />
              <span>OFFICIAL MERCH</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSfx("coin");
                setCheckoutOpen(true);
              }}
              className="px-3.5 py-2.5 bg-amber-300 hover:bg-amber-200 text-slate-900 font-pixel text-[9px] font-bold border-2 border-slate-900 shadow-[4px_4px_0_#0f172a] flex items-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>
                BASKET ({totalItems}) {rawTotal > 0 ? `• ₹${rawTotal}` : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx("blip");
                setCatalogOpen(true);
              }}
              className="px-4 py-2.5 bg-[#22c55e] hover:bg-[#16a34a] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 shadow-[4px_4px_0_#0f172a] flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>SEE ALL ITEMS ({MERCH_ITEMS.length})</span>
            </button>
          </div>
        </div>

        {/* 2D INTERACTIVE LIGHT-THEME STORE ARENA (Click-to-Walk + WASD + 4 Merch Racks + Clerk) */}
        <div
          ref={floorRef}
          onClick={handleFloorClick}
          className="relative w-full h-[clamp(360px,62dvh,560px)] bg-white border-4 border-slate-900 shadow-[8px_8px_0_#0f172a] overflow-hidden cursor-crosshair select-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {/* Top Store LED Banner */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-0 left-0 right-0 h-20 bg-[#fefce8] border-b-8 border-[#3b82f6] flex items-center justify-between px-3 sm:px-6 z-20"
          >
            <div
              className={`px-2.5 py-1 border-2 font-pixel text-[7px] transition-colors ${
                tickerBlink
                  ? "bg-[#ec4899] border-slate-900 text-white"
                  : "bg-slate-900 border-[#ec4899] text-[#ec4899]"
              }`}
            >
              OPEN 24/7
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-900 border-2 border-[#38bdf8] text-[#39ff14] font-pixel text-[7px]">
                <Sparkles className="w-3 h-3 animate-spin" />
                <span>CLICK FLOOR OR USE WASD TO SHOP • COLLECT COINS</span>
              </div>
              <CoinCollectible coinId="merch-coin-1" amount={5} label="Store coin" />
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx("blip");
                setCatalogOpen(true);
              }}
              className="px-2.5 py-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-pixel text-[8px] border-2 border-slate-900 cursor-pointer"
            >
              SEE ITEMS
            </button>
          </div>

          {/* Checkerboard Shop Floor */}
          <div
            className="absolute left-0 right-0 top-[30%] h-[42%] bg-[#bae6fd]/75 border-y-4 border-[#38bdf8] pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 14px, transparent 14px, transparent 28px)",
            }}
          />

          {/* Left Checkout Counter & Shopkeeper Clerk */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              playSfx("coin");
              setCheckoutOpen(true);
            }}
            className="absolute left-1.5 sm:left-6 top-[23%] sm:top-[22%] flex items-center gap-1.5 sm:gap-2 z-20 cursor-pointer scale-[0.72] origin-top-left sm:scale-100"
          >
            <div className="flex flex-col items-center">
              {nearShopkeeper ? (
                <span className="mb-1 px-2.5 py-1 bg-[#22c55e] text-white font-pixel text-[7px] font-bold border-2 border-slate-900 shadow-md animate-bounce whitespace-nowrap">
                  CHECKOUT [E]
                </span>
              ) : (
                <span className="mb-1 px-2 py-1 bg-[#fde047] text-slate-900 font-pixel text-[7px] font-bold border-2 border-slate-900 shadow-md whitespace-nowrap">
                  {totalItems > 0 ? `BAG: ${totalItems} → PAY` : "CLERK DESK"}
                </span>
              )}
              <div className={state.reducedMotion ? "" : "animate-[avatarIdle_1.1s_steps(2)_infinite]"}>
                <PixelShopkeeper />
              </div>
              <span className="font-pixel text-[6px] text-slate-800 bg-white/95 px-1 border border-slate-900">
                CLERK
              </span>
            </div>

            <div className="w-11 sm:w-12 h-36 bg-[#6366f1] border-4 border-[#312e81] flex flex-col items-center justify-between py-2 shadow-md">
              <div
                className={`w-6 h-5 border border-slate-900 flex items-center justify-center font-pixel text-[6px] ${
                  tickerBlink ? "bg-[#39ff14] text-black" : "bg-slate-900 text-[#39ff14]"
                }`}
              >
                ₹
              </div>
              <span className="font-pixel text-[6px] text-white -rotate-90 whitespace-nowrap">
                REGISTER
              </span>
              <div className="w-6 h-2 bg-amber-300" />
            </div>
          </div>

          {/* 4 INTERACTIVE MERCH DISPLAY RACKS (ALL 4 MERCH ITEMS!) */}
          {SHELF_POSITIONS.map((shelf) => {
            const item = MERCH_ITEMS[shelf.itemIdx];
            if (!item) return null;
            const isNear = nearestShelf?.itemIdx === shelf.itemIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openItemInspect(item);
                }}
                style={{ left: `${shelf.x}%`, top: `${shelf.y}%`, borderColor: shelf.accent }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[clamp(68px,21vw,144px)] bg-white hover:bg-yellow-50 border-[3px] sm:border-4 p-1 sm:p-2 shadow-[3px_3px_0_#0f172a] sm:shadow-[4px_4px_0_#0f172a] flex flex-col items-center z-20 cursor-pointer transition-transform ${
                  isNear ? "scale-105 ring-4 ring-yellow-300" : "hover:scale-105"
                }`}
              >
                {isNear && (
                  <span className="absolute -top-4 sm:-top-5 px-1.5 sm:px-2 py-0.5 bg-[#22c55e] text-white font-pixel text-[5px] sm:text-[6px] border border-slate-900 animate-bounce whitespace-nowrap">
                    PRESS [E] OR CLICK
                  </span>
                )}
                <div className="relative w-9 h-8 sm:w-16 sm:h-14 mb-0.5 sm:mb-1">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-pixel text-[6px] text-slate-900 truncate w-full text-center">
                  {item.name.split(" ")[0]} {item.name.split(" ")[1] ?? ""}
                </span>
                <span
                  className="font-pixel text-[7px] px-1.5 py-0.5 text-white mt-0.5"
                  style={{ backgroundColor: shelf.accent }}
                >
                  {item.price}
                </span>
              </button>
            );
          })}

          {/* Patrolling NPC Shopper */}
          <div
            className="absolute top-[52%] -translate-x-1/2 -translate-y-1/2 z-15 pointer-events-none transition-all duration-150"
            style={{ left: `${npcPos.x}%` }}
          >
            <div className="mb-0.5 px-1.5 py-0.5 bg-white border border-slate-800 font-pixel text-[5px] text-slate-800 whitespace-nowrap">
              {npcPos.dir === 1 ? "COOL DRIP!" : "NEED HOODIE!"}
            </div>
            <PixelAvatar
              avatarId="female"
              state="run"
              size={36}
              facing={npcPos.dir === 1 ? "right" : "left"}
              reducedMotion={state.reducedMotion}
            />
          </div>

          {/* 3 Potted Plants */}
          <div className="absolute right-4 top-22 z-10">
            <PottedPlant />
          </div>
          <div className="absolute left-3 bottom-3 z-10">
            <PottedPlant />
          </div>
          <div className="absolute right-4 bottom-3 z-10">
            <PottedPlant />
          </div>

          {/* Floating Sparkles / Popups */}
          {sparkles.map((sp) => (
            <div
              key={sp.id}
              className="absolute -translate-x-1/2 pointer-events-none z-40 px-2 py-0.5 bg-yellow-300 border-2 border-slate-900 font-pixel text-[7px] text-slate-900 animate-bounce"
              style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
            >
              {sp.text}
            </div>
          ))}

          {/* Exit Door + Red Welcome Mat (Requires Click or [E] — no accidental redirect!) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playSfx("powerup");
              router.push("/sponsors");
            }}
            className="absolute left-[30%] bottom-0 -translate-x-1/2 flex flex-col items-center cursor-pointer z-20 group"
            aria-label="Exit Door to Sponsors"
          >
            {atExitMat && (
              <span className="mb-1 px-2 py-0.5 bg-rose-500 text-white font-pixel text-[6px] border border-slate-900 animate-bounce">
                PRESS [E] TO EXIT →
              </span>
            )}
            <div className="w-20 h-5 bg-[#ef4444] border-2 border-[#991b1b] flex items-center justify-center mb-0.5 group-hover:scale-105 transition-transform">
              <span className="font-pixel text-[6px] text-white">MAT</span>
            </div>
            <div className="w-24 h-6 bg-[#1e293b] border-t-4 border-x-4 border-slate-600 flex items-center justify-center">
              <span className="font-pixel text-[7px] text-[#39ff14]">EXIT →</span>
            </div>
          </button>

          {/* Walkable Player Avatar + Floating Bag Badge */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            {totalItems > 0 && (
              <div className="mb-0.5 px-1.5 py-0.5 bg-amber-300 border border-slate-900 font-pixel text-[6px] text-slate-900 text-center">
                BAG:{totalItems}
              </div>
            )}
            <PixelAvatar
              avatarId={state.selectedAvatar}
              state={avatarState}
              size={52}
              facing={facing}
              reducedMotion={state.reducedMotion}
            />
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border-4 border-slate-900 p-3.5 shadow-[4px_4px_0_#0f172a]">
          <div className="grid grid-cols-3 gap-1 w-28">
            <div />
            <button
              type="button"
              onClick={() => nudgePlayer(0, -8)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-900 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Up"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => nudgePlayer(-8, 0)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-900 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgePlayer(0, 8)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-900 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Down"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgePlayer(8, 0)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-900 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <p className="font-vt323 text-xl text-slate-700">
            Click anywhere to walk • Press <strong>[E]</strong> near any rack or the Clerk • Or click <strong>SEE ALL ITEMS</strong>!
          </p>

          <button
            type="button"
            onClick={() => {
              playSfx("coin");
              setCatalogOpen(true);
            }}
            className="px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 cursor-pointer"
          >
            SEE ITEMS ({MERCH_ITEMS.length})
          </button>
        </div>

        {/* ALWAYS-VISIBLE QUICK SHELF STRIP (Clear option to see items immediately!) */}
        <div className="bg-white border-4 border-slate-900 p-4 sm:p-5 shadow-[6px_6px_0_#0f172a]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-2 border-b-2 border-slate-200">
            <h2 className="font-pixel text-xs sm:text-sm text-[#1d4ed8]">
              QUICK SHELF // ALL {MERCH_ITEMS.length} OFFICIAL ITEMS
            </h2>
            <button
              type="button"
              onClick={() => {
                playSfx("blip");
                setCatalogOpen(true);
              }}
              className="font-pixel text-[8px] text-rose-600 hover:underline cursor-pointer"
            >
              OPEN FULL CATALOG →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MERCH_ITEMS.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 border-2 border-slate-900 p-3 flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="font-vt323 text-sm text-slate-600">{item.category}</span>
                    <span className={`font-pixel text-[7px] px-1.5 py-0.5 ${item.tagColor}`}>
                      {item.tag}
                    </span>
                  </div>
                  <div className="relative w-full h-32 bg-white border border-slate-300 mb-2">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-2"
                    />
                  </div>
                  <h3 className="font-pixel text-[10px] text-slate-900 mb-1">{item.name}</h3>
                  <p className="font-vt323 text-base text-slate-600 line-clamp-2 mb-2">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <span className="font-pixel text-xs text-[#1d4ed8]">{item.price}</span>
                  <button
                    type="button"
                    onClick={() => openItemInspect(item)}
                    className="px-3 py-1.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-pixel text-[8px] border border-slate-900 cursor-pointer"
                  >
                    INSPECT / ADD
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULL INVENTORY CATALOG MODAL (Navbar-safe) */}
      {catalogOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/75 backdrop-blur-sm flex items-start justify-center pt-18 sm:pt-20 pb-4 px-3 sm:px-6 overflow-y-auto"
          onClick={() => setCatalogOpen(false)}
        >
          <div
            className="my-auto w-full max-w-5xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto bg-white text-slate-900 border-4 border-slate-900 p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3 mb-5">
              <div className="flex items-center gap-3">
                <PixelShopkeeper />
                <div>
                  <h2 className="font-pixel text-sm sm:text-base text-[#1d4ed8]">
                    D³ MART INVENTORY // OFFICIAL MERCH
                  </h2>
                  <p className="font-vt323 text-lg text-slate-600">
                    Inspect items, pick sizes, and add them to your shopping basket!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCatalogOpen(false)}
                className="p-1.5 bg-red-100 border border-red-500 text-red-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {MERCH_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50 border-2 border-slate-300 hover:border-[#2563eb] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-vt323 text-sm text-slate-500">
                        {item.category}
                      </span>
                      <span className={`font-pixel text-[8px] px-1.5 py-0.5 ${item.tagColor}`}>
                        {item.tag}
                      </span>
                    </div>
                    <div className="relative w-full h-36 bg-white border border-slate-200 mb-3">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <h3 className="font-pixel text-xs text-slate-900 mb-1">
                      {item.name}
                    </h3>
                    <p className="font-vt323 text-base text-slate-600 line-clamp-2 mb-3">
                      {item.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-pixel text-sm text-[#1d4ed8]">
                        {item.price}
                      </span>
                      <span className="font-vt323 text-sm text-emerald-700">
                        {item.sizes?.join(" / ")}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openItemInspect(item)}
                      className="w-full py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-pixel text-[9px] font-bold border border-slate-900 cursor-pointer"
                    >
                      INSPECT ITEM
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* CHECKOUT COUNTER / BASKET MODAL (Navbar-safe) */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-[94] bg-slate-900/80 backdrop-blur-sm flex items-start justify-center pt-18 sm:pt-20 pb-4 px-4 overflow-y-auto"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="my-auto w-full max-w-xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto bg-white text-slate-900 border-4 border-slate-900 p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-3">
                <PixelShopkeeper />
                <div>
                  <h2 className="font-pixel text-xs sm:text-sm text-[#1d4ed8]">
                    CLERK CHECKOUT // YOUR BASKET ({totalItems})
                  </h2>
                  <p className="font-vt323 text-lg text-slate-600">
                    Reserve your D³ Fest &apos;26 merch drop!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 bg-red-100 border border-red-500 text-red-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderCompleted ? (
              <div className="p-5 bg-emerald-50 border-2 border-emerald-500 text-center space-y-2">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-pixel text-xs text-emerald-800">
                  RESERVATION LOGGED! THANK YOU FOR SHOPPING AT D³ MART!
                </p>
                <p className="font-vt323 text-lg text-emerald-700">
                  We&apos;ll notify {email || "your email"} as soon as pre-orders go live.
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div className="p-6 bg-slate-50 border-2 border-dashed border-slate-300 text-center space-y-3">
                <p className="font-pixel text-[10px] text-slate-700">
                  YOUR BASKET IS EMPTY!
                </p>
                <p className="font-vt323 text-lg text-slate-600">
                  Walk up to any display rack in the store or click SEE ITEMS to add merch.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setCatalogOpen(true);
                  }}
                  className="px-4 py-2 bg-[#2563eb] text-white font-pixel text-[9px] border-2 border-slate-900 cursor-pointer"
                >
                  BROWSE ALL ITEMS
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 mb-4">
                  {cart.map((c) => (
                    <div
                      key={`${c.item.id}-${c.size}`}
                      className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 border-2 border-slate-200"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 bg-white border border-slate-300 shrink-0">
                          <Image
                            src={c.item.image}
                            alt={c.item.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-pixel text-[9px] text-slate-900 truncate">
                            {c.item.name}
                          </p>
                          <p className="font-vt323 text-base text-slate-600">
                            Size: {c.size} • Qty: {c.qty} • {c.item.price}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(c.item.id, c.size)}
                        className="p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between p-3 bg-sky-50 border-2 border-sky-300 mb-4 font-pixel text-xs">
                  <span>TOTAL</span>
                  <span className="text-[#1d4ed8]">₹{rawTotal}</span>
                </div>

                <form onSubmit={handleCompleteReservation} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="player@example.com for drop alert"
                      className="flex-1 bg-white border-2 border-slate-400 px-3 py-2 text-slate-900 font-vt323 text-lg outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white font-pixel text-[9px] font-bold border-2 border-slate-900 cursor-pointer"
                    >
                      RESERVE BASKET
                    </button>
                  </div>
                </form>
              </>
            )}

            {notified && !orderCompleted && (
              <p className="mt-3 font-pixel text-[9px] text-emerald-700 flex items-center gap-1">
                <Bell className="w-3.5 h-3.5" /> Drop alert active!
              </p>
            )}
          </div>
        </div>
      )}

      {/* INDIVIDUAL ITEM INSPECT MODAL (Navbar-safe) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[95] bg-slate-900/80 flex items-start justify-center pt-18 sm:pt-20 pb-4 px-4 overflow-y-auto"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="my-auto w-full max-w-lg max-h-[calc(100dvh-5.5rem)] overflow-y-auto bg-white text-slate-900 border-4 border-slate-900 p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-4">
              <span className="font-pixel text-[10px] text-[#1d4ed8]">
                ITEM INSPECT // {selectedItem.category}
              </span>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1 bg-red-100 border border-red-500 text-red-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative w-full h-44 bg-slate-50 border border-slate-200 mb-4">
              <Image
                src={selectedItem.image}
                alt={selectedItem.name}
                fill
                className="object-contain p-3"
              />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-pixel text-sm text-slate-900">
                {selectedItem.name}
              </h3>
              <span className="font-pixel text-base text-[#1d4ed8]">
                {selectedItem.price}
              </span>
            </div>
            <p className="font-vt323 text-lg text-slate-700 mb-3">
              {selectedItem.description}
            </p>
            {selectedItem.sizes && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedItem.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 py-1 font-pixel text-[9px] border cursor-pointer ${
                      selectedSize === sz
                        ? "bg-[#2563eb] text-white border-slate-900 font-bold"
                        : "bg-slate-100 text-slate-800 border-slate-300"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => addToBasket(selectedItem, selectedSize)}
              className="w-full py-2.5 bg-[#22c55e] hover:bg-[#16a34a] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 cursor-pointer"
            >
              ADD TO BASKET ({selectedSize}) — {selectedItem.price}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
