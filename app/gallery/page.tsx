"use client";

import React, { useState } from "react";
import Image from "next/image";
import { GALLERY_IMAGES } from "@/lib/arcade-data";
import { useRetroAudio } from "@/components/retro-audio";
import { RetroFooter } from "@/components/retro-footer";
import { Camera, Monitor, X, ChevronLeft, ChevronRight } from "lucide-react";

const EXTRA_PHOTOS = [
  { src: "/gallery/IMG_20251109_164650547.jpg", title: "D³ Campus Crowd" },
  { src: "/gallery/IMG_4227.JPG", title: "Stage & Lights" },
  { src: "/gallery/IMG_4595.JPG", title: "Hackathon Energy" },
  { src: "/gallery/IMG_4677.JPG", title: "Robotics Arena" },
  { src: "/gallery/IMG_4902.JPG", title: "Winners & Trophies" },
  { src: "/gallery/IMG_5140.JPG", title: "IIIT-BH TechSoc & TARS" },
];

const ALL_PHOTOS = [...GALLERY_IMAGES, ...EXTRA_PHOTOS];

export default function GalleryPage() {
  const { playSfx } = useRetroAudio();
  const [crtFilter, setCrtFilter] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openPhoto = (idx: number) => {
    playSfx("blip");
    setLightboxIdx(idx);
  };

  return (
    <div className="min-h-screen bg-transparent text-white pt-20 pb-16 px-4 sm:px-6 flex flex-col">
      <div className="max-w-6xl mx-auto w-full flex-1">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-pac text-3xl sm:text-5xl text-white tracking-wider flex items-center gap-3">
              <Camera className="w-7 h-7 text-[#ffe600] shrink-0" />
              <span>
                PHOTO <span className="text-[#ffe600]">GALLERY</span>
              </span>
            </h1>
            <p className="font-vt323 text-xl text-zinc-300 mt-1">
              Highlights from previous editions at IIIT Bhubaneswar — {ALL_PHOTOS.length} captured moments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx("blip");
              setCrtFilter((v) => !v);
            }}
            className={`self-start md:self-auto flex items-center gap-2 px-4 py-2 border-2 font-pixel text-[9px] cursor-pointer ${
              crtFilter
                ? "bg-[#39ff14] text-black border-white font-bold"
                : "bg-black text-[#00f0ff] border-[#00f0ff]"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            {crtFilter ? "RETRO CRT FILTER: ON" : "RAW PHOTO MODE"}
          </button>
        </div>

        {/* Responsive Masonry-style Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {ALL_PHOTOS.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => openPhoto(idx)}
              className="group relative aspect-[4/3] bg-black border-2 border-white/15 hover:border-[#ffe600] overflow-hidden text-left cursor-pointer transition-all"
            >
              <Image
                src={photo.src}
                alt={photo.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
                  crtFilter ? "contrast-125 saturate-150 sepia-[0.15]" : ""
                }`}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3">
                <p className="font-pixel text-[8px] text-[#ffe600] truncate">
                  {photo.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox (Fits cleanly below top navbar on all screens) */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex items-start sm:items-center justify-center pt-18 sm:pt-20 pb-4 px-3 sm:px-6 overflow-y-auto overscroll-contain"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="my-auto relative w-full max-w-4xl max-h-[calc(100dvh-5.5rem)] sm:max-h-[calc(100dvh-6rem)] flex flex-col bg-[#070514] border-4 border-[#ffe600] p-3 sm:p-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2.5 shrink-0">
              <span className="font-pixel text-[9px] sm:text-[10px] text-[#ffe600] truncate pr-2">
                {ALL_PHOTOS[lightboxIdx].title} ({lightboxIdx + 1}/{ALL_PHOTOS.length})
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-1.5 bg-red-500/20 border border-red-500 text-red-400 cursor-pointer shrink-0"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full h-[clamp(160px,50dvh,520px)] bg-black shrink-0">
              <Image
                src={ALL_PHOTOS[lightboxIdx].src}
                alt={ALL_PHOTOS[lightboxIdx].title}
                fill
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between mt-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setLightboxIdx((i) =>
                    i === null ? 0 : (i - 1 + ALL_PHOTOS.length) % ALL_PHOTOS.length
                  );
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-black border border-white/30 hover:border-white font-pixel text-[9px] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> PREV
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx("blip");
                  setLightboxIdx((i) =>
                    i === null ? 0 : (i + 1) % ALL_PHOTOS.length
                  );
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-black border border-white/30 hover:border-white font-pixel text-[9px] cursor-pointer"
              >
                NEXT <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-16">
        <RetroFooter />
      </div>
    </div>
  );
}
