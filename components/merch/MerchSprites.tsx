"use client";

import React from "react";

export function PixelCoinIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="3" y="0" width="6" height="1" fill="#7c4700" />
      <rect x="2" y="1" width="8" height="1" fill="#7c4700" />
      <rect x="1" y="2" width="10" height="8" fill="#7c4700" />
      <rect x="2" y="10" width="8" height="1" fill="#7c4700" />
      <rect x="3" y="11" width="6" height="1" fill="#7c4700" />
      <rect x="3" y="1" width="6" height="10" fill="#facc15" />
      <rect x="2" y="2" width="8" height="8" fill="#facc15" />
      <rect x="3" y="2" width="2" height="2" fill="#fef9c3" />
      <rect x="5" y="3" width="2" height="6" fill="#ca8a04" />
      <rect x="4" y="4" width="1" height="4" fill="#d97706" />
      <rect x="7" y="4" width="1" height="4" fill="#d97706" />
    </svg>
  );
}

/** Cute 2D pixel-art red-cap explorer matching the boutique reference art */
export function ShopBackpackerSprite({
  facing,
  moving,
  stepFrame,
}: {
  facing: "left" | "right";
  moving: boolean;
  stepFrame: number; // 0 or 1
}) {
  const legA = moving ? (stepFrame === 0 ? -2 : 2) : 0;
  const legB = moving ? (stepFrame === 0 ? 2 : -2) : 0;
  const armSwing = moving ? (stepFrame === 0 ? 2 : -2) : 0;
  const bob = moving ? (stepFrame === 0 ? -2 : 0) : 0;

  return (
    <svg
      viewBox="0 0 28 38"
      width="68"
      height="92"
      shapeRendering="crispEdges"
      className="block drop-shadow-[0_2px_0_rgba(35,45,59,0.22)]"
      style={{
        transform: facing === "left" ? "scaleX(-1)" : "none",
      }}
      aria-label="Player 1 character"
    >
      <g transform={`translate(0, ${bob})`}>
        {/* Backpack (behind character) */}
        <rect x="3" y="17" width="6" height="10" fill="#232d3b" />
        <rect x="4" y="18" width="4" height="8" fill="#8b4d2b" />
        <rect x="4" y="19" width="3" height="3" fill="#a8623a" />
        <rect x="4" y="23" width="4" height="1" fill="#5c3119" />

        {/* Red Cap Outline & Crown */}
        <rect x="8" y="2" width="11" height="2" fill="#232d3b" />
        <rect x="6" y="4" width="15" height="2" fill="#232d3b" />
        <rect x="5" y="6" width="19" height="4" fill="#232d3b" />
        <rect x="8" y="3" width="11" height="2" fill="#d92b2b" />
        <rect x="7" y="5" width="13" height="3" fill="#e53935" />
        {/* White front panel & logo patch */}
        <rect x="13" y="4" width="5" height="3" fill="#f8fafc" />
        <rect x="15" y="5" width="2" height="1" fill="#d92b2b" />
        {/* Cap bill sticking right */}
        <rect x="16" y="8" width="8" height="2" fill="#b71c1c" />
        <rect x="17" y="7" width="6" height="1" fill="#ef4444" />

        {/* Hair / Sideburns */}
        <rect x="6" y="10" width="5" height="5" fill="#232d3b" />
        <rect x="7" y="10" width="3" height="4" fill="#4b2a19" />
        <rect x="10" y="10" width="2" height="2" fill="#4b2a19" />

        {/* Head / Face */}
        <rect x="9" y="10" width="10" height="7" fill="#232d3b" />
        <rect x="10" y="10" width="8" height="6" fill="#f6c79c" />
        {/* Cheek shade */}
        <rect x="10" y="14" width="2" height="1" fill="#e8aa7b" />
        {/* Ear */}
        <rect x="8" y="12" width="2" height="2" fill="#f0b685" />
        {/* Eyes */}
        <rect x="13" y="12" width="1" height="2" fill="#232d3b" />
        <rect x="16" y="12" width="1" height="2" fill="#232d3b" />
        {/* Mouth */}
        <rect x="14" y="15" width="2" height="1" fill="#a8623a" />

        {/* Torso: Blue Jacket + White Tee */}
        <rect x="8" y="17" width="11" height="9" fill="#232d3b" />
        <rect x="9" y="18" width="9" height="7" fill="#2563eb" />
        {/* White tee center */}
        <rect x="13" y="18" width="4" height="7" fill="#f8fafc" />
        {/* Jacket collar & zipper line */}
        <rect x="10" y="18" width="3" height="2" fill="#60a5fa" />
        <rect x="17" y="18" width="1" height="6" fill="#1d4ed8" />
        {/* Red backpack strap */}
        <rect x="9" y="18" width="2" height="5" fill="#dc2626" />

        {/* Back Arm */}
        <g transform={`translate(${-armSwing}, 0)`}>
          <rect x="17" y="19" width="3" height="6" fill="#232d3b" />
          <rect x="18" y="20" width="1" height="3" fill="#2563eb" />
          <rect x="18" y="23" width="2" height="2" fill="#f6c79c" />
        </g>

        {/* Front Arm */}
        <g transform={`translate(${armSwing}, 0)`}>
          <rect x="10" y="20" width="4" height="6" fill="#232d3b" />
          <rect x="11" y="20" width="2" height="3" fill="#3b82f6" />
          <rect x="11" y="23" width="2" height="2" fill="#f6c79c" />
        </g>

        {/* Shorts */}
        <rect x="8" y="25" width="11" height="5" fill="#232d3b" />
        <rect x="9" y="26" width="4" height="3" fill="#3b82f6" />
        <rect x="14" y="26" width="4" height="3" fill="#2563eb" />
        <rect x="12" y="28" width="3" height="2" fill="#1e3a8a" />

        {/* Back Leg & Sneaker */}
        <g transform={`translate(${legB}, 0)`}>
          <rect x="14" y="29" width="4" height="5" fill="#232d3b" />
          <rect x="15" y="29" width="2" height="4" fill="#f6c79c" />
          <rect x="14" y="33" width="6" height="4" fill="#232d3b" />
          <rect x="15" y="34" width="4" height="1" fill="#dc2626" />
          <rect x="15" y="35" width="4" height="1" fill="#f8fafc" />
        </g>

        {/* Front Leg & Sneaker */}
        <g transform={`translate(${legA}, 0)`}>
          <rect x="9" y="29" width="4" height="5" fill="#232d3b" />
          <rect x="10" y="29" width="2" height="4" fill="#f6c79c" />
          <rect x="8" y="33" width="6" height="4" fill="#232d3b" />
          <rect x="9" y="34" width="4" height="1" fill="#ef4444" />
          <rect x="9" y="35" width="4" height="1" fill="#f8fafc" />
        </g>
      </g>
    </svg>
  );
}

/** Friendly Merch Cashier NPC behind the right checkout desk */
export function CashierNpcSprite({ happy }: { happy?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 38"
      width="88"
      height="104"
      shapeRendering="crispEdges"
      className="block"
      aria-label="Merch Cashier NPC"
    >
      {/* Hair back */}
      <rect x="8" y="7" width="16" height="10" fill="#232d3b" />
      <rect x="9" y="8" width="14" height="8" fill="#5c3621" />

      {/* White Visor Cap */}
      <rect x="7" y="3" width="18" height="5" fill="#232d3b" />
      <rect x="8" y="4" width="16" height="3" fill="#f8fafc" />
      {/* Visor Brim */}
      <rect x="4" y="7" width="14" height="3" fill="#232d3b" />
      <rect x="5" y="8" width="12" height="1" fill="#cbd5e1" />
      <rect x="9" y="5" width="12" height="1" fill="#2563eb" />

      {/* Face */}
      <rect x="9" y="10" width="14" height="10" fill="#232d3b" />
      <rect x="10" y="11" width="12" height="8" fill="#f6c79c" />
      {/* Side bangs */}
      <rect x="10" y="10" width="2" height="3" fill="#5c3621" />
      <rect x="20" y="10" width="2" height="4" fill="#5c3621" />
      {/* Ear */}
      <rect x="22" y="13" width="2" height="3" fill="#e8aa7b" />
      {/* Blush */}
      <rect x="10" y="15" width="2" height="1" fill="#f59e9e" />
      <rect x="19" y="15" width="2" height="1" fill="#f59e9e" />
      {/* Eyes */}
      <rect x="12" y="13" width="1.5" height="2" fill="#232d3b" />
      <rect x="17" y="13" width="1.5" height="2" fill="#232d3b" />
      {/* Happy smile */}
      <rect x="13" y="17" width="4" height="1" fill="#232d3b" />
      {happy && <rect x="14" y="16" width="2" height="1" fill="#f8fafc" />}

      {/* Neck & Collar */}
      <rect x="12" y="19" width="8" height="3" fill="#232d3b" />
      <rect x="13" y="20" width="6" height="2" fill="#f6c79c" />

      {/* White Shirt & Dark Apron */}
      <rect x="6" y="21" width="20" height="17" fill="#232d3b" />
      <rect x="7" y="22" width="18" height="15" fill="#f8fafc" />
      {/* Apron */}
      <rect x="10" y="22" width="12" height="15" fill="#334155" />
      <rect x="11" y="23" width="10" height="13" fill="#475569" />
      {/* Apron straps */}
      <rect x="10" y="22" width="2" height="5" fill="#1e293b" />
      <rect x="20" y="22" width="2" height="5" fill="#1e293b" />
      {/* Name badge */}
      <rect x="13" y="28" width="5" height="2" fill="#fde047" />
      {/* Left hand on counter */}
      <rect x="4" y="29" width="4" height="4" fill="#232d3b" />
      <rect x="5" y="30" width="3" height="2" fill="#f6c79c" />
      {/* Right hand resting */}
      <rect x="23" y="31" width="4" height="4" fill="#232d3b" />
      <rect x="24" y="32" width="2" height="2" fill="#f6c79c" />
    </svg>
  );
}

/** Retro pixel cash register for the checkout counter */
export function CashRegisterSprite() {
  return (
    <svg
      viewBox="0 0 28 24"
      width="82"
      height="70"
      shapeRendering="crispEdges"
      className="block"
      aria-hidden="true"
    >
      {/* Top display pole & screen */}
      <rect x="4" y="1" width="9" height="6" fill="#232d3b" />
      <rect x="5" y="2" width="7" height="4" fill="#475569" />
      <rect x="6" y="3" width="5" height="2" fill="#86efac" />
      <rect x="7" y="7" width="3" height="3" fill="#232d3b" />
      <rect x="8" y="7" width="1" height="3" fill="#64748b" />
      {/* Register body */}
      <rect x="2" y="10" width="22" height="10" fill="#232d3b" />
      <rect x="3" y="11" width="20" height="8" fill="#64748b" />
      <rect x="3" y="11" width="18" height="2" fill="#94a3b8" />
      {/* Keypad buttons */}
      <rect x="13" y="13" width="8" height="4" fill="#334155" />
      <rect x="14" y="14" width="1.5" height="1" fill="#fde047" />
      <rect x="16.5" y="14" width="1.5" height="1" fill="#f8fafc" />
      <rect x="19" y="14" width="1.5" height="1" fill="#4ade80" />
      <rect x="14" y="15.5" width="1.5" height="1" fill="#f8fafc" />
      <rect x="16.5" y="15.5" width="1.5" height="1" fill="#f8fafc" />
      <rect x="19" y="15.5" width="1.5" height="1" fill="#f87171" />
      {/* Cash drawer base */}
      <rect x="1" y="18" width="25" height="5" fill="#232d3b" />
      <rect x="2" y="19" width="23" height="3" fill="#475569" />
      <rect x="11" y="20" width="5" height="1" fill="#e2e8f0" />
    </svg>
  );
}

/** Realistic wooden hanger rendered BEHIND the shirt collar so only the hook loops over the rail and inner neck arch shows! */
export function WoodenHanger() {
  return (
    <svg
      viewBox="0 0 80 34"
      className="w-[74px] h-[32px] block mx-auto relative pointer-events-none"
      aria-hidden="true"
    >
      {/* Brushed steel hook curving cleanly over & wrapping onto the chrome rail */}
      <path
        d="M 40 19 L 40 11 C 40 6 46 5.5 46 2.8 C 46 0.9 43.2 0.8 40 0.8 C 35.8 0.8 34 2.8 34 5.8 C 34 7.8 35.2 8.8 36.6 9.1"
        fill="none"
        stroke="#0f172a"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 40 19 L 40 11 C 40 6 46 5.5 46 2.8 C 46 0.9 43.2 0.8 40 0.8 C 35.8 0.8 34 2.8 34 5.8 C 34 7.8 35.2 8.8 36.6 9.1"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Brass swivel collar */}
      <rect
        x="37.5"
        y="15"
        width="5"
        height="4"
        rx="1"
        fill="#b45309"
        stroke="#2c1f16"
        strokeWidth="1.2"
      />
      {/* Sculpted dark wooden shoulders tucked INSIDE/BEHIND the tee neckline */}
      <path
        d="M 40 18 L 76 31 L 72 33.5 L 40 26 L 8 33.5 L 4 31 Z"
        fill="#9a5b25"
        stroke="#2c1f16"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Subtle warm top rim lighting */}
      <path
        d="M 40 20 L 66 29.5"
        stroke="#e09e5a"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/** Mini curved chrome hook + wooden hanger shoulder for packed back/middle hanging shirts */
export function MiniBackHanger() {
  return (
    <svg
      viewBox="0 0 40 20"
      className="w-[38px] h-[19px] block mx-auto relative pointer-events-none"
      aria-hidden="true"
    >
      <path
        d="M 20 12 L 20 7 C 20 3.8 23.8 3.6 23.8 1.8 C 23.8 0.6 22 0.5 20 0.5 C 17.5 0.5 16.4 1.8 16.4 3.6"
        fill="none"
        stroke="#0f172a"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 20 12 L 20 7 C 20 3.8 23.8 3.6 23.8 1.8 C 23.8 0.6 22 0.5 20 0.5 C 17.5 0.5 16.4 1.8 16.4 3.6"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 20 10.5 L 37 18 L 35 19.5 L 20 15.2 L 5 19.5 L 3 18 Z"
        fill="#8c5220"
        stroke="#2c1f16"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Realistic folded 240 GSM oversized cotton T-shirt stack for the center table */
export function FoldedShirtStack({
  color,
  count = 5,
}: {
  color: "red" | "blue";
  count?: number;
}) {
  const isRed = color === "red";
  const topLight = isRed ? "#df3442" : "#2e64df";
  const topMid = isRed ? "#b91c28" : "#1d4ed8";
  const topDark = isRed ? "#8c1520" : "#15389c";
  const sideFold = isRed ? "#9e1925" : "#173fa8";
  const creaseShadow = isRed ? "#6e0f18" : "#0e2873";
  const highlight = isRed ? "rgba(255,190,190,0.34)" : "rgba(186,216,255,0.34)";

  return (
    <div className="relative flex flex-col items-center select-none pointer-events-none">
      {/* Ground contact shadow onto wooden table */}
      <div
        className="absolute -bottom-1.5 inset-x-[-4px] h-3 rounded-full blur-[2px]"
        style={{ background: "rgba(38, 22, 10, 0.42)" }}
      />

      {/* Top pillowed folded tee with realistic perspective, collar curve, and real D3 print */}
      <div
        className="relative w-[62px] h-[28px] z-10 border border-[#1f1610]/85"
        style={{
          borderRadius: "7px 7px 4px 4px",
          background: `radial-gradient(ellipse at 50% 24%, ${topLight} 0%, ${topMid} 62%, ${topDark} 100%)`,
          boxShadow: `inset 0 2px 3px ${highlight}, inset 0 -3px 5px rgba(0,0,0,0.28), 0 2px 2px rgba(0,0,0,0.22)`,
        }}
      >
        {/* Subtle side sleeve tuck creases */}
        <span
          className="absolute left-[4px] top-[3px] bottom-[3px] w-[5px] rounded-full opacity-35"
          style={{
            background: "linear-gradient(90deg, rgba(0,0,0,0.45), transparent)",
          }}
        />
        <span
          className="absolute right-[4px] top-[3px] bottom-[3px] w-[5px] rounded-full opacity-35"
          style={{
            background: "linear-gradient(270deg, rgba(0,0,0,0.45), transparent)",
          }}
        />
        {/* Crew collar arc hint at back edge */}
        <span
          className="absolute left-1/2 -translate-x-1/2 top-[1px] w-[20px] h-[5px] rounded-b-full border-b border-x opacity-40"
          style={{ borderColor: creaseShadow }}
        />
        {/* Real cropped mini D3 Fest logo print on top folded surface */}
        <img
          src="/assets/d3fest-logo.png"
          alt=""
          className="absolute left-1/2 -translate-x-1/2 top-[5px] w-[42px] h-[16px] object-contain opacity-95 drop-shadow-[0_1px_0_rgba(0,0,0,0.35)]"
          style={{ transform: "perspective(120px) rotateX(22deg)" }}
          draggable={false}
        />
        {/* Soft front rounded edge fold lip */}
        <span
          className="absolute inset-x-[2px] bottom-0 h-[3px] rounded-b-[4px]"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${creaseShadow} 100%)`,
          }}
        />
      </div>

      {/* Lower stacked folded fabric layers with rounded plump edge rolls */}
      {Array.from({ length: count - 1 }).map((_, idx) => {
        const shade = idx % 2 === 0 ? topMid : sideFold;
        const slightW = idx === count - 2 ? 64 : 62 + (idx % 2);
        return (
          <div
            key={idx}
            className="relative h-[10px] border-x border-b border-[#1f1610]/85 -mt-[1px]"
            style={{
              width: `${slightW}px`,
              borderRadius: "2px 2px 4px 4px",
              background: `linear-gradient(90deg, ${topDark} 0%, ${shade} 16%, ${topLight} 46%, ${shade} 84%, ${topDark} 100%)`,
              boxShadow: `inset 0 2px 1.5px ${highlight}, inset 0 -2px 2px rgba(0,0,0,0.32)`,
              zIndex: count - idx,
            }}
          >
            {/* Horizontal soft fold crease line */}
            <span
              className="absolute inset-x-[6px] top-1/2 -translate-y-1/2 h-[1px] opacity-25"
              style={{ backgroundColor: "#000" }}
            />
          </div>
        );
      })}
    </div>
  );
}

/** Tall leafy potted plant for the left corner */
export function PottedPlantTall() {
  return (
    <svg
      viewBox="0 0 36 56"
      width="74"
      height="116"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Leaves */}
      <ellipse cx="18" cy="14" rx="5" ry="12" fill="#2e7d32" stroke="#1e293b" strokeWidth="2" />
      <ellipse cx="9" cy="19" rx="5" ry="10" transform="rotate(-32 9 19)" fill="#4caf50" stroke="#1e293b" strokeWidth="2" />
      <ellipse cx="27" cy="19" rx="5" ry="10" transform="rotate(32 27 19)" fill="#43a047" stroke="#1e293b" strokeWidth="2" />
      <ellipse cx="11" cy="27" rx="4" ry="8" transform="rotate(-48 11 27)" fill="#66bb6a" stroke="#1e293b" strokeWidth="2" />
      <ellipse cx="25" cy="27" rx="4" ry="8" transform="rotate(48 25 27)" fill="#388e3c" stroke="#1e293b" strokeWidth="2" />
      {/* Stems */}
      <rect x="17" y="20" width="2" height="17" fill="#1b5e20" />
      {/* Terracotta pot */}
      <rect x="9" y="37" width="18" height="4" fill="#c86b3c" stroke="#2c1f16" strokeWidth="2" />
      <polygon points="11,41 25,41 23,54 13,54" fill="#b45a2f" stroke="#2c1f16" strokeWidth="2" />
      <rect x="13" y="42" width="3" height="10" fill="#d47d4e" />
    </svg>
  );
}

/** Small spiky snake plant for the far-left foreground corner */
export function PottedPlantSmall() {
  return (
    <svg
      viewBox="0 0 32 48"
      width="62"
      height="92"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Spiky blades */}
      <polygon points="16,4 20,30 12,30" fill="#43a047" stroke="#1e293b" strokeWidth="1.8" />
      <polygon points="9,10 15,30 7,30" fill="#2e7d32" stroke="#1e293b" strokeWidth="1.8" />
      <polygon points="23,11 25,30 17,30" fill="#66bb6a" stroke="#1e293b" strokeWidth="1.8" />
      <polygon points="4,18 11,31 5,31" fill="#388e3c" stroke="#1e293b" strokeWidth="1.8" />
      <polygon points="28,17 27,31 21,31" fill="#2e7d32" stroke="#1e293b" strokeWidth="1.8" />
      {/* Pot */}
      <rect x="7" y="30" width="18" height="4" fill="#c86b3c" stroke="#2c1f16" strokeWidth="2" />
      <polygon points="9,34 23,34 21,46 11,46" fill="#a8502a" stroke="#2c1f16" strokeWidth="2" />
    </svg>
  );
}

/** Friendly NPC Customer standing in the left corner with shopping bag & hoodie */
export function CustomerNpcSprite({ talking }: { talking?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 42"
      width="74"
      height="96"
      shapeRendering="crispEdges"
      className="block drop-shadow-[0_3px_0_rgba(30,41,59,0.22)]"
      aria-label="Shop customer NPC"
    >
      {/* Headphones / Hair */}
      <rect x="9" y="3" width="12" height="6" fill="#1e293b" />
      <rect x="10" y="4" width="10" height="4" fill="#334155" />
      {/* Beanie cuff */}
      <rect x="8" y="6" width="14" height="3" fill="#0f172a" />
      <rect x="9" y="7" width="12" height="1.5" fill="#f59e0b" />

      {/* Face */}
      <rect x="9" y="9" width="12" height="9" fill="#0f172a" />
      <rect x="10" y="10" width="10" height="7" fill="#f1c29b" />
      {/* Eyes looking right toward the racks */}
      <rect x="14" y="12" width="1.6" height="2.2" fill="#0f172a" />
      <rect x="18" y="12" width="1.6" height="2.2" fill="#0f172a" />
      {/* Smile / talking mouth */}
      {talking ? (
        <rect x="15" y="15" width="3" height="1.6" fill="#991b1b" />
      ) : (
        <rect x="15" y="15" width="3" height="1" fill="#0f172a" />
      )}

      {/* Oversized teal merch hoodie */}
      <rect x="6" y="18" width="18" height="13" fill="#0f172a" />
      <rect x="7" y="19" width="16" height="11" fill="#0d9488" />
      <rect x="8" y="19" width="14" height="2" fill="#14b8a6" />
      {/* Hoodie strings */}
      <rect x="13" y="20" width="1" height="4" fill="#f8fafc" />
      <rect x="16" y="20" width="1" height="4" fill="#f8fafc" />
      {/* Mini chest graphic */}
      <rect x="12" y="24" width="6" height="3" fill="#facc15" />

      {/* Left arm resting */}
      <rect x="4" y="20" width="3" height="9" fill="#0f172a" />
      <rect x="5" y="21" width="1.5" height="6" fill="#0f766e" />
      <rect x="4.5" y="27" width="2" height="2" fill="#f1c29b" />

      {/* Right arm holding a D3 merch shopping bag */}
      <rect x="23" y="21" width="3" height="8" fill="#0f172a" />
      <rect x="23.5" y="22" width="2" height="5" fill="#0f766e" />
      <rect x="23.5" y="27" width="2.5" height="2" fill="#f1c29b" />
      {/* Bag handles */}
      <rect x="23" y="29" width="1" height="2" fill="#0f172a" />
      <rect x="27" y="29" width="1" height="2" fill="#0f172a" />
      {/* Cream paper shopping bag */}
      <rect x="21" y="30" width="9" height="9" fill="#0f172a" />
      <rect x="22" y="31" width="7" height="7" fill="#fef3c7" />
      <rect x="24" y="33" width="3" height="3" fill="#ef4444" />

      {/* Dark cargo pants */}
      <rect x="8" y="31" width="14" height="7" fill="#0f172a" />
      <rect x="9" y="31" width="5" height="6" fill="#1e293b" />
      <rect x="16" y="31" width="5" height="6" fill="#1e293b" />

      {/* Sneakers */}
      <rect x="8" y="38" width="6" height="3" fill="#0f172a" />
      <rect x="9" y="39" width="4" height="1" fill="#f8fafc" />
      <rect x="16" y="38" width="6" height="3" fill="#0f172a" />
      <rect x="17" y="39" width="4" height="1" fill="#f8fafc" />
    </svg>
  );
}

