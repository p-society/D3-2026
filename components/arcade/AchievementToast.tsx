"use client";

import { useEffect } from "react";
import { Trophy, X, Sparkles, Zap } from "lucide-react";
import { usePlayer } from "@/lib/player-context";

export function AchievementToast() {
  const { recentAchievement, dismissAchievement } = usePlayer();

  useEffect(() => {
    if (!recentAchievement) return;
    const timer = window.setTimeout(() => {
      dismissAchievement();
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [recentAchievement, dismissAchievement]);

  if (!recentAchievement) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[95] pointer-events-none max-w-[94vw] sm:max-w-md"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto relative overflow-hidden border-[4px] border-[#FFD700] bg-[#070913]/95 text-white shadow-[0_0_32px_rgba(255,215,0,0.65),0_0_14px_rgba(0,229,255,0.45),8px_8px_0_#000] animate-bounce-once">
        {/* Top neon arcade power bar */}
        <div className="h-2 w-full bg-gradient-to-r from-[#FF007F] via-[#FFD700] via-[#00FF88] to-[#00E5FF] animate-pulse" />

        {/* Subtle CRT scanline overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.65) 2px, rgba(0,0,0,0.65) 4px)",
          }}
        />

        {/* Corner pixel accents */}
        <span className="pointer-events-none absolute top-2 left-1.5 w-1.5 h-1.5 bg-[#00E5FF]" />
        <span className="pointer-events-none absolute top-2 right-1.5 w-1.5 h-1.5 bg-[#FF007F]" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-1.5 h-1.5 bg-[#FF007F]" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-1.5 h-1.5 bg-[#00E5FF]" />

        <div className="relative flex items-start gap-3.5 p-3.5 sm:p-4">
          {/* Glowing trophy badge */}
          <div className="relative shrink-0 flex items-center justify-center w-12 h-12 border-[3px] border-[#FFD700] bg-gradient-to-br from-[#FFD700]/30 to-[#FF007F]/25 text-[#FFD700] shadow-[0_0_16px_rgba(255,215,0,0.55),3px_3px_0_#000]">
            <Trophy className="w-6 h-6 animate-pulse" />
            <Zap className="absolute -top-2 -right-2 w-4 h-4 text-[#00E5FF] fill-[#00E5FF] drop-shadow-[0_0_6px_#00E5FF]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00E5FF] shrink-0 animate-spin" />
              <span className="font-press-start text-[9px] sm:text-[10px] tracking-widest text-[#FFD700] uppercase drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]">
                ACHIEVEMENT UNLOCKED!
              </span>
            </div>

            <div className="mt-1.5 font-press-start text-xs sm:text-sm text-white leading-snug drop-shadow-[2px_2px_0_#000]">
              {recentAchievement.name}
            </div>

            <p className="mt-1 font-vt323 text-lg sm:text-xl text-cyan-100/90 leading-tight">
              {recentAchievement.description}
            </p>

            <div className="mt-2.5 inline-flex items-center gap-1.5 border-2 border-[#FFD700] bg-[#FFD700]/20 px-2.5 py-0.5 font-press-start text-[10px] text-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.35),2px_2px_0_#000]">
              +{recentAchievement.reward} COINS
            </div>
          </div>

          <button
            type="button"
            onClick={dismissAchievement}
            aria-label="Dismiss achievement notification"
            className="shrink-0 p-1 text-slate-400 hover:text-[#FFD700] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
