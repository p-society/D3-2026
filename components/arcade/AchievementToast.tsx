"use client";

import React from "react";
import { usePlayer } from "@/lib/player-context";
import { Trophy, X } from "lucide-react";

export function AchievementToast() {
  const { recentAchievement, dismissAchievement } = usePlayer();

  if (!recentAchievement) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[90] max-w-sm w-[calc(100%-2rem)] bg-[#090818]/95 border-2 border-[#ffe600] p-3.5 shadow-[0_0_25px_rgba(255,230,0,0.45)] pointer-events-auto"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-[#ffe600]/20 border border-[#ffe600] text-[#ffe600] shrink-0">
          <Trophy className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-pixel text-[9px] text-[#39ff14] tracking-wider mb-0.5">
            ACHIEVEMENT UNLOCKED!
          </p>
          <p className="font-pixel text-xs text-white truncate">
            {recentAchievement.name}
          </p>
          <p className="font-vt323 text-base text-zinc-300 leading-tight mt-0.5">
            {recentAchievement.description}
          </p>
          <p className="font-pixel text-[10px] text-[#ffe600] mt-1">
            +{recentAchievement.reward} COINS REWARD
          </p>
        </div>
        <button
          type="button"
          onClick={dismissAchievement}
          aria-label="Dismiss achievement"
          className="text-zinc-400 hover:text-white p-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
