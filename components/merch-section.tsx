"use client";

import React from "react";
import Link from "next/link";
import { Zap, Lock, Radio } from "lucide-react";

const FLOATING_GLYPHS = [
  { char: "★", top: "12%", left: "8%", color: "#f59e0b", delay: "0s", dur: "4.2s" },
  { char: "◆", top: "20%", right: "10%", color: "#0284c7", delay: "0.6s", dur: "3.8s" },
  { char: "⚡", bottom: "18%", left: "12%", color: "#e11d48", delay: "1.1s", dur: "4.6s" },
  { char: "▲", bottom: "15%", right: "14%", color: "#16a34a", delay: "0.3s", dur: "3.5s" },
  { char: "✦", top: "48%", left: "5%", color: "#0284c7", delay: "1.5s", dur: "5s" },
  { char: "●", top: "42%", right: "6%", color: "#e11d48", delay: "0.9s", dur: "4.1s" },
];

export function MerchSection() {
  return (
    <section
      id="merch"
      className="relative min-h-[100dvh] w-full pt-18 pb-4 sm:pt-20 sm:pb-6 bg-[#f8fafc] px-3 sm:px-6 overflow-y-auto overflow-x-hidden border-t border-slate-200 flex justify-center"
    >
      {/* Inline keyframes for crazy arcade animations */}
      <style jsx>{`
        @keyframes glitchSkew {
          0%, 100% { transform: skewX(0deg) translate(0, 0); }
          20% { transform: skewX(-4deg) translate(-2px, 1px); }
          22% { transform: skewX(5deg) translate(3px, -1px); }
          24% { transform: skewX(0deg) translate(0, 0); }
          68% { transform: skewX(0deg) translate(0, 0); }
          70% { transform: skewX(6deg) translate(2px, 1px); }
          72% { transform: skewX(-3deg) translate(-2px, 0); }
          74% { transform: skewX(0deg) translate(0, 0); }
        }
        @keyframes rgbSplit {
          0%, 100% {
            text-shadow: -3px 0 #e11d48, 3px 0 #0284c7, 0 4px 18px rgba(245, 158, 11, 0.35);
          }
          33% {
            text-shadow: 4px 0 #e11d48, -4px 0 #16a34a, 0 4px 22px rgba(2, 132, 199, 0.4);
          }
          66% {
            text-shadow: -2px 2px #0284c7, 2px -2px #f59e0b, 0 4px 20px rgba(225, 29, 72, 0.35);
          }
        }
        @keyframes marqueeSlide {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes floatGlyph {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); opacity: 0.7; }
          50% { transform: translateY(-18px) rotate(180deg) scale(1.25); opacity: 1; }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.96); opacity: 0.9; }
          50% { transform: scale(1.04); opacity: 0.6; }
          100% { transform: scale(0.96); opacity: 0.9; }
        }
        .animate-glitch {
          animation: glitchSkew 3.2s infinite, rgbSplit 2.4s infinite;
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marqueeSlide 16s linear infinite;
        }
        .animate-pulse-ring {
          animation: pulseRing 2.6s ease-in-out infinite;
        }
      `}</style>

      {/* Light perspective grid floor */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(2,132,199,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(225,29,72,0.14) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(circle at center, black 45%, transparent 85%)",
        }}
      />

      {/* Ambient pastel/neon blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-rose-300/35 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-sky-300/35 blur-[120px] pointer-events-none animate-pulse" />

      {/* Floating pixel glyphs */}
      {FLOATING_GLYPHS.map((g, idx) => (
        <span
          key={idx}
          className="absolute font-pixel text-xl sm:text-2xl pointer-events-none select-none"
          style={{
            top: g.top,
            left: g.left,
            right: g.right,
            bottom: g.bottom,
            color: g.color,
            textShadow: `0 2px 10px ${g.color}55`,
            animation: `floatGlyph ${g.dur} ease-in-out ${g.delay} infinite`,
          }}
        >
          {g.char}
        </span>
      ))}

      {/* Main Arcade Vault Card */}
      <div className="my-auto relative z-10 max-w-4xl w-full mx-auto">
        <div className="relative p-1.5 bg-gradient-to-r from-[#e11d48] via-[#f59e0b] to-[#0284c7] shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
          <div className="relative bg-white/95 px-4 py-[clamp(1rem,4dvh,4rem)] sm:px-12 text-center overflow-hidden">
            {/* Corner pixel brackets */}
            <span className="absolute top-3 left-3 w-5 h-5 border-t-4 border-l-4 border-[#f59e0b]" />
            <span className="absolute top-3 right-3 w-5 h-5 border-t-4 border-r-4 border-[#0284c7]" />
            <span className="absolute bottom-3 left-3 w-5 h-5 border-b-4 border-l-4 border-[#e11d48]" />
            <span className="absolute bottom-3 right-3 w-5 h-5 border-b-4 border-r-4 border-[#16a34a]" />

            {/* Top status pill */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 sm:px-4 py-[clamp(0.3rem,1dvh,0.5rem)] bg-rose-50 border-2 border-[#e11d48] text-[#e11d48] font-pixel text-[clamp(7.5px,min(2.4vw,1.6dvh),12px)] tracking-wider sm:tracking-widest mb-[clamp(0.75rem,3dvh,2rem)] shadow-[0_4px_14px_rgba(225,29,72,0.18)] animate-pulse-ring max-w-full">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>ITEM SHOP // VAULT SEALED</span>
              <Radio className="w-3.5 h-3.5 animate-ping shrink-0" />
            </div>

            {/* Crazy Glitch COMING SOON Title */}
            <div className="relative my-[clamp(0.25rem,1.5dvh,1rem)] select-none">
              <h1 className="font-pixel text-[clamp(1.35rem,min(7.5vw,7dvh),4.5rem)] text-slate-900 tracking-wider leading-tight animate-glitch break-words">
                COMING SOON
              </h1>
              <div className="mt-2 sm:mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 font-pixel text-[clamp(8px,min(2.4vw,1.6dvh),12px)] text-[#0284c7] tracking-wider sm:tracking-[0.25em]">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f59e0b] animate-bounce shrink-0" />
                <span>D³ FEST 2026 // OFFICIAL MERCH DROP</span>
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f59e0b] animate-bounce shrink-0" />
              </div>
            </div>

            {/* Animated Loading / Power Bar */}
            <div className="max-w-md mx-auto mt-[clamp(0.75rem,3dvh,2rem)]">
              <div className="flex justify-between font-pixel text-[9px] text-[#16a34a] mb-2">
                <span>LOADING INVENTORY...</span>
                <span className="animate-pulse">99%</span>
              </div>
              <div className="w-full h-4 bg-slate-100 border-2 border-slate-300 p-0.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#e11d48] via-[#f59e0b] to-[#16a34a] animate-pulse"
                  style={{ width: "88%" }}
                />
              </div>
            </div>

            {/* Scrolling Arcade Ticker */}
            <div className="mt-[clamp(0.75rem,4dvh,3rem)] border-y border-slate-200 bg-slate-50 py-2 sm:py-2.5 overflow-hidden">
              <div className="animate-marquee font-pixel text-[10px] tracking-widest text-slate-500">
                <span className="mx-6 text-[#f59e0b]">★ MERCH VAULT UNLOCKING SOON ★</span>
                <span className="mx-6 text-[#0284c7]">LIMITED EDITION APPAREL</span>
                <span className="mx-6 text-[#e11d48]">8-BIT COLLECTIBLES</span>
                <span className="mx-6 text-[#16a34a]">INSERT COIN TO CONTINUE</span>
                <span className="mx-6 text-[#f59e0b]">★ MERCH VAULT UNLOCKING SOON ★</span>
                <span className="mx-6 text-[#0284c7]">LIMITED EDITION APPAREL</span>
                <span className="mx-6 text-[#e11d48]">8-BIT COLLECTIBLES</span>
                <span className="mx-6 text-[#16a34a]">INSERT COIN TO CONTINUE</span>
              </div>
            </div>

            {/* Continue to Sponsors */}
            <div className="mt-[clamp(0.75rem,3dvh,2rem)] flex justify-center pb-1">
              <Link
                href="/sponsors"
                className="px-4 sm:px-7 py-[clamp(0.5rem,1.4dvh,0.875rem)] bg-[#0f172a] hover:bg-[#1e293b] text-[#ffe600] border-2 border-[#0f172a] shadow-[4px_4px_0_#f59e0b] font-pixel text-[clamp(9px,min(2.6vw,1.8dvh),14px)] text-center transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                CONTINUE TO SPONSORS →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
