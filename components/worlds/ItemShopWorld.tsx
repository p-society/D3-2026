"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MERCH_ITEMS, type MerchItem } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { PixelAvatar, type AvatarAnimState } from "@/components/arcade/PixelAvatar";
import { CoinCollectible } from "@/components/arcade/CoinCollectible";
import {
  ShoppingBag,
  Bell,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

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
      <div className="w-9 h-9 rounded-full bg-[#22c55e] border-2 border-[#15803d] shadow-sm" />
      <div className="w-7 h-5 bg-[#ec4899] border-2 border-[#be185d] -mt-1 rounded-b-md" />
    </div>
  );
}

export function ItemShopWorld() {
  const router = useRouter();
  const { state, collectCoin, hasCollectedCoin } = usePlayer();
  const { playSfx } = useRetroAudio();

  // 2D Store coordinates in %
  const [pos, setPos] = useState({ x: 32, y: 74 });
  const [facing, setFacing] = useState<"right" | "left">("right");
  const [avatarState, setAvatarState] = useState<AvatarAnimState>("shop");

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MerchItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("L");
  const [reservedId, setReservedId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [notified, setNotified] = useState(false);

  // Near blue checkout counter on the left (x: 10..26, y: 24..58)
  const nearShopkeeper = pos.x < 30 && pos.y >= 24 && pos.y <= 60;
  // Near hidden coin by top shelf
  const nearCoin = Math.hypot(pos.x - 42, pos.y - 26) < 12;
  // Proper front/exit door with red welcome mat at bottom-left-center (x: 24..38, y >= 82)
  const atExitDoor = pos.x >= 22 && pos.x <= 40 && pos.y >= 82;

  useEffect(() => {
    if (nearCoin && !hasCollectedCoin("merch-coin-1")) {
      collectCoin("merch-coin-1", 5);
    }
  }, [nearCoin, collectCoin, hasCollectedCoin]);

  useEffect(() => {
    if (atExitDoor) {
      playSfx("powerup");
      router.push("/sponsors");
    }
  }, [atExitDoor, playSfx, router]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (dx !== 0) setFacing(dx > 0 ? "right" : "left");
    setAvatarState("run");
    setPos((p) => ({
      x: Math.min(90, Math.max(8, p.x + dx)),
      y: Math.min(88, Math.max(24, p.y + dy)),
    }));
    window.setTimeout(() => setAvatarState("shop"), 140);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (catalogOpen || selectedItem) {
        if (e.key === "Escape") {
          setSelectedItem(null);
          setCatalogOpen(false);
        }
        return;
      }

      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        movePlayer(0, -6);
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        movePlayer(0, 6);
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        movePlayer(-6, 0);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        movePlayer(6, 0);
      } else if (
        (e.key === "e" || e.key === "E" || e.key === "Enter") &&
        nearShopkeeper
      ) {
        e.preventDefault();
        playSfx("coin");
        setCatalogOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [movePlayer, nearShopkeeper, catalogOpen, selectedItem, playSfx]);

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    playSfx("coin");
    setNotified(true);
    setTimeout(() => {
      setNotified(false);
      setEmail("");
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#e0f2fe] text-slate-900 pt-20 pb-16 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Light Theme Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border-2 border-[#3b82f6] text-[#1d4ed8] font-pixel text-[9px] mb-1.5 shadow-sm">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>WORLD 04 // D³ MART ITEM SHOP</span>
            </div>
            <h1 className="font-pixel text-xl sm:text-3xl text-slate-900">
              OFFICIAL MERCH STORE
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setCatalogOpen(true);
            }}
            className="px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 shadow-[4px_4px_0_#0f172a] cursor-pointer"
          >
            SEE ITEMS
          </button>
        </div>

        {/* 2D Light-Theme PokeMart-Style Store */}
        <div
          className="relative w-full h-[480px] sm:h-[540px] bg-white border-4 border-slate-800 shadow-[8px_8px_0_rgba(15,23,42,0.2)] overflow-hidden mb-5"
          style={{
            backgroundImage:
              "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {/* Top Cream Wall with Yellow & Blue Trim */}
          <div className="absolute top-0 left-0 right-0 h-20 bg-[#fefce8] border-b-8 border-[#60a5fa] flex items-center justify-between px-4 sm:px-8 z-10">
            <div className="w-12 h-8 bg-white border-2 border-red-400 flex items-center justify-center font-pixel text-[6px] text-red-500">
              POSTER
            </div>

            {/* Wall Display Shelves */}
            <div className="flex items-center gap-4">
              <div className="px-3 py-2 bg-slate-100 border-2 border-slate-400 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-sky-500" />
                <span className="font-pixel text-[7px] text-slate-700 ml-1">
                  SHELF A
                </span>
              </div>
              <CoinCollectible coinId="merch-coin-1" amount={5} label="Store coin" />
              <div className="hidden sm:flex px-3 py-2 bg-slate-100 border-2 border-slate-400 items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="w-3 h-3 rounded-full bg-pink-500" />
                <span className="font-pixel text-[7px] text-slate-700 ml-1">
                  COOLER
                </span>
              </div>
            </div>

            <div className="hidden sm:block font-pixel text-[8px] text-[#1d4ed8]">
              D³ MART
            </div>
          </div>

          {/* Light-Blue Diamond Center Walkway */}
          <div
            className="absolute left-0 right-0 top-[36%] h-[34%] bg-[#bae6fd] border-y-4 border-[#38bdf8] pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 14px, transparent 14px, transparent 28px)",
            }}
          />

          {/* Left Blue Checkout Counter + Shopkeeper */}
          <div
            className="absolute left-3 sm:left-6 top-[22%] flex items-center gap-2 z-20"
          >
            <div className="flex flex-col items-center">
              {nearShopkeeper ? (
                <button
                  type="button"
                  onClick={() => {
                    playSfx("coin");
                    setCatalogOpen(true);
                  }}
                  className="mb-1 px-2.5 py-1 bg-[#22c55e] text-white font-pixel text-[8px] font-bold border-2 border-slate-900 shadow-md cursor-pointer animate-bounce"
                >
                  SEE ITEMS [E]
                </button>
              ) : (
                <div className="mb-1 px-2 py-1 bg-[#fde047] text-slate-900 font-pixel text-[7px] font-bold border-2 border-slate-900 shadow-md animate-bounce whitespace-nowrap">
                  ↓ WALK TO SHOPKEEPER
                </div>
              )}
              <PixelShopkeeper />
              <span className="font-pixel text-[7px] text-slate-800 bg-white/90 px-1 border border-slate-400">
                CLERK
              </span>
            </div>

            <div className="w-10 sm:w-12 h-36 bg-[#6366f1] border-4 border-[#312e81] flex flex-col items-center justify-between py-2 shadow-md">
              <div className="w-6 h-5 bg-slate-100 border border-slate-700" />
              <span className="font-pixel text-[6px] text-white -rotate-90 whitespace-nowrap">
                COUNTER
              </span>
              <div className="w-6 h-2 bg-amber-300" />
            </div>
          </div>

          {/* Center Display Island Racks */}
          <div className="absolute left-[46%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-24 sm:w-28 h-16 bg-white border-4 border-slate-400 shadow-md flex flex-col items-center justify-center z-10 pointer-events-none">
            <div className="flex gap-1.5 mb-1">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
            </div>
            <span className="font-pixel text-[6px] text-slate-600">HOODIES</span>
          </div>

          <div className="absolute left-[72%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-24 sm:w-28 h-16 bg-white border-4 border-slate-400 shadow-md flex flex-col items-center justify-center z-10 pointer-events-none">
            <div className="flex gap-1.5 mb-1">
              <span className="w-3 h-3 rounded-full bg-sky-500" />
              <span className="w-3 h-3 rounded-full bg-pink-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-400" />
            </div>
            <span className="font-pixel text-[6px] text-slate-600">LOOT</span>
          </div>

          {/* Seating Table with Blue & Yellow Cushions */}
          <div className="hidden sm:flex absolute left-[60%] bottom-8 -translate-x-1/2 items-center gap-2 z-10 pointer-events-none">
            <div className="flex flex-col gap-2">
              <div className="w-5 h-5 bg-[#38bdf8] border-2 border-slate-700" />
              <div className="w-5 h-5 bg-[#fde047] border-2 border-slate-700" />
            </div>
            <div className="w-20 h-12 bg-[#e2e8f0] border-4 border-white shadow-md" />
            <div className="flex flex-col gap-2">
              <div className="w-5 h-5 bg-[#fde047] border-2 border-slate-700" />
              <div className="w-5 h-5 bg-[#38bdf8] border-2 border-slate-700" />
            </div>
          </div>

          {/* 4 Corner Potted Plants */}
          <div className="absolute right-4 top-20 z-10">
            <PottedPlant />
          </div>
          <div className="absolute left-3 bottom-3 z-10">
            <PottedPlant />
          </div>
          <div className="absolute right-4 bottom-3 z-10">
            <PottedPlant />
          </div>

          {/* Proper Front / Exit Door with Red Welcome Mat */}
          <button
            type="button"
            onClick={() => {
              playSfx("powerup");
              router.push("/sponsors");
            }}
            className="absolute left-[31%] bottom-0 -translate-x-1/2 flex flex-col items-center cursor-pointer z-20 group"
            aria-label="Exit Door to Sponsors"
          >
            <div className="w-20 h-6 bg-[#ef4444] border-2 border-[#991b1b] flex items-center justify-center mb-0.5 group-hover:scale-105 transition-transform">
              <span className="font-pixel text-[6px] text-white">MAT</span>
            </div>
            <div className="w-24 h-6 bg-[#1e293b] border-t-4 border-x-4 border-slate-600 flex items-center justify-center">
              <span className="font-pixel text-[7px] text-[#39ff14]">
                EXIT DOOR →
              </span>
            </div>
          </button>

          {/* Walkable Player Avatar */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-100 pointer-events-none"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <PixelAvatar
              avatarId={state.selectedAvatar}
              state={avatarState}
              size={54}
              facing={facing}
              reducedMotion={state.reducedMotion}
            />
          </div>
        </div>

        {/* Light-Theme Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border-2 border-slate-800 p-3.5 shadow-sm">
          <div className="grid grid-cols-3 gap-1 w-28">
            <div />
            <button
              type="button"
              onClick={() => movePlayer(0, -7)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-800 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Up"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => movePlayer(-7, 0)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-800 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => movePlayer(0, 7)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-800 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Down"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => movePlayer(7, 0)}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-800 text-slate-900 flex justify-center cursor-pointer"
              aria-label="Walk Right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <p className="font-vt323 text-xl text-slate-700">
            Walk left to the Clerk to see items • Walk onto the red Welcome Mat / Exit Door for Sponsors!
          </p>

          <button
            type="button"
            onClick={() => {
              playSfx("coin");
              setCatalogOpen(true);
            }}
            className="px-4 py-2 bg-[#22c55e] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 cursor-pointer"
          >
            SEE ITEMS
          </button>
        </div>
      </div>

      {/* Light-Theme Merch Catalog Modal */}
      {catalogOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setCatalogOpen(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white text-slate-900 border-4 border-slate-900 p-5 sm:p-6 shadow-2xl"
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
                    Click any item to inspect sizes &amp; details!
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
                      onClick={() => {
                        playSfx("blip");
                        setSelectedItem(item);
                        setSelectedSize(item.sizes?.[0] ?? "STD");
                      }}
                      className="w-full py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-pixel text-[9px] font-bold border border-slate-900 cursor-pointer"
                    >
                      INSPECT ITEM
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-sky-50 border-2 border-[#38bdf8] p-4 text-center">
              <p className="font-pixel text-[10px] text-[#0284c7] mb-2 flex items-center justify-center gap-1.5">
                <Bell className="w-3.5 h-3.5" /> GET DROP NOTIFIED
              </p>
              {notified ? (
                <p className="font-pixel text-[10px] text-emerald-700 flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> RADAR SUBSCRIBED! DROP ALERT SET.
                </p>
              ) : (
                <form
                  onSubmit={handleNotify}
                  className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@example.com"
                    className="flex-1 bg-white border border-slate-400 px-3 py-1.5 text-slate-900 font-vt323 text-lg outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#0284c7] text-white font-pixel text-[9px] font-bold border border-slate-900 cursor-pointer"
                  >
                    NOTIFY ME
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Individual Item Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[95] bg-slate-900/80 flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-lg bg-white text-slate-900 border-4 border-slate-900 p-5"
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
            <div className="relative w-full h-48 bg-slate-50 border border-slate-200 mb-4">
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
              onClick={() => {
                playSfx("coin");
                setReservedId(selectedItem.id);
              }}
              className="w-full py-2.5 bg-[#22c55e] text-white font-pixel text-[10px] font-bold border-2 border-slate-900 cursor-pointer"
            >
              {reservedId === selectedItem.id
                ? `INTEREST LOGGED (${selectedSize})`
                : `PRE-ORDER INTEREST (${selectedSize})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
