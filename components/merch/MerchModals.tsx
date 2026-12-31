"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  RotateCw,
  ExternalLink,
  Ruler,
  MapPin,
  Sparkles,
  Clock,
  Shirt,
  Tag,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";
import {
  MERCH_ASSETS,
  MERCH_FORM_URL,
  NAME_PRINT_EXTRA_FEE,
  NORMAL_PRICES,
  OVERSIZED_SIZE_CHART,
  SALE_DISCOUNT_PCT,
  SALE_PRICES,
  XXL_EXTRA_FEE,
  getDiscountPercent,
  type TeeColor,
} from "./merch-data";
import { PixelCoinIcon } from "./MerchSprites";
import {
  CleanCouplePoster,
  CleanGridPoster,
  CleanModelShowcase,
} from "./CleanPostSalePosters";

export type ActiveModalType = null | "info" | "pricing" | "poster";
export type PosterModalItem = "group" | "grid" | "reel";

function getPosterMeta(item: PosterModalItem, isOfferActive: boolean) {
  if (item === "group") {
    return {
      title: isOfferActive ? "NEW YEAR DROP LOOKBOOK" : "D³ FEST LOOKBOOK",
      subtitle: "Red & Blue oversized tees worn live",
    };
  }
  if (item === "grid") {
    return {
      title: "FRONT & BACK DESIGN GUIDE",
      subtitle: "D³ Fest front emblem & Rainbow Road back art",
    };
  }
  return {
    title: "D³ FEST PROMO SHOWCASE",
    subtitle: "Official 240 GSM oversized cotton edition",
  };
}

interface MerchModalsProps {
  activeModal: ActiveModalType;
  onClose: () => void;
  selectedColor: TeeColor;
  onChangeColor: (color: TeeColor) => void;
  onOpenModal: (m: ActiveModalType) => void;
  countdownText: string;
  isOfferActive: boolean;
  playSfx: (
    t: "blip" | "coin" | "powerup" | "start" | "jump" | "laser" | "gameover"
  ) => void;
  posterItem: PosterModalItem;
}

export function MerchModals({
  activeModal,
  onClose,
  selectedColor,
  onChangeColor,
  countdownText,
  isOfferActive,
  playSfx,
  posterItem,
}: MerchModalsProps) {
  const [viewSide, setViewSide] = useState<"front" | "back">("front");
  const [previewName, setPreviewName] = useState("");
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1.25);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = React.useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    if (activeModal === "info") {
      setViewSide("front");
      setZoomOpen(false);
    }
  }, [activeModal]);

  useEffect(() => {
    if (!activeModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomOpen) setZoomOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModal, zoomOpen, onClose]);

  if (!activeModal) return null;

  const activePrices = isOfferActive ? SALE_PRICES : NORMAL_PRICES;
  const imgSrc =
    selectedColor === "red"
      ? viewSide === "front"
        ? MERCH_ASSETS.redFront
        : MERCH_ASSETS.redBack
      : viewSide === "front"
      ? MERCH_ASSETS.blueFront
      : MERCH_ASSETS.blueBack;

  const headerGradient =
    activeModal === "info"
      ? selectedColor === "red"
        ? "linear-gradient(90deg, #b91c1c 0%, #ef4444 100%)"
        : "linear-gradient(90deg, #1d4ed8 0%, #3b82f6 100%)"
      : activeModal === "pricing"
      ? "linear-gradient(90deg, #d97706 0%, #f59e0b 100%)"
      : "linear-gradient(90deg, #0f766e 0%, #14b8a6 100%)";

  const priceTiers = [
    {
      label: "Any Colour • No Name",
      badge: "RED OR BLUE",
      salePrice: SALE_PRICES.singleNoName,
      ogPrice: NORMAL_PRICES.singleNoName,
      color: "#dc2626",
      bg: "#fef2f2",
    },
    {
      label: "Any Colour • With Name",
      badge: `+₹${NAME_PRINT_EXTRA_FEE} NAME PRINT`,
      salePrice: SALE_PRICES.singleWithName,
      ogPrice: NORMAL_PRICES.singleWithName,
      color: "#d97706",
      bg: "#fffbeb",
    },
    {
      label: "Both Colours • No Name",
      badge: "RED + BLUE",
      salePrice: SALE_PRICES.bothNoName,
      ogPrice: NORMAL_PRICES.bothNoName,
      color: "#2563eb",
      bg: "#eff6ff",
    },
    {
      label: "Both Colours • With Name",
      badge: "BOTH + NAME",
      salePrice: SALE_PRICES.bothWithName,
      ogPrice: NORMAL_PRICES.bothWithName,
      color: "#7c3aed",
      bg: "#f5f3ff",
    },
  ];

  // Exact sampled fabric hex & bounds strictly below checkered finish line (0% overlap with Pac-Man/ghosts!)
  const patchBg = selectedColor === "red" ? "#942029" : "#1A3A74";
  const patchTop = selectedColor === "red" ? "84.0%" : "82.0%";
  const patchHeight = selectedColor === "red" ? "8.6%" : "8.0%";
  const cleanPreviewText = previewName.trim().toUpperCase();
  const posterMeta = getPosterMeta(posterItem, isOfferActive);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm pt-16 pb-3 px-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${
          activeModal === "poster"
            ? posterItem === "reel" && isOfferActive
              ? "max-w-[380px]"
              : "max-w-[460px]"
            : "max-w-3xl"
        } max-h-[86dvh] flex flex-col rounded-2xl bg-[#fffbf0] border-[4px] border-[#0f172a] shadow-[0_14px_0_rgba(15,23,42,0.58),0_26px_60px_rgba(0,0,0,0.48)] overflow-hidden animate-[merchModalPop_0.22s_cubic-bezier(0.2,1.2,0.3,1)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <style jsx>{`
          @keyframes merchModalPop {
            0% { transform: scale(0.92) translateY(10px); opacity: 0; }
            100% { transform: scale(1) translateY(0); opacity: 1; }
          }
          @keyframes btnGleam {
            0% { transform: translateX(-140%) skewX(-18deg); }
            100% { transform: translateX(220%) skewX(-18deg); }
          }
          .gleam-btn:hover .gleam-bar {
            animation: btnGleam 0.65s ease-out;
          }
        `}</style>

        {/* Header Bar */}
        <div
          className="relative shrink-0 flex items-center justify-between gap-2.5 px-4 py-2.5 border-b-[4px] border-[#0f172a] overflow-hidden"
          style={{ background: headerGradient }}
        >
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, #fff 0px, #fff 6px, transparent 6px, transparent 14px)",
            }}
          />
          <div className="relative flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/20 border-2 border-white/70 flex items-center justify-center shrink-0">
              {activeModal === "info" && (
                <Shirt className="w-4 h-4 text-[#fde047]" />
              )}
              {activeModal === "pricing" && (
                <Tag className="w-4 h-4 text-[#fde047]" />
              )}
              {activeModal === "poster" && (
                <Sparkles className="w-4 h-4 text-[#fde047]" />
              )}
            </span>
            <h2 className="font-sans font-black text-xs sm:text-base tracking-wider text-white truncate drop-shadow-[0_2px_0_rgba(0,0,0,0.35)]">
              {activeModal === "info" &&
                `D³ ${selectedColor.toUpperCase()} TEE • INFO`}
              {activeModal === "pricing" && "PRICING & PICKUP"}
              {activeModal === "poster" && posterMeta.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              onClose();
            }}
            className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center bg-[#ef4444] hover:bg-[#dc2626] hover:rotate-90 text-white border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] cursor-pointer shrink-0 transition-all"
            aria-label="Close modal"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 text-[#0f172a]">
          {/* ================= TEE DETAILS MODAL (100% INFO-ONLY, ZERO SELECTION CONTROLS!) ================= */}
          {activeModal === "info" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              {/* Left: Photo Showcase + Optional Name-on-Back Visual Preview */}
              <div className="flex flex-col items-center gap-2.5">
                <div className="relative w-full max-w-[300px] sm:max-w-[318px] aspect-square flex items-center justify-center select-none">
                  <div
                    className="absolute inset-0 rounded-2xl border-[3px] border-[#1e293b] shadow-[6px_6px_0_rgba(30,41,59,0.2)] overflow-hidden"
                    style={{
                      background:
                        selectedColor === "red"
                          ? "radial-gradient(circle at 50% 42%, #fffdf7 0%, #ffe4e6 100%)"
                          : "radial-gradient(circle at 50% 42%, #fffdf7 0%, #dbeafe 100%)",
                    }}
                  >
                    <div
                      className="absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          "radial-gradient(#0f172a 1.5px, transparent 1.5px)",
                        backgroundSize: "14px 14px",
                      }}
                    />
                  </div>
                  <div className="relative flex items-center justify-center w-[86%] h-[86%]">
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("blip");
                        setZoomLevel(1.25);
                        setPan({ x: 0, y: 0 });
                        setZoomOpen(true);
                      }}
                      className="relative inline-block max-w-full max-h-full cursor-zoom-in group focus:outline-none"
                      title="Open enlarged zoom view"
                      aria-label="Open T-shirt in zoom viewer"
                    >
                      <img
                        src={imgSrc}
                        alt={`D3 Fest ${selectedColor.toUpperCase()} Tee ${viewSide}`}
                        className="block w-full h-auto max-h-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.28)]"
                        draggable={false}
                      />
                      {/* Exact 1:1 cover over baked-in "YOUR NAME" only (checkered line, Pac-Man & ghosts 100% untouched!) */}
                      {viewSide === "back" && cleanPreviewText.length > 0 && (
                        <div
                          className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none"
                          style={{
                            top: patchTop,
                            width: "44%",
                            height: patchHeight,
                            backgroundColor: patchBg,
                            boxShadow: `0 0 3px 1.5px ${patchBg}`,
                            borderRadius: "4px",
                          }}
                        >
                          <span
                            className="font-sans font-black text-white uppercase tracking-wider text-center leading-none truncate px-1"
                            style={{
                              fontSize:
                                cleanPreviewText.length > 10
                                  ? "clamp(10px, 2.5vw, 13.5px)"
                                  : cleanPreviewText.length > 7
                                  ? "clamp(11px, 3vw, 16px)"
                                  : "clamp(13px, 3.4vw, 19px)",
                              textShadow:
                                "-1.5px -1.5px 0 #111, 1.5px -1.5px 0 #111, -1.5px 1.5px 0 #111, 1.5px 1.5px 0 #111, 0 2.5px 0 #111",
                            }}
                          >
                            {cleanPreviewText}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("blip");
                      setZoomLevel(1.25);
                      setPan({ x: 0, y: 0 });
                      setZoomOpen(true);
                    }}
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0f172a]/90 hover:bg-[#0f172a] text-[#fde047] border-2 border-white font-sans font-black text-[10px] tracking-wider shadow cursor-pointer"
                    title="Zoom & inspect T-shirt"
                  >
                    <Maximize2 className="w-3 h-3" />
                    ZOOM
                  </button>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#0f172a] text-[#fde047] font-sans font-black text-[10.5px] tracking-widest border-2 border-white">
                    {viewSide.toUpperCase()}
                  </span>
                  <span
                    className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-md text-white font-sans font-black text-[10.5px] tracking-wider border-2 border-[#0f172a]"
                    style={{
                      backgroundColor:
                        selectedColor === "red" ? "#dc2626" : "#2563eb",
                    }}
                  >
                    240 GSM
                  </span>
                </div>

                {/* Pure look/view controls */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("blip");
                      setViewSide((s) => (s === "front" ? "back" : "front"));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#fef08a] hover:bg-[#fde047] hover:-translate-y-0.5 border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] font-sans font-black text-xs text-[#0f172a] cursor-pointer transition-all"
                  >
                    <RotateCw className="w-3.5 h-3.5 stroke-[2.5]" />
                    FLIP TO {viewSide === "front" ? "BACK" : "FRONT"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("blip");
                      onChangeColor(selectedColor === "red" ? "blue" : "red");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:-translate-y-0.5 text-white border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] font-sans font-black text-xs cursor-pointer transition-all"
                    style={{
                      backgroundColor:
                        selectedColor === "red" ? "#2563eb" : "#dc2626",
                    }}
                  >
                    VIEW {selectedColor === "red" ? "BLUE" : "RED"} TEE
                  </button>
                </div>

                {/* Visual Name Previewer only (no radio toggle, no order state!) */}
                <div className="w-full max-w-[318px] p-2 rounded-xl bg-white border-2 border-[#0f172a]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="tee-name-preview"
                      className="font-sans font-black text-[10px] tracking-wider text-slate-700 uppercase"
                    >
                      Preview Name on Back
                    </label>
                    <span
                      className={`font-sans text-[10px] font-bold ${
                        previewName.length >= 14
                          ? "text-[#dc2626]"
                          : "text-slate-500"
                      }`}
                    >
                      {previewName.length}/14
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      id="tee-name-preview"
                      type="text"
                      maxLength={14}
                      value={previewName}
                      onChange={(e) => {
                        setPreviewName(e.target.value);
                        if (e.target.value.trim()) setViewSide("back");
                      }}
                      placeholder="Type any name to see how it looks..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#fffdf5] border-2 border-slate-300 focus:border-[#2563eb] font-sans font-black text-xs text-[#0f172a] uppercase tracking-wider focus:outline-none"
                    />
                    {previewName && (
                      <button
                        type="button"
                        onClick={() => setPreviewName("")}
                        className="px-2 rounded-lg bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 font-sans font-bold text-[10px] text-slate-600 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Strictly Non-Selectable Info Cards + Prices Under Every Size */}
              <div className="space-y-2.5">
                {/* Primary Price Strip (NO "Est." anywhere!) */}
                <div className="p-3 rounded-xl bg-gradient-to-r from-[#fef9c3] via-[#fffbeb] to-[#fef9c3] border-[3px] border-[#0f172a] shadow-[3px_3px_0_rgba(15,23,42,0.18)] flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      {isOfferActive && (
                        <>
                          <span className="px-1.5 py-0.5 rounded bg-[#dc2626] text-white font-sans font-black text-[9.5px] tracking-wider">
                            SALE
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#f59e0b] text-[#0f172a] font-sans font-black text-[9.5px] tracking-wider">
                            {SALE_DISCOUNT_PCT}% OFF
                          </span>
                        </>
                      )}
                      {!isOfferActive && (
                        <span className="font-sans font-extrabold text-[10px] tracking-wider text-slate-600 uppercase">
                          Official Price
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <PixelCoinIcon className="w-5 h-5" />
                      <span className="font-sans font-black text-2xl text-[#0f172a] leading-none">
                        ₹{activePrices.singleNoName}
                      </span>
                      {isOfferActive && (
                        <span className="font-sans font-bold text-base text-slate-400 line-through">
                          ₹{NORMAL_PRICES.singleNoName}
                        </span>
                      )}
                    </div>
                  </div>
                  {isOfferActive && countdownText && (
                    <div className="px-2 py-1 rounded-lg bg-[#0f172a] text-right shrink-0">
                      <div className="font-sans font-bold text-[9px] text-slate-300 uppercase">
                        Ends 1 Jan
                      </div>
                      <div className="font-sans font-black text-[10.5px] text-[#fde047]">
                        {countdownText}
                      </div>
                    </div>
                  )}
                </div>

                {/* NON-Selectable Available Sizes Grid with Prices Written Directly Under Each Box */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-sans font-black text-[10.5px] tracking-wider text-slate-700 uppercase">
                      Available Sizes &amp; Prices
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("blip");
                        setShowSizeChart((v) => !v);
                      }}
                      className="inline-flex items-center gap-1 font-sans font-extrabold text-[11px] text-[#2563eb] hover:underline cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" />
                      {showSizeChart ? "Hide Chart" : "Size Chart"}
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {OVERSIZED_SIZE_CHART.map((spec) => {
                      const priceNoName =
                        activePrices.singleNoName + spec.extraFee;
                      return (
                        <div key={spec.size} className="flex flex-col items-center">
                          <div className="w-full py-1.5 rounded-lg border-2 border-[#0f172a]/35 bg-white text-center select-text">
                            <div className="font-sans font-black text-xs text-[#0f172a] leading-none">
                              {spec.size}
                            </div>
                            <div className="font-sans font-bold text-[10px] text-slate-500 mt-0.5 leading-none">
                              {spec.chest}&quot;
                            </div>
                          </div>
                          <span className="mt-1 font-sans font-black text-[11px] text-[#0f172a] leading-none">
                            ₹{priceNoName}
                          </span>
                          {spec.extraFee > 0 && (
                            <span className="font-sans font-bold text-[9px] text-[#b45309] leading-tight">
                              +₹{spec.extraFee} XXL
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {showSizeChart && (
                    <div className="mt-2 rounded-lg overflow-hidden border-2 border-[#0f172a] bg-white">
                      <table className="w-full text-center font-sans text-[11px] border-collapse">
                        <thead>
                          <tr className="bg-[#0f172a] text-[#fde047] font-black">
                            <th className="py-1 px-2">SIZE</th>
                            <th className="py-1 px-2">CHEST</th>
                            <th className="py-1 px-2">LENGTH</th>
                            <th className="py-1 px-2">SLEEVE</th>
                          </tr>
                        </thead>
                        <tbody>
                          {OVERSIZED_SIZE_CHART.map((row) => (
                            <tr
                              key={row.size}
                              className="border-t border-slate-200 font-bold"
                            >
                              <td className="py-1 px-2 font-black">{row.size}</td>
                              <td className="py-1 px-2">{row.chest}&quot;</td>
                              <td className="py-1 px-2">{row.length}&quot;</td>
                              <td className="py-1 px-2">{row.sleeve}&quot;</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* All Pricing Details (Plain Info Rows) */}
                <div className="p-2.5 rounded-xl bg-white border-2 border-[#0f172a] space-y-1.5 text-xs font-sans">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-slate-600">Fabric</span>
                    <span className="font-black text-[#0f172a]">
                      240 GSM Oversized Cotton
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-dashed border-slate-200 pt-1.5">
                    <span className="font-bold text-slate-600">
                      Single + Name Print
                    </span>
                    <span className="font-black text-[#0f172a]">
                      ₹{activePrices.singleWithName}
                      {isOfferActive && (
                        <span className="ml-1 text-[10.5px] font-bold text-slate-400 line-through">
                          ₹{NORMAL_PRICES.singleWithName}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-dashed border-slate-200 pt-1.5">
                    <span className="font-bold text-slate-600">
                      Both Colours (No Name)
                    </span>
                    <span className="font-black text-[#0f172a]">
                      ₹{activePrices.bothNoName}
                      {isOfferActive && (
                        <span className="ml-1 text-[10.5px] font-bold text-slate-400 line-through">
                          ₹{NORMAL_PRICES.bothNoName}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-dashed border-slate-200 pt-1.5">
                    <span className="font-bold text-slate-600">
                      Both Colours (With Name)
                    </span>
                    <span className="font-black text-[#0f172a]">
                      ₹{activePrices.bothWithName}
                      {isOfferActive && (
                        <span className="ml-1 text-[10.5px] font-bold text-slate-400 line-through">
                          ₹{NORMAL_PRICES.bothWithName}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Pickup Notice */}
                <div className="p-2 rounded-lg bg-[#eff6ff] border border-[#2563eb] font-sans text-[11px] font-semibold text-[#1e3a8a] flex items-start gap-1.5 leading-snug">
                  <MapPin className="w-3.5 h-3.5 text-[#1d4ed8] shrink-0 mt-0.5" />
                  <span>
                    Select colour, size &amp; name inside the Google Form.
                    External buyers collect in person at{" "}
                    <strong>IIIT Bhubaneswar</strong> (5–7 Feb 2027).
                  </span>
                </div>

                {/* Direct Google Form Button */}
                <a
                  href={MERCH_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSfx("powerup")}
                  className="gleam-btn relative overflow-hidden w-full py-3 px-4 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white border-[3px] border-[#0f172a] shadow-[0_4px_0_#0f172a] font-sans font-black text-sm tracking-wider inline-flex items-center justify-center gap-2 active:translate-y-1 active:shadow-none transition-all"
                >
                  <span className="gleam-bar pointer-events-none absolute inset-y-0 left-0 w-12 bg-white/35 -translate-x-full" />
                  <span className="relative">BUY NOW</span>
                  <ExternalLink className="relative w-4 h-4 stroke-[2.5]" />
                </a>
              </div>
            </div>
          )}

          {/* ================= PRICING & PICKUP MODAL ================= */}
          {activeModal === "pricing" && (
            <div className="space-y-3">
              {isOfferActive && (
                <div className="px-3 py-2 rounded-xl bg-[#fef3c7] border-[2.5px] border-[#d97706] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-sans font-black text-xs text-[#92400e]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Sale ({SALE_DISCOUNT_PCT}% OFF) valid till 1 Jan 2027,
                      11:59 PM IST
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#0f172a] text-[#fde047] font-sans font-black text-[11px] tracking-wider">
                    {countdownText}
                  </span>
                </div>
              )}

              <div>
                <h3 className="font-sans font-black text-xs tracking-wide text-[#0f172a] mb-1.5 flex items-center gap-1.5 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-[#d97706]" />
                  240 GSM Oversized Tee Pricing
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {priceTiers.map((tier) => {
                    const pct = getDiscountPercent(tier.ogPrice, tier.salePrice);
                    return (
                      <div
                        key={tier.label}
                        className="p-2.5 rounded-xl border-2 border-[#0f172a] shadow-[3px_3px_0_rgba(15,23,42,0.16)] flex items-center justify-between gap-2"
                        style={{ backgroundColor: tier.bg }}
                      >
                        <div>
                          <div className="flex items-center gap-1 mb-0.5">
                            <span
                              className="inline-block px-1.5 py-0.5 rounded text-white font-sans font-black text-[9px] tracking-wider"
                              style={{ backgroundColor: tier.color }}
                            >
                              {tier.badge}
                            </span>
                            {isOfferActive && pct > 0 && (
                              <span className="inline-block px-1.5 py-0.5 rounded bg-[#f59e0b] text-[#0f172a] font-sans font-black text-[9px]">
                                {pct}% OFF
                              </span>
                            )}
                          </div>
                          <div className="font-sans font-extrabold text-xs sm:text-sm text-[#0f172a] leading-tight">
                            {tier.label}
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0 bg-white px-2 py-1 rounded-lg border-2 border-[#0f172a]">
                          <div className="flex items-center gap-1">
                            <PixelCoinIcon className="w-3.5 h-3.5" />
                            <span className="font-sans font-black text-sm text-[#0f172a] leading-none">
                              ₹{isOfferActive ? tier.salePrice : tier.ogPrice}
                            </span>
                          </div>
                          {isOfferActive && (
                            <span className="font-sans font-bold text-[10px] text-slate-400 line-through leading-none mt-0.5">
                              ₹{tier.ogPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="font-sans text-[11px] font-bold text-[#b45309] mt-1">
                  * Size XXL (46): +₹{XXL_EXTRA_FEE} extra. Combo name print rate
                  matches the official order form.
                </p>
              </div>

              <div>
                <h3 className="font-sans font-black text-xs tracking-wide text-[#0f172a] mb-1.5 flex items-center gap-1.5 uppercase">
                  <Ruler className="w-3.5 h-3.5 text-[#2563eb]" />
                  Oversized Size Chart (inches)
                </h3>
                <div className="rounded-xl overflow-hidden border-2 border-[#0f172a] bg-white shadow-[3px_3px_0_rgba(15,23,42,0.12)]">
                  <table className="w-full text-center font-sans text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#0f172a] text-[#fde047] font-black text-[10.5px] tracking-wider">
                        <th className="py-1.5 px-2">SIZE</th>
                        <th className="py-1.5 px-2">CHEST</th>
                        <th className="py-1.5 px-2">LENGTH</th>
                        <th className="py-1.5 px-2">SLEEVE</th>
                        <th className="py-1.5 px-2">EXTRA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {OVERSIZED_SIZE_CHART.map((row, idx) => (
                        <tr
                          key={row.size}
                          className={`border-t border-slate-200 font-bold ${
                            idx % 2 === 1 ? "bg-slate-50" : ""
                          }`}
                        >
                          <td className="py-1 px-2 font-black">{row.size}</td>
                          <td className="py-1 px-2">{row.chest}&quot;</td>
                          <td className="py-1 px-2">{row.length}&quot;</td>
                          <td className="py-1 px-2">{row.sleeve}&quot;</td>
                          <td className="py-1 px-2 text-[11px] font-extrabold text-[#b45309]">
                            {row.extraFee > 0 ? `+₹${row.extraFee}` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#eff6ff] border-2 border-[#2563eb] flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1d4ed8] shrink-0 mt-0.5" />
                <div className="font-sans text-xs leading-snug text-[#1e3a8a]">
                  <strong className="font-black text-[10.5px] tracking-wider text-[#1d4ed8] mr-1">
                    CAMPUS PICKUP:
                  </strong>
                  No home shipping. External buyers (or a representative) must
                  collect orders in person at{" "}
                  <strong>IIIT Bhubaneswar</strong> during{" "}
                  <strong>5, 6, 7 Feb 2027</strong>.
                </div>
              </div>

              <div className="flex justify-end">
                <a
                  href={MERCH_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSfx("powerup")}
                  className="gleam-btn relative overflow-hidden py-2.5 px-5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white border-[3px] border-[#0f172a] shadow-[0_3px_0_#0f172a] font-sans font-black text-xs tracking-wider inline-flex items-center gap-1.5"
                >
                  <span className="gleam-bar pointer-events-none absolute inset-y-0 left-0 w-10 bg-white/35 -translate-x-full" />
                  <span className="relative">BUY NOW</span>
                  <ExternalLink className="relative w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* ================= POSTER / SHOWCASE LIGHTBOX (Swaps to clean sale-free posters after sale!) ================= */}
          {activeModal === "poster" && (
            <div className="flex flex-col items-center gap-3">
              <div
                className={`w-full rounded-xl overflow-hidden border-[3px] border-[#0f172a] bg-[#0f172a] flex items-center justify-center shadow-[4px_4px_0_rgba(15,23,42,0.25)] ${
                  posterItem === "reel"
                    ? "aspect-[9/16] max-h-[62dvh] w-auto"
                    : "aspect-[4/5] max-h-[62dvh]"
                }`}
              >
                {posterItem === "group" &&
                  (isOfferActive ? (
                    <img
                      src={MERCH_ASSETS.posterGroup}
                      alt="D3 Fest New Year Drop Lookbook Poster"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <CleanCouplePoster />
                  ))}
                {posterItem === "grid" &&
                  (isOfferActive ? (
                    <img
                      src={MERCH_ASSETS.posterGrid}
                      alt="D3 Fest Front and Back Design Guide Poster"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <CleanGridPoster />
                  ))}
                {posterItem === "reel" &&
                  (isOfferActive ? (
                    <video
                      src={MERCH_ASSETS.promoCoupleVideo}
                      poster={MERCH_ASSETS.posterGroup}
                      autoPlay
                      loop
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <CleanModelShowcase />
                  ))}
              </div>
              <div className="w-full flex flex-wrap items-center justify-between gap-2">
                <p className="font-sans text-xs font-bold text-slate-600">
                  {posterMeta.subtitle}
                </p>
                <a
                  href={MERCH_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSfx("powerup")}
                  className="gleam-btn relative overflow-hidden py-2 px-4 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] font-sans font-black text-xs inline-flex items-center gap-1.5"
                >
                  <span className="gleam-bar pointer-events-none absolute inset-y-0 left-0 w-10 bg-white/35 -translate-x-full" />
                  <span className="relative">BUY NOW</span>
                  <ExternalLink className="relative w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= FULLSCREEN T-SHIRT ZOOM VIEWER ================= */}
      {zoomOpen && activeModal === "info" && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/92 backdrop-blur-sm flex flex-col items-center justify-between p-3 sm:p-5"
          onClick={(e) => {
            e.stopPropagation();
            setZoomOpen(false);
          }}
        >
          {/* Top toolbar */}
          <div
            className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-2 bg-[#0f172a] border-2 border-white/25 rounded-xl px-3 py-2 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <span className="font-sans font-black text-xs sm:text-sm tracking-wider text-[#fde047]">
                D³ {selectedColor.toUpperCase()} • {viewSide.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setViewSide((s) => (s === "front" ? "back" : "front"));
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-sans font-bold text-[11px] cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                FLIP
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx("blip");
                  onChangeColor(selectedColor === "red" ? "blue" : "red");
                }}
                className="px-2.5 py-1 rounded-lg font-sans font-bold text-[11px] text-white cursor-pointer"
                style={{
                  backgroundColor:
                    selectedColor === "red" ? "#2563eb" : "#dc2626",
                }}
              >
                {selectedColor === "red" ? "BLUE" : "RED"}
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
                }
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-sans font-black text-xs min-w-[44px] text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoomLevel((z) => Math.min(3, Number((z + 0.25).toFixed(2))))
                }
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomLevel(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-sans font-bold text-[10.5px] cursor-pointer"
              >
                RESET
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="ml-1 p-1.5 rounded-lg bg-[#ef4444] hover:bg-[#dc2626] text-white cursor-pointer"
                aria-label="Close zoom viewer"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Interactive pan/zoom canvas */}
          <div
            className="relative flex-1 w-full max-w-5xl flex items-center justify-center overflow-hidden select-none touch-none my-2"
            style={{ cursor: zoomLevel > 1 ? "grab" : "zoom-in" }}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => {
              e.preventDefault();
              setZoomLevel((z) =>
                Math.max(1, Math.min(3, Number((z - e.deltaY * 0.0015).toFixed(2))))
              );
            }}
            onPointerDown={(e) => {
              if (zoomLevel <= 1) return;
              dragRef.current = {
                x: e.clientX,
                y: e.clientY,
                ox: pan.x,
                oy: pan.y,
              };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              setPan({
                x: dragRef.current.ox + (e.clientX - dragRef.current.x),
                y: dragRef.current.oy + (e.clientY - dragRef.current.y),
              });
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerLeave={() => {
              dragRef.current = null;
            }}
          >
            <div
              className="relative inline-block transition-transform duration-75"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
              }}
            >
              <img
                src={imgSrc}
                alt={`Zoomed D3 Fest ${selectedColor} Tee ${viewSide}`}
                className="block max-h-[72dvh] max-w-[88vw] w-auto h-auto object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.6)]"
                draggable={false}
              />
              {viewSide === "back" && cleanPreviewText.length > 0 && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none"
                  style={{
                    top: patchTop,
                    width: "44%",
                    height: patchHeight,
                    backgroundColor: patchBg,
                    boxShadow: `0 0 4px 2px ${patchBg}`,
                    borderRadius: "4px",
                  }}
                >
                  <span
                    className="font-sans font-black text-white uppercase tracking-wider text-center leading-none truncate px-1"
                    style={{
                      fontSize:
                        cleanPreviewText.length > 10
                          ? "clamp(12px, 2.8vw, 22px)"
                          : "clamp(16px, 3.6vw, 28px)",
                      textShadow:
                        "-2px -2px 0 #111, 2px -2px 0 #111, -2px 2px 0 #111, 2px 2px 0 #111, 0 3px 0 #111",
                    }}
                  >
                    {cleanPreviewText}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p
            className="font-sans text-xs font-bold text-slate-300"
            onClick={(e) => e.stopPropagation()}
          >
            Use +/- or scroll wheel to zoom • Drag to pan when zoomed in
          </p>
        </div>
      )}
    </div>
  );
}
