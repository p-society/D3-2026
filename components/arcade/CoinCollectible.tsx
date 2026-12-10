"use client";

import React, { useState } from "react";
import { usePlayer } from "@/lib/player-context";

interface CoinCollectibleProps {
  coinId: string;
  amount?: number;
  label?: string;
  size?: number;
  className?: string;
}

export function CoinCollectible({
  coinId,
  amount = 5,
  label = "Collect coin",
  size = 28,
  className = "",
}: CoinCollectibleProps) {
  const { state, hasCollectedCoin, collectCoin } = usePlayer();
  const [justCollected, setJustCollected] = useState(false);

  const collected = hasCollectedCoin(coinId);

  if (collected && !justCollected) {
    return null;
  }

  const handleCollect = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (collected) return;
    const ok = collectCoin(coinId, amount);
    if (ok) {
      setJustCollected(true);
      setTimeout(() => setJustCollected(false), 650);
    }
  };

  if (justCollected) {
    return (
      <span
        className={`inline-flex items-center justify-center font-pixel text-[10px] text-[#ffe600] drop-shadow-[0_2px_0_#000] pointer-events-none select-none animate-bounce ${className}`}
      >
        +{amount}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCollect}
      aria-label={`${label} (+${amount} coins)`}
      title={`+${amount} Coins`}
      className={`group relative inline-flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe600] rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 12 12"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        className={
          state.reducedMotion
            ? ""
            : "animate-[coinSpin_1.2s_ease-in-out_infinite] group-hover:scale-110 transition-transform"
        }
      >
        <rect x="3" y="1" width="6" height="10" fill="#f59e0b" />
        <rect x="2" y="2" width="8" height="8" fill="#fbbf24" />
        <rect x="3" y="2" width="6" height="8" fill="#fde047" />
        <rect x="5" y="3" width="2" height="6" fill="#d97706" />
        <rect x="3" y="2" width="1" height="2" fill="#fef9c3" />
      </svg>
    </button>
  );
}
