"use client";

import React from "react";
import type { AvatarId } from "@/lib/arcade-data";

export type AvatarAnimState =
  | "idle"
  | "run"
  | "jump"
  | "land"
  | "climb"
  | "shop";

interface PixelAvatarProps {
  avatarId: AvatarId;
  state?: AvatarAnimState;
  size?: number;
  facing?: "right" | "left";
  reducedMotion?: boolean;
  className?: string;
}

const PALETTES: Record<
  AvatarId,
  {
    hat: string;
    hatTrim: string;
    hair: string;
    skin: string;
    shirt: string;
    pants: string;
    shoes: string;
    accent: string;
    visor?: string;
  }
> = {
  mario: {
    hat: "#d82800",
    hatTrim: "#d82800",
    hair: "#887000",
    skin: "#fc9838",
    shirt: "#887000",
    pants: "#d82800",
    shoes: "#887000",
    accent: "#fc9838",
  },
  male: {
    hat: "#ef4444",
    hatTrim: "#ffffff",
    hair: "#451a03",
    skin: "#fcd34d",
    shirt: "#dc2626",
    pants: "#2563eb",
    shoes: "#78350f",
    accent: "#fbbf24",
  },
  female: {
    hat: "#ec4899",
    hatTrim: "#fdf2f8",
    hair: "#3b0764",
    skin: "#fde68a",
    shirt: "#db2777",
    pants: "#4f46e5",
    shoes: "#1e1b4b",
    accent: "#38bdf8",
  },
  ninja: {
    hat: "#1e1b4b",
    hatTrim: "#ef4444",
    hair: "#0f172a",
    skin: "#fde68a",
    shirt: "#312e81",
    pants: "#1e1b4b",
    shoes: "#09090b",
    accent: "#ef4444",
  },
  boxer: {
    hat: "#f59e0b",
    hatTrim: "#fef3c7",
    hair: "#7c2d12",
    skin: "#fbbf24",
    shirt: "#b45309",
    pants: "#dc2626",
    shoes: "#ffffff",
    accent: "#ef4444",
  },
  spaceman: {
    hat: "#e2e8f0",
    hatTrim: "#06b6d4",
    hair: "#0f172a",
    skin: "#bae6fd",
    shirt: "#f8fafc",
    pants: "#cbd5e1",
    shoes: "#0284c7",
    accent: "#22d3ee",
    visor: "#0891b2",
  },
};

export function PixelAvatar({
  avatarId,
  state = "idle",
  size = 64,
  facing = "right",
  reducedMotion = false,
  className = "",
}: PixelAvatarProps) {
  const p = PALETTES[avatarId] ?? PALETTES.mario;

  const animClass = reducedMotion
    ? ""
    : state === "run"
    ? "animate-[avatarRun_0.34s_steps(2)_infinite]"
    : state === "jump"
    ? "-translate-y-1 scale-y-105"
    : state === "land"
    ? "scale-y-90 scale-x-105"
    : state === "climb"
    ? "animate-[avatarClimb_0.4s_steps(2)_infinite]"
    : state === "shop"
    ? "animate-[avatarIdle_1.8s_ease-in-out_infinite]"
    : "animate-[avatarIdle_1.4s_ease-in-out_infinite]";

  return (
    <div
      className={`inline-flex items-center justify-center select-none will-change-transform ${animClass} ${className}`}
      style={{
        width: size,
        height: size,
        transform: facing === "left" ? "scaleX(-1)" : undefined,
      }}
      aria-label={`${avatarId} pixel avatar`}
    >
      {avatarId === "mario" ? (
        /* Pixel-exact 1985 NES Super Mario Bros Sprite */
        <svg
          viewBox="0 0 12 16"
          width={size}
          height={size}
          shapeRendering="crispEdges"
          className="w-full h-full drop-shadow-[0_3px_0_rgba(0,0,0,0.4)]"
        >
          {/* Red Cap */}
          <rect x="3" y="0" width="5" height="1" fill="#b81c00" />
          <rect x="2" y="1" width="9" height="1" fill="#b81c00" />
          {/* Hair + Face + Mustache */}
          <rect x="2" y="2" width="3" height="1" fill="#7c6c00" />
          <rect x="5" y="2" width="2" height="1" fill="#f09820" />
          <rect x="7" y="2" width="1" height="1" fill="#7c6c00" />
          <rect x="8" y="2" width="1" height="1" fill="#f09820" />
          <rect x="1" y="3" width="1" height="1" fill="#7c6c00" />
          <rect x="2" y="3" width="1" height="1" fill="#f09820" />
          <rect x="3" y="3" width="1" height="1" fill="#7c6c00" />
          <rect x="4" y="3" width="3" height="1" fill="#f09820" />
          <rect x="7" y="3" width="1" height="1" fill="#7c6c00" />
          <rect x="8" y="3" width="3" height="1" fill="#f09820" />
          <rect x="1" y="4" width="1" height="1" fill="#7c6c00" />
          <rect x="2" y="4" width="1" height="1" fill="#f09820" />
          <rect x="3" y="4" width="2" height="1" fill="#7c6c00" />
          <rect x="5" y="4" width="3" height="1" fill="#f09820" />
          <rect x="8" y="4" width="1" height="1" fill="#7c6c00" />
          <rect x="9" y="4" width="3" height="1" fill="#f09820" />
          <rect x="1" y="5" width="2" height="1" fill="#7c6c00" />
          <rect x="3" y="5" width="4" height="1" fill="#f09820" />
          <rect x="7" y="5" width="4" height="1" fill="#7c6c00" />
          <rect x="3" y="6" width="7" height="1" fill="#f09820" />
          {/* Shirt & Overalls */}
          <rect x="2" y="7" width="2" height="1" fill="#7c6c00" />
          <rect x="4" y="7" width="1" height="1" fill="#b81c00" />
          <rect x="5" y="7" width="3" height="1" fill="#7c6c00" />
          <rect x="1" y="8" width="3" height="1" fill="#7c6c00" />
          <rect x="4" y="8" width="1" height="1" fill="#b81c00" />
          <rect x="5" y="8" width="2" height="1" fill="#7c6c00" />
          <rect x="7" y="8" width="1" height="1" fill="#b81c00" />
          <rect x="8" y="8" width="3" height="1" fill="#7c6c00" />
          <rect x="0" y="9" width="4" height="1" fill="#7c6c00" />
          <rect x="4" y="9" width="4" height="1" fill="#b81c00" />
          <rect x="8" y="9" width="4" height="1" fill="#7c6c00" />
          {/* Hands & Buttons */}
          <rect x="0" y="10" width="2" height="1" fill="#f09820" />
          <rect x="2" y="10" width="1" height="1" fill="#7c6c00" />
          <rect x="3" y="10" width="1" height="1" fill="#b81c00" />
          <rect x="4" y="10" width="1" height="1" fill="#f09820" />
          <rect x="5" y="10" width="2" height="1" fill="#b81c00" />
          <rect x="7" y="10" width="1" height="1" fill="#f09820" />
          <rect x="8" y="10" width="1" height="1" fill="#b81c00" />
          <rect x="9" y="10" width="1" height="1" fill="#7c6c00" />
          <rect x="10" y="10" width="2" height="1" fill="#f09820" />
          <rect x="0" y="11" width="3" height="1" fill="#f09820" />
          <rect x="3" y="11" width="6" height="1" fill="#b81c00" />
          <rect x="9" y="11" width="3" height="1" fill="#f09820" />
          <rect x="0" y="12" width="2" height="1" fill="#f09820" />
          <rect x="2" y="12" width="8" height="1" fill="#b81c00" />
          <rect x="10" y="12" width="2" height="1" fill="#f09820" />
          {/* Pants & Boots (animate for run/jump) */}
          {state === "jump" ? (
            <>
              <rect x="2" y="13" width="3" height="1" fill="#b81c00" />
              <rect x="7" y="12" width="3" height="2" fill="#b81c00" />
              <rect x="1" y="14" width="3" height="2" fill="#7c6c00" />
              <rect x="8" y="13" width="4" height="2" fill="#7c6c00" />
            </>
          ) : state === "run" ? (
            <>
              <rect x="1" y="13" width="4" height="1" fill="#b81c00" />
              <rect x="7" y="13" width="4" height="1" fill="#b81c00" />
              <rect x="0" y="14" width="3" height="2" fill="#7c6c00" />
              <rect x="9" y="14" width="3" height="2" fill="#7c6c00" />
            </>
          ) : (
            <>
              <rect x="2" y="13" width="3" height="1" fill="#b81c00" />
              <rect x="7" y="13" width="3" height="1" fill="#b81c00" />
              <rect x="1" y="14" width="3" height="1" fill="#7c6c00" />
              <rect x="8" y="14" width="3" height="1" fill="#7c6c00" />
              <rect x="0" y="15" width="4" height="1" fill="#7c6c00" />
              <rect x="8" y="15" width="4" height="1" fill="#7c6c00" />
            </>
          )}
        </svg>
      ) : (
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        className="w-full h-full drop-shadow-[0_4px_0_rgba(0,0,0,0.45)]"
      >
        {/* Headgear / Helmet / Hair Top */}
        {avatarId === "spaceman" ? (
          <>
            <rect x="4" y="1" width="8" height="1" fill={p.hat} />
            <rect x="3" y="2" width="10" height="5" fill={p.hat} />
            <rect x="7" y="0" width="2" height="1" fill={p.hatTrim} />
          </>
        ) : avatarId === "boxer" ? (
          <>
            <rect x="5" y="1" width="6" height="2" fill={p.hair} />
            <rect x="4" y="2" width="8" height="1" fill={p.hat} />
          </>
        ) : (
          <>
            <rect x="4" y="1" width="8" height="2" fill={p.hat} />
            <rect x="3" y="3" width="10" height="1" fill={p.hatTrim} />
          </>
        )}

        {/* Face / Visor */}
        {avatarId === "spaceman" ? (
          <>
            <rect x="4" y="3" width="8" height="4" fill={p.visor} />
            <rect x="5" y="4" width="2" height="1" fill="#ecfeff" />
          </>
        ) : avatarId === "ninja" ? (
          <>
            {/* Black Ninja Hood & Full Black Lower-Face Mask */}
            <rect x="3" y="1" width="10" height="3" fill="#09090b" />
            <rect x="4" y="3" width="8" height="4" fill="#09090b" />
            {/* Narrow Eye Slit */}
            <rect x="5" y="4" width="6" height="1" fill={p.skin} />
            <rect x="6" y="4" width="1" height="1" fill="#09090b" />
            <rect x="9" y="4" width="1" height="1" fill="#09090b" />
            {/* Solid Black Face Mask */}
            <rect x="4" y="5" width="8" height="2" fill="#09090b" />
            {/* Crimson Headband & Flowing Tails */}
            <rect x="4" y="3" width="8" height="1" fill={p.hatTrim} />
            <rect x="2" y="2" width="2" height="1" fill={p.hatTrim} />
            <rect x="1" y="3" width="2" height="1" fill={p.hatTrim} />
          </>
        ) : (
          <>
            <rect x="4" y="4" width="8" height="3" fill={p.skin} />
            {avatarId === "female" && (
              <>
                <rect x="3" y="4" width="1" height="4" fill={p.hair} />
                <rect x="12" y="4" width="1" height="4" fill={p.hair} />
              </>
            )}
            {/* Eyes */}
            <rect x="6" y="4" width="1" height="2" fill="#111827" />
            <rect x="9" y="4" width="1" height="2" fill="#111827" />
            {/* Smile */}
            <rect x="7" y="6" width="2" height="1" fill="#b45309" />
          </>
        )}

        {/* Torso / Outfit */}
        <rect x="4" y="7" width="8" height="4" fill={p.shirt} />
        <rect x="6" y="7" width="4" height="4" fill={p.pants} />
        <rect x="6" y="8" width="1" height="1" fill={p.accent} />
        <rect x="9" y="8" width="1" height="1" fill={p.accent} />

        {/* Arms (vary by state) */}
        {state === "jump" || state === "climb" ? (
          <>
            <rect x="2" y="5" width="2" height="3" fill={p.shirt} />
            <rect x="12" y="5" width="2" height="3" fill={p.shirt} />
            <rect
              x="2"
              y="4"
              width="2"
              height="2"
              fill={avatarId === "boxer" ? p.accent : p.skin}
            />
            <rect
              x="12"
              y="4"
              width="2"
              height="2"
              fill={avatarId === "boxer" ? p.accent : p.skin}
            />
          </>
        ) : (
          <>
            <rect x="2" y="7" width="2" height="3" fill={p.shirt} />
            <rect x="12" y="7" width="2" height="3" fill={p.shirt} />
            <rect
              x="2"
              y="10"
              width="2"
              height="2"
              fill={avatarId === "boxer" ? p.accent : p.skin}
            />
            <rect
              x="12"
              y="10"
              width="2"
              height="2"
              fill={avatarId === "boxer" ? p.accent : p.skin}
            />
          </>
        )}

        {/* Legs / Boots */}
        {state === "run" ? (
          <>
            <rect x="4" y="11" width="3" height="2" fill={p.pants} />
            <rect x="9" y="11" width="3" height="2" fill={p.pants} />
            <rect x="3" y="13" width="3" height="2" fill={p.shoes} />
            <rect x="10" y="12" width="3" height="2" fill={p.shoes} />
          </>
        ) : state === "jump" ? (
          <>
            <rect x="4" y="11" width="3" height="2" fill={p.pants} />
            <rect x="9" y="10" width="3" height="2" fill={p.pants} />
            <rect x="4" y="13" width="3" height="2" fill={p.shoes} />
            <rect x="9" y="12" width="3" height="2" fill={p.shoes} />
          </>
        ) : (
          <>
            <rect x="4" y="11" width="3" height="3" fill={p.pants} />
            <rect x="9" y="11" width="3" height="3" fill={p.pants} />
            <rect x="3" y="14" width="4" height="2" fill={p.shoes} />
            <rect x="9" y="14" width="4" height="2" fill={p.shoes} />
          </>
        )}
      </svg>
      )}
    </div>
  );
}
