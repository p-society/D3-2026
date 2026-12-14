"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FEST_CONFIG, type EventItem } from "@/lib/d3fest.config";
import { usePlayer } from "@/lib/player-context";
import { useRetroAudio } from "@/components/retro-audio";
import { RetroFooter } from "@/components/retro-footer";
import {
  CalendarDays,
  Clock,
  MapPin,
  Sparkles,
  ArrowRight,
} from "lucide-react";

interface ScheduleSlot {
  event: EventItem;
  slotTime: string;
  track: string;
}

function assignDayAndSlot(ev: EventItem): ScheduleSlot {
  return {
    event: ev,
    slotTime: "TBA",
    track: ev.category,
  };
}

export default function SchedulePage() {
  const { state } = usePlayer();
  const { playSfx } = useRetroAudio();
  const [onlySaved, setOnlySaved] = useState(false);

  const allSlots = useMemo(
    () => FEST_CONFIG.events.map((ev) => assignDayAndSlot(ev)),
    []
  );

  const visibleSlots = useMemo(() => {
    return allSlots.filter((s) => {
      if (onlySaved && !state.savedEventIds.includes(s.event.id)) return false;
      return true;
    });
  }, [allSlots, onlySaved, state.savedEventIds]);

  return (
    <div className="min-h-screen bg-transparent text-white pt-20 pb-16 px-4 sm:px-6 flex flex-col">
      <div className="max-w-6xl mx-auto w-full flex-1">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black border-2 border-[#00f0ff] text-[#00f0ff] font-pixel text-[10px] tracking-wider mb-3">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>4-7 FEB 2027</span>
          </div>
          <h1 className="font-pac text-3xl sm:text-5xl text-[#ffe600] tracking-wider mb-2">
            FEST SCHEDULE
          </h1>
          <p className="font-vt323 text-xl text-zinc-300">
            Schedule timings will be announced soon.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#09061c] border-2 border-[#00f0ff]/40 p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-pixel text-[9px] text-[#ffe600]">
            4-7 FEB 2027
          </p>
        </div>

        {/* Timeline List */}
        {visibleSlots.length === 0 ? (
          <div className="bg-[#09061c] border-2 border-white/15 p-10 text-center">
            <Sparkles className="w-8 h-8 text-[#ffe600] mx-auto mb-3" />
            <p className="font-pixel text-xs text-white mb-2">
              NO QUESTS SAVED FOR THIS FILTER YET
            </p>
            <p className="font-vt323 text-xl text-zinc-400 mb-4">
              Bookmark events below or in the 17-Arena Hub to build your personal fest itinerary.
            </p>
            <button
              type="button"
              onClick={() => setOnlySaved(false)}
              className="px-4 py-2 bg-[#00f0ff] text-black font-pixel text-[9px] font-bold border border-white cursor-pointer"
            >
              SHOW ALL EVENTS
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleSlots.map(({ event, slotTime }) => {
              const saved = state.savedEventIds.includes(event.id);
              return (
                <div
                  key={event.id}
                  className={`p-4 sm:p-5 border-2 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    saved
                      ? "bg-[#071a12] border-[#39ff14]"
                      : "bg-[#09061c] border-white/15 hover:border-[#00f0ff]"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4">
                    <div className="shrink-0 w-fit sm:w-24 px-3 py-1.5 sm:p-2 bg-black border border-[#ffe600]/50 text-center">
                      <p className="font-vt323 text-xl text-[#ffe600] leading-tight">
                        {slotTime}
                      </p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-black border border-[#00f0ff]/40 text-[#00f0ff] font-pixel text-[8px]">
                          {event.category}
                        </span>
                        <span className="font-pixel text-[8px] text-zinc-400">
                          {event.level}
                        </span>
                      </div>
                      <h2 className="font-pixel text-sm sm:text-base text-white">
                        {event.title}
                      </h2>
                      <p className="font-vt323 text-lg text-[#ff7bf5]">
                        {event.subtitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 mt-1.5 font-vt323 text-base text-zinc-300">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#39ff14]" />
                          {event.venue}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#ffe600]" />
                          Team: {event.teamFormat || "Open"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">

                    <Link
                      href="/events"
                      onClick={() => playSfx("blip")}
                      className="flex items-center gap-1 px-3 py-2 bg-[#00f0ff] text-black font-pixel text-[8px] font-bold border-2 border-white"
                    >
                      <span>ARENA</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-16">
        <RetroFooter />
      </div>
    </div>
  );
}
