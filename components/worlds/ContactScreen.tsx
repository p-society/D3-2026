"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FEST_CONFIG } from "@/lib/d3fest.config";
import { CONTACT_COMMITTEES } from "@/lib/arcade-data";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { RetroFooter } from "@/components/retro-footer";
import { Mail, Phone, MapPin, Send, Check, ExternalLink } from "lucide-react";

function PixelHeart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 10 9" width={24} height={22} shapeRendering="crispEdges">
      <path
        d="M1 1h3v1h2V1h3v3H8v2H6v2H4V6H2V4H1V1z"
        fill={filled ? "#ef4444" : "transparent"}
        stroke="#0f172a"
        strokeWidth="1"
      />
      {filled && <rect x="2" y="2" width="1" height="1" fill="#fca5a5" />}
    </svg>
  );
}

function PixelTree({ tall = false }: { tall?: boolean }) {
  return (
    <div className="flex flex-col items-center pointer-events-none select-none">
      <div
        className={`${
          tall ? "w-16 h-20" : "w-14 h-14"
        } rounded-full bg-[#22c55e] border-4 border-[#14532d] relative`}
      >
        <div className="absolute top-2 left-2 w-4 h-4 rounded-full bg-[#4ade80]/60" />
      </div>
      <div className="w-4 h-8 bg-[#78350f] border-x-2 border-[#451a03] -mt-1" />
    </div>
  );
}

export function ContactScreen() {
  const router = useRouter();
  const { state } = usePlayer();
  const { playSfx } = useRetroAudio();
  const [choice, setChoice] = useState<"yes" | "no">("yes");
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", query: "" });

  useEffect(() => {
    playSfx("gameover");
  }, [playSfx]);

  const handleTryAgainChoice = (opt: "yes" | "no") => {
    setChoice(opt);
    if (opt === "yes") {
      playSfx("start");
      router.push("/");
    } else {
      playSfx("gameover");
      document.getElementById("contact-hq")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSfx("coin");
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", query: "" });
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#05020c] text-white pt-14 sm:pt-16 flex flex-col justify-between">
      {/* IMAGE 3: BRIGHT PIXEL-ART SKY GAME OVER SCENE */}
      <section className="relative w-full bg-[#38bdf8] overflow-hidden border-b-8 border-[#14532d]">
        {/* Fluffy White Clouds */}
        <div className="absolute inset-x-0 bottom-14 h-36 pointer-events-none">
          <div className="absolute left-[4%] bottom-4 w-44 h-24 bg-white rounded-t-full" />
          <div className="absolute left-[22%] bottom-0 w-60 h-32 bg-white rounded-t-full" />
          <div className="absolute right-[20%] bottom-2 w-56 h-28 bg-white rounded-t-full" />
          <div className="absolute right-[2%] bottom-0 w-44 h-24 bg-white rounded-t-full" />
        </div>

        {/* Top-Right SCORE */}
        <div className="relative z-20 max-w-6xl mx-auto px-4 pt-6 flex justify-end">
          <div className="text-right font-pixel">
            <p className="text-[10px] sm:text-xs text-white drop-shadow-[2px_2px_0_#000]">
              SCORE :
            </p>
            <p className="text-xs sm:text-sm text-[#fde047] drop-shadow-[2px_2px_0_#000]">
              {state.coins}
            </p>
          </div>
        </div>

        {/* Center: Hearts + GAME OVER + TRY AGAIN ? + YES / NO */}
        <div className="relative z-20 max-w-3xl mx-auto px-4 pt-4 pb-20 text-center">
          {/* 5 Pixel Hearts (3 filled, 2 empty) */}
          <div className="flex items-center justify-center gap-2 mb-5">
            <PixelHeart filled />
            <PixelHeart filled />
            <PixelHeart filled />
            <PixelHeart filled={false} />
            <PixelHeart filled={false} />
          </div>

          <h1
            className="font-pixel text-3xl sm:text-6xl tracking-wider mb-5 drop-shadow-[4px_4px_0_#451a03]"
            style={{
              backgroundImage: "linear-gradient(180deg, #fde047 0%, #f97316 65%, #dc2626 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            GAME OVER
          </h1>

          <p className="font-pixel text-xs sm:text-base text-white drop-shadow-[2px_2px_0_#000] mb-4">
            TRY AGAIN ?
          </p>

          <div className="inline-flex flex-col items-start gap-2 font-pixel text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => handleTryAgainChoice("yes")}
              className="flex items-center gap-2 text-white drop-shadow-[2px_2px_0_#000] hover:text-[#fde047] cursor-pointer"
            >
              <span className={choice === "yes" ? "text-[#f97316]" : "opacity-0"}>
                ➡
              </span>
              <span>YES</span>
            </button>
            <button
              type="button"
              onClick={() => handleTryAgainChoice("no")}
              className="flex items-center gap-2 text-white drop-shadow-[2px_2px_0_#000] hover:text-[#fde047] cursor-pointer"
            >
              <span className={choice === "no" ? "text-[#f97316]" : "opacity-0"}>
                ➡
              </span>
              <span>NO (CONTACT HQ ↓)</span>
            </button>
          </div>
        </div>

        {/* Left & Right Pixel Trees */}
        <div className="hidden sm:flex items-end gap-3 absolute left-6 bottom-10 z-10">
          <PixelTree />
          <PixelTree tall />
          <div className="w-14 h-9 rounded-t-full bg-[#22c55e] border-4 border-[#14532d]" />
        </div>

        <div className="hidden sm:flex items-end gap-3 absolute right-6 bottom-10 z-10">
          <div className="w-14 h-9 rounded-t-full bg-[#22c55e] border-4 border-[#14532d]" />
          <PixelTree />
          <PixelTree tall />
        </div>

        {/* Pixel Grass + Dark Soil Ground */}
        <div className="relative z-20 h-12 w-full bg-[#292524] border-t-8 border-[#22c55e]" />
      </section>

      {/* CONTACT HQ SECTION (Shown by Default Below Game Over) */}
      <div id="contact-hq" className="max-w-6xl mx-auto w-full px-3 sm:px-6 py-14">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black border-2 border-[#39ff14] text-[#39ff14] font-pixel text-[9px] mb-3">
            <Mail className="w-3.5 h-3.5" />
            <span>CONTACT HQ // ORGANISING COMMITTEE</span>
          </div>
          <h2 className="font-pixel text-2xl sm:text-4xl text-white mb-2">
            CONTACT <span className="text-[#39ff14]">HQ</span>
          </h2>
          <p className="font-vt323 text-xl text-zinc-300">
            General enquiries, event questions, or sponsorship pitches — reach our organising committee directly.
          </p>
        </div>

        {/* Committee Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {CONTACT_COMMITTEES.map((c, idx) => (
            <div
              key={idx}
              className="p-5 bg-black/90 border-2"
              style={{ borderColor: c.accent }}
            >
              <span
                className="font-pixel text-[8px] block mb-1"
                style={{ color: c.accent }}
              >
                {c.category.toUpperCase()}
              </span>
              <h3 className="font-pixel text-xs text-white mb-1">{c.role}</h3>
              <p className="font-vt323 text-lg text-zinc-400 mb-3">{c.name}</p>
              <div className="space-y-1.5 font-vt323 text-lg text-zinc-200">
                <a
                  href={`mailto:${c.email}`}
                  className="flex items-center gap-2 hover:text-[#00f0ff]"
                >
                  <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="truncate">{c.email}</span>
                </a>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{c.phone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Official Inboxes + Socials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          <div className="bg-black/85 border-2 border-[#00f0ff]/60 p-5">
            <h3 className="font-pixel text-xs text-[#00f0ff] mb-3">
              OFFICIAL FEST INBOXES
            </h3>
            <div className="space-y-2 font-vt323 text-xl">
              {FEST_CONFIG.contactEmails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 text-zinc-200 hover:text-[#00f0ff]"
                >
                  <Mail className="w-4 h-4 text-[#00f0ff]" />
                  <span>{email}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="bg-black/85 border-2 border-[#ff007f]/60 p-5">
            <h3 className="font-pixel text-xs text-[#ff007f] mb-3">
              SOCIAL CHANNELS
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={FEST_CONFIG.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-[#090514] border border-white/20 hover:border-[#00f0ff] font-pixel text-[9px] flex items-center gap-1.5"
              >
                <span>INSTAGRAM</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={FEST_CONFIG.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-[#090514] border border-white/20 hover:border-[#ffe600] font-pixel text-[9px] flex items-center gap-1.5"
              >
                <span>LINKEDIN</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={FEST_CONFIG.socials.twitter}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-[#090514] border border-white/20 hover:border-[#39ff14] font-pixel text-[9px] flex items-center gap-1.5"
              >
                <span>X / TWITTER</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Inquiry Form & Venue */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-black/90 border-2 border-white/20 p-6">
            <h3 className="font-pixel text-sm text-white mb-4 flex items-center gap-2 border-b border-white/15 pb-3">
              <Send className="w-4 h-4 text-[#00f0ff]" />
              TRANSMIT A MESSAGE
            </h3>

            {submitted ? (
              <div className="p-6 bg-[#39ff14]/10 border-2 border-[#39ff14] text-center">
                <Check className="w-8 h-8 text-[#39ff14] mx-auto mb-2" />
                <h4 className="font-pixel text-xs text-[#39ff14] mb-1">
                  TRANSMISSION SENT
                </h4>
                <p className="font-vt323 text-lg text-zinc-300">
                  Our communications officer will reply to your frequency shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block font-pixel text-[9px] text-zinc-400 mb-1">
                    YOUR CALLSIGN / NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter your name"
                    className="w-full bg-[#090514] border-2 border-white/20 px-3 py-2 text-white font-vt323 text-lg focus:border-[#00f0ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-pixel text-[9px] text-zinc-400 mb-1">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="player@example.com"
                    className="w-full bg-[#090514] border-2 border-white/20 px-3 py-2 text-white font-vt323 text-lg focus:border-[#00f0ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-pixel text-[9px] text-zinc-400 mb-1">
                    MESSAGE / INQUIRY
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.query}
                    onChange={(e) =>
                      setFormData({ ...formData, query: e.target.value })
                    }
                    placeholder="Write your query here..."
                    className="w-full bg-[#090514] border-2 border-white/20 px-3 py-2 text-white font-vt323 text-lg focus:border-[#00f0ff] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#00f0ff] hover:bg-[#00f0ff]/90 text-black font-pixel text-[10px] font-bold border-2 border-white cursor-pointer"
                >
                  TRANSMIT QUERY
                </button>
              </form>
            )}
          </div>

          <div className="bg-black/90 border-2 border-white/20 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-pixel text-sm text-white mb-4 flex items-center gap-2 border-b border-white/15 pb-3">
                <MapPin className="w-4 h-4 text-[#ff007f]" />
                CAMPUS RADAR LOCATION
              </h3>
              <div className="space-y-3 font-vt323 text-xl text-zinc-300">
                <p>
                  <strong className="text-white">VENUE:</strong>
                  <br />
                  International Institute of Information Technology (IIIT) Bhubaneswar
                </p>
                <p>
                  <strong className="text-white">ADDRESS:</strong>
                  <br />
                  {FEST_CONFIG.campus}
                </p>
                <p>
                  <strong className="text-white">COORDINATES:</strong>
                  <br />
                  20.2925° N, 85.7431° E
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-[#090514] border border-white/15">
              <p className="font-pixel text-[9px] text-[#ffe600] mb-1">
                VISITOR HELP DESK:
              </p>
              <p className="font-vt323 text-lg text-zinc-400">
                Direct visitor help desk operating at Admin Gate 1 during all days of D³ FEST 2026.
              </p>
            </div>
          </div>
        </div>
      </div>
      <RetroFooter />
    </div>
  );
}
