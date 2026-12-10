"use client";

import React from "react";
import { usePlayer } from "@/lib/player-context";
import {
  ACHIEVEMENTS,
  AVATARS,
  EVENT_GHOST_IDS,
  SPONSOR_WAVE_IDS,
  WORLDS,
} from "@/lib/arcade-data";
import { PixelAvatar } from "./PixelAvatar";
import { useRetroAudio } from "@/components/retro-audio";
import {
  X,
  Trophy,
  Lock,
  Check,
  Coins,
  Compass,
  Ghost,
  Rocket,
  Sparkles,
} from "lucide-react";

export function PlayerProfileModal() {
  const {
    state,
    isProfileOpen,
    setProfileOpen,
    selectAvatar,
    unlockAvatar,
    toggleReducedMotion,
  } = usePlayer();
  const { playSfx } = useRetroAudio();

  if (!isProfileOpen) return null;

  const visitedCount = state.visitedPages.length;
  const ghostsCount = state.discoveredGhosts.length;
  const sponsorCleared = SPONSOR_WAVE_IDS.every((w) =>
    state.clearedSponsorWaves.includes(w)
  );
  const progressPct = Math.round(
    ((visitedCount / WORLDS.length) * 0.4 +
      (state.unlockedAchievements.length / ACHIEVEMENTS.length) * 0.35 +
      (Math.min(state.collectedCoinIds.length, 26) / 26) * 0.25) *
      100
  );

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Player Profile"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#070616] border-4 border-[#00f0ff] p-4 sm:p-6 shadow-[0_0_40px_rgba(0,240,255,0.35)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-white/15 pb-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-black border border-[#00f0ff]">
              <PixelAvatar
                avatarId={state.selectedAvatar}
                state="idle"
                size={40}
                reducedMotion={state.reducedMotion}
              />
            </div>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-white">
                PLAYER 01 // PROFILE &amp; SHOP
              </h2>
              <p className="font-vt323 text-lg text-[#00f0ff]">
                Exploration Progress: {progressPct}% • Balance:{" "}
                <span className="text-[#ffe600]">{state.coins} COINS</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setProfileOpen(false);
            }}
            className="px-2.5 py-1.5 bg-red-500/20 border border-red-500 text-red-400 hover:bg-red-500 hover:text-white font-pixel text-[10px] flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>CLOSE</span>
          </button>
        </div>

        {/* Exploration Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3 bg-black/80 border border-[#ffe600]/40">
            <div className="flex items-center gap-1.5 text-[#ffe600] font-pixel text-[9px] mb-1">
              <Coins className="w-3.5 h-3.5" />
              <span>COINS</span>
            </div>
            <p className="font-pixel text-base text-white">{state.coins}</p>
            <p className="font-vt323 text-sm text-zinc-400">
              {state.collectedCoinIds.length} unique found
            </p>
          </div>
          <div className="p-3 bg-black/80 border border-[#00f0ff]/40">
            <div className="flex items-center gap-1.5 text-[#00f0ff] font-pixel text-[9px] mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>WORLDS</span>
            </div>
            <p className="font-pixel text-base text-white">
              {visitedCount} / {WORLDS.length}
            </p>
            <p className="font-vt323 text-sm text-zinc-400">Pages visited</p>
          </div>
          <div className="p-3 bg-black/80 border border-[#ff7bf5]/40">
            <div className="flex items-center gap-1.5 text-[#ff7bf5] font-pixel text-[9px] mb-1">
              <Ghost className="w-3.5 h-3.5" />
              <span>GHOSTS</span>
            </div>
            <p className="font-pixel text-base text-white">
              {ghostsCount} / {EVENT_GHOST_IDS.length}
            </p>
            <p className="font-vt323 text-sm text-zinc-400">
              Event categories
            </p>
          </div>
          <div className="p-3 bg-black/80 border border-[#39ff14]/40">
            <div className="flex items-center gap-1.5 text-[#39ff14] font-pixel text-[9px] mb-1">
              <Rocket className="w-3.5 h-3.5" />
              <span>SPONSORS</span>
            </div>
            <p className="font-pixel text-base text-white">
              {sponsorCleared ? "CLEARED" : `${state.clearedSponsorWaves.length}/5`}
            </p>
            <p className="font-vt323 text-sm text-zinc-400">
              Alien formation
            </p>
          </div>
        </div>

        {/* Character Inventory & Unlock Shop */}
        <div className="mb-6">
          <h3 className="font-pixel text-xs text-[#ffe600] mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>CHARACTER INVENTORY &amp; UNLOCK SHOP</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {AVATARS.map((char) => {
              const isUnlocked = state.unlockedAvatars.includes(char.id);
              const isActive = state.selectedAvatar === char.id;
              const canAfford = state.coins >= char.cost;

              return (
                <div
                  key={char.id}
                  className={`p-3 bg-black/85 border-2 flex flex-col justify-between items-center text-center gap-2 ${
                    isActive
                      ? "border-[#39ff14] shadow-[0_0_15px_rgba(57,255,20,0.3)]"
                      : isUnlocked
                      ? "border-white/25"
                      : "border-zinc-800"
                  }`}
                >
                  <div className="p-2 bg-[#0b0a1d] border border-white/10">
                    <PixelAvatar
                      avatarId={char.id}
                      state={isActive ? "run" : "idle"}
                      size={52}
                      reducedMotion={state.reducedMotion}
                    />
                  </div>
                  <div>
                    <p className="font-pixel text-[9px] text-white leading-tight">
                      {char.name}
                    </p>
                    <p className="font-vt323 text-sm text-zinc-400 mt-0.5">
                      {isUnlocked
                        ? isActive
                          ? "EQUIPPED"
                          : "UNLOCKED"
                        : `${char.cost} COINS`}
                    </p>
                  </div>

                  {isUnlocked ? (
                    <button
                      type="button"
                      disabled={isActive}
                      onClick={() => {
                        playSfx("blip");
                        selectAvatar(char.id);
                      }}
                      className={`w-full py-1.5 font-pixel text-[8px] uppercase border cursor-pointer ${
                        isActive
                          ? "bg-[#39ff14] text-black border-white font-bold cursor-default"
                          : "bg-zinc-900 hover:bg-white hover:text-black text-white border-white/30"
                      }`}
                    >
                      {isActive ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="w-2.5 h-2.5" /> ACTIVE
                        </span>
                      ) : (
                        "EQUIP"
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => unlockAvatar(char.id)}
                      className={`w-full py-1.5 font-pixel text-[8px] uppercase border flex items-center justify-center gap-1 ${
                        canAfford
                          ? "bg-[#ffe600] hover:bg-[#ffe600]/90 text-black border-white font-bold cursor-pointer"
                          : "bg-zinc-950 text-zinc-500 border-zinc-800 cursor-not-allowed"
                      }`}
                    >
                      <Lock className="w-2.5 h-2.5" />
                      <span>UNLOCK ({char.cost})</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-5">
          <h3 className="font-pixel text-xs text-[#39ff14] mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4" />
            <span>
              ACHIEVEMENTS ({state.unlockedAchievements.length}/
              {ACHIEVEMENTS.length})
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = state.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 border flex items-center justify-between gap-3 ${
                    unlocked
                      ? "bg-[#39ff14]/10 border-[#39ff14]/60"
                      : "bg-black/60 border-white/10 opacity-75"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`font-pixel text-[10px] ${
                        unlocked ? "text-[#39ff14]" : "text-zinc-300"
                      }`}
                    >
                      {ach.name}
                    </p>
                    <p className="font-vt323 text-base text-zinc-400 leading-tight">
                      {ach.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 font-pixel text-[8px] border ${
                      unlocked
                        ? "bg-[#39ff14] text-black border-white"
                        : "bg-black text-[#ffe600] border-[#ffe600]/40"
                    }`}
                  >
                    {unlocked ? "UNLOCKED" : `+${ach.reward}C`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Accessibility & Preferences */}
        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          <p className="font-vt323 text-base text-zinc-400">
            Progress is saved locally in your browser. No login required.
          </p>
          <button
            type="button"
            onClick={toggleReducedMotion}
            className="px-3 py-1.5 bg-black border border-white/30 hover:border-[#00f0ff] text-xs font-pixel text-[9px] text-white cursor-pointer"
          >
            REDUCED MOTION: {state.reducedMotion ? "ON" : "OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}
