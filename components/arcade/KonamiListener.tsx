"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePlayer } from "@/lib/player-context";
import { Sparkles, X } from "lucide-react";

const KONAMI_SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

export function KonamiListener() {
  const { unlockKonami } = usePlayer();
  const bufferRef = useRef<string[]>([]);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      bufferRef.current = [...bufferRef.current, key].slice(-KONAMI_SEQUENCE.length);

      if (
        bufferRef.current.length === KONAMI_SEQUENCE.length &&
        bufferRef.current.every((k, idx) => k === KONAMI_SEQUENCE[idx])
      ) {
        bufferRef.current = [];
        unlockKonami();
        setBannerOpen(true);
        document.body.classList.add("konami-shake");
        window.setTimeout(() => {
          document.body.classList.remove("konami-shake");
        }, 1000);
        window.setTimeout(() => {
          setBannerOpen(false);
        }, 5500);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [unlockKonami]);

  if (!bannerOpen) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] w-[92vw] max-w-md bg-[#0b051d] border-2 border-[#ff007f] p-4 shadow-[0_0_30px_rgba(255,0,127,0.55)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-[#ffe600] shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="font-pixel text-[10px] text-[#ffe600] tracking-wider">
              CHEAT CODE ACTIVATED!
            </p>
            <p className="font-vt323 text-lg text-white leading-snug mt-0.5">
              ↑↑↓↓←→←→BA — You unlocked <span className="text-[#39ff14]">+100 COINS</span> &amp; secret Arcadeverse themes in your Profile!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setBannerOpen(false)}
          className="text-zinc-400 hover:text-white cursor-pointer"
          aria-label="Close cheat notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
