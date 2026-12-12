"use client";

import React, { useState } from "react";
import { usePlayer } from "@/lib/player-context";
import { AVATARS, type AvatarId } from "@/lib/arcade-data";
import { PixelAvatar } from "./PixelAvatar";
import { useRetroAudio } from "@/components/retro-audio";
import { Sparkles, Check } from "lucide-react";

export function WelcomeAvatarModal() {
  const { state, hydrated, confirmInitialAvatar } = usePlayer();
  const { playSfx } = useRetroAudio();
  const [picked, setPicked] = useState<AvatarId>("mario");

  if (!hydrated || state.hasSelectedAvatar) {
    return null;
  }

  const starters = AVATARS.filter((a) => a.initiallyUnlocked);

  const handleConfirm = () => {
    playSfx("start");
    confirmInitialAvatar(picked);
  };

  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-4 overflow-y-auto overscroll-contain touch-pan-y bg-[#05020c]/95 backdrop-blur-md"
      style={{ WebkitOverflowScrolling: "touch" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-player-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y my-auto bg-[#0a0818] border-4 border-[#ffe600] p-5 sm:p-8 shadow-[0_0_40px_rgba(255,230,0,0.3)]"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {/* Corner pixels */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black border-2 border-[#00f0ff] text-[#00f0ff] font-pixel text-[10px] tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ARCADEVERSE // CHARACTER SELECT</span>
          </div>
          <h1
            id="welcome-player-title"
            className="font-pixel text-xl sm:text-3xl text-[#ffe600] tracking-wider mb-2"
          >
            WELCOME, PLAYER 01
          </h1>
          <p className="font-vt323 text-xl sm:text-2xl text-zinc-300">
            Choose your starter hero to enter D³ FEST &apos;26. Collect coins across all 7 worlds to unlock Ninja, Boxer &amp; Spaceman!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {starters.map((char) => {
            const isSelected = picked === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setPicked(char.id);
                }}
                className={`relative p-5 text-left border-4 transition-all cursor-pointer flex flex-col items-center gap-3 ${
                  isSelected
                    ? "bg-[#151232] border-[#ffe600] shadow-[0_0_24px_rgba(255,230,0,0.35)] scale-[1.02]"
                    : "bg-black/70 border-white/20 hover:border-white/60"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 bg-[#ffe600] text-black font-pixel text-[8px] flex items-center gap-1">
                    <Check className="w-2.5 h-2.5" /> READY
                  </span>
                )}
                <div className="p-3 bg-black/60 border-2 border-white/15">
                  <PixelAvatar
                    avatarId={char.id}
                    state={isSelected ? "run" : "idle"}
                    size={72}
                    reducedMotion={state.reducedMotion}
                  />
                </div>
                <div className="text-center">
                  <h2 className="font-pixel text-xs sm:text-sm text-white mb-1">
                    {char.name}
                  </h2>
                  <p className="font-pixel text-[9px] text-[#00f0ff] mb-2">
                    {char.title}
                  </p>
                  <p className="font-vt323 text-base text-zinc-300 leading-snug">
                    {char.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-3.5 bg-[#39ff14] hover:bg-[#39ff14]/90 text-black font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase border-2 border-white shadow-[0_0_20px_rgba(57,255,20,0.5)] cursor-pointer active:translate-y-0.5 transition-all"
        >
          CONFIRM CHARACTER
        </button>
      </div>
    </div>
  );
}
