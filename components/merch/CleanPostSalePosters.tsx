"use client";

import React, { useState, useEffect } from "react";
import { MERCH_ASSETS } from "./merch-data";

/** Clean left wall poster shown automatically after the sale ends (zero sale/price text) */
export function CleanCouplePoster({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden rounded-[2px]"
      style={{
        background:
          "radial-gradient(circle at 50% 45%, #1e293b 0%, #0f172a 72%, #020617 100%)",
      }}
    >
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(#fde047 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }}
      />
      <img
        src={MERCH_ASSETS.logo2}
        alt="D3 Fest"
        className={`relative w-[82%] h-auto object-contain ${
          compact ? "mt-2" : "mt-5"
        }`}
        draggable={false}
      />
      <img
        src={MERCH_ASSETS.coupleModels}
        alt="D3 Fest Red and Blue oversized tees"
        className="relative w-[96%] flex-1 object-contain object-bottom min-h-0"
        draggable={false}
      />
      <div
        className={`relative w-full text-center bg-[#facc15] text-[#0f172a] font-sans font-black tracking-wider border-t-2 border-[#0f172a] ${
          compact ? "py-1 text-[7px]" : "py-2 text-xs"
        }`}
      >
        OFFICIAL MERCH • 240 GSM
      </div>
    </div>
  );
}

/** Clean center-left 4-tee grid poster shown automatically after the sale ends (zero sale/price text) */
export function CleanGridPoster({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden rounded-[2px]"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #fffdf7 0%, #e0f2fe 58%, #dbeafe 100%)",
      }}
    >
      <img
        src={MERCH_ASSETS.logo2}
        alt="D3 Fest"
        className={`relative w-[78%] h-auto object-contain ${
          compact ? "mt-2" : "mt-4"
        }`}
        draggable={false}
      />
      <div
        className={`relative grid grid-cols-2 w-full flex-1 items-center justify-items-center min-h-0 ${
          compact ? "gap-0.5 px-1 py-1" : "gap-3 px-4 py-3"
        }`}
      >
        <img
          src={MERCH_ASSETS.redFront}
          alt="Red tee front"
          className="w-full h-full object-contain drop-shadow"
          draggable={false}
        />
        <img
          src={MERCH_ASSETS.blueFront}
          alt="Blue tee front"
          className="w-full h-full object-contain drop-shadow"
          draggable={false}
        />
        <img
          src={MERCH_ASSETS.redBack}
          alt="Red tee back"
          className="w-full h-full object-contain drop-shadow"
          draggable={false}
        />
        <img
          src={MERCH_ASSETS.blueBack}
          alt="Blue tee back"
          className="w-full h-full object-contain drop-shadow"
          draggable={false}
        />
      </div>
      <div
        className={`relative w-full text-center bg-[#0f172a] text-[#fde047] font-sans font-black tracking-wider ${
          compact ? "py-1 text-[6.5px]" : "py-2 text-xs"
        }`}
      >
        RED &amp; BLUE EDITIONS
      </div>
    </div>
  );
}

/** Clean center-right looping showcase replacing the "SALE" video after sale ends */
export function CleanModelShowcase({ compact = false }: { compact?: boolean }) {
  const slides = [
    { src: MERCH_ASSETS.modelRed, label: "RED EDITION", bg: "#7f1d1d" },
    { src: MERCH_ASSETS.modelBlue, label: "BLUE EDITION", bg: "#1e3a8a" },
    { src: MERCH_ASSETS.coupleModels, label: "OVERSIZED FIT", bg: "#0f172a" },
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setIdx((i) => (i + 1) % slides.length), 2400);
    return () => window.clearInterval(t);
  }, [slides.length]);

  const current = slides[idx];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-end overflow-hidden rounded-[2px] transition-colors duration-500"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${current.bg} 0%, #090d16 100%)`,
      }}
    >
      <img
        key={current.src}
        src={current.src}
        alt={current.label}
        className="w-[94%] flex-1 object-contain object-bottom min-h-0 mt-1"
        draggable={false}
      />
      <div
        className={`relative w-full text-center bg-[#fffdf5] text-[#0f172a] font-sans font-black tracking-wider border-t-2 border-[#0f172a] ${
          compact ? "py-1 text-[6.5px]" : "py-2 text-xs"
        }`}
      >
        {current.label}
      </div>
    </div>
  );
}
