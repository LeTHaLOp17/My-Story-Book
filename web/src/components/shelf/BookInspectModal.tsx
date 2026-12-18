"use client";

import React, { useState } from "react";
import { BookOpen, Coffee, RotateCcw, Sparkles } from "lucide-react";
import type { BookCatalogEntry } from "@/types/book";

interface BookInspectModalProps {
  book: BookCatalogEntry;
  placing: boolean;
  onSelectUse: () => void;
  onCancelReturn: () => void;
}

export default function BookInspectModal({
  book,
  placing,
  onSelectUse,
  onCancelReturn,
}: BookInspectModalProps) {
  const [tilt, setTilt] = useState({ rx: 3, ry: -10 });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (placing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-10, Math.min(10, -ny * 14)),
      ry: Math.max(-20, Math.min(8, -10 + nx * 16)),
    });
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-3 sm:p-6 transition-all duration-500 ${
        placing
          ? "bg-[#05060b]/25 backdrop-blur-xs"
          : "bg-[#05060b]/68 backdrop-blur-md"
      }`}
      onClick={() => {
        if (!placing) onCancelReturn();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Inspecting ${book.title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseMove={handleCardMove}
        onMouseLeave={() => setTilt({ rx: 3, ry: -10 })}
        className={`relative my-auto max-w-3xl w-full flex flex-col md:flex-row items-center justify-center gap-5 sm:gap-8 md:gap-10 py-2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          placing
            ? "translate-x-[24vw] translate-y-[20vh] scale-[0.35] rotate-[-8deg] opacity-0"
            : "translate-x-0 translate-y-0 scale-100 opacity-100"
        }`}
      >
        {/* Realistic 3D Hardcover Book (Front Cover + Left Cloth Binding + Right Paper Block) */}
        <div
          className="relative shrink-0 py-1 sm:py-2"
          style={{ perspective: "1500px" }}
        >
          <div className="animate-shelf-book-float" style={{ transformStyle: "preserve-3d" }}>
            <div
              className="relative w-40 sm:w-56 md:w-64 lg:w-72 aspect-[3/4] transition-transform duration-200 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              {/* Left Cloth Hardcover Spine Depth (3D Thickness Face) */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-9 origin-left border-y border-l border-amber-400/40 rounded-l-sm flex flex-col items-center justify-between py-4 shadow-inner"
                style={{
                  transform: "rotateY(-90deg)",
                  backfaceVisibility: "hidden",
                  background: book.spineBg,
                }}
              >
                <span className="w-6 h-0.5 bg-amber-300/80" />
                <span
                  className="text-[9px] font-cover-title tracking-[0.22em] text-amber-200 uppercase"
                  style={{ writingMode: "vertical-rl" }}
                >
                  {book.title}
                </span>
                <span className="w-6 h-0.5 bg-amber-300/80" />
              </div>

              {/* Right Recessed Cream Stacked Paper Edge Block */}
              <div
                aria-hidden="true"
                className="absolute inset-y-[5px] right-0 w-8 origin-right border-y border-stone-400/40"
                style={{
                  transform: "rotateY(90deg) translateZ(1px)",
                  backfaceVisibility: "hidden",
                  background:
                    "repeating-linear-gradient(90deg, #ede5d4 0px, #ede5d4 2px, #cbbca2 2px, #cbbca2 3px)",
                }}
              />

              {/* Front Cover Board Face */}
              <div className="relative w-full h-full rounded-r-xl rounded-l-[3px] overflow-hidden border-2 border-amber-400/40 shadow-[0_32px_90px_rgba(0,0,0,0.92),0_0_50px_rgba(147,51,234,0.28)] bg-[#0b0e17]">
                {/* Spine Binding Hinge Crease */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/80 via-slate-900/50 to-transparent z-20 border-r border-amber-400/20" />

                <img
                  src={book.coverImage}
                  alt={`${book.title} hardcover front cover`}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 z-10"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(8,10,18,0.42) 0%, rgba(12,15,26,0.14) 46%, rgba(7,9,15,0.88) 100%)",
                  }}
                />

                {/* Cover Embossed Foil Typography */}
                <div className="absolute inset-0 z-20 p-4 sm:p-5 flex flex-col justify-between">
                  <div className="pl-2 flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-slate-950/85 border border-purple-500/50 text-[9px] font-mono-dossier tracking-wider text-purple-200 uppercase">
                      {book.volumeNumber} • HARDCOVER
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-amber-400/40 text-amber-200 font-mono-dossier text-[9px] tracking-wider uppercase shadow">
                      {book.chaptersCount} Chapters
                    </span>
                  </div>

                  <div className="pl-2 space-y-1">
                    <div className="font-epigraph italic text-[10px] sm:text-xs text-amber-300">
                      {book.tagline}
                    </div>
                    <h2 className="font-cover-title font-bold text-lg sm:text-2xl md:text-3xl text-white leading-none drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)]">
                      {book.title}
                    </h2>
                    <div className="font-typewriter text-[8px] sm:text-[9.5px] tracking-widest uppercase text-slate-200/90">
                      {book.subtitle}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-4 w-44 sm:w-56 h-3 rounded-full bg-black/75 blur-md" />
        </div>

        {/* Floating Info & Action Buttons */}
        <div className="max-w-sm w-full rounded-2xl border border-purple-500/35 bg-[#0e111b]/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl text-slate-100 space-y-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/45 text-[10px] font-mono-dossier uppercase tracking-wider text-amber-300">
              <Sparkles className="w-3 h-3 text-purple-400" />
              {book.genreBadge}
            </div>
            <h3 className="font-cover-title font-bold text-xl sm:text-2xl text-white leading-tight">
              {book.title}
            </h3>
            <p className="font-novel-prose text-xs sm:text-[13px] text-slate-300 leading-relaxed">
              {book.blurb}
            </p>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#141926]/85 px-3 py-2 flex items-center gap-2.5 text-[11px] font-forensic-hud text-amber-200/90">
            <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Places book onto the{" "}
              <strong className="text-white">Wood Reading Table</strong> beside
              your steaming 68°C espresso.
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onSelectUse}
              disabled={placing}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-forensic-hud font-semibold text-xs sm:text-sm whitespace-nowrap shadow-[0_10px_28px_rgba(147,51,234,0.45)] transition cursor-pointer disabled:opacity-60"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{placing ? "Opening Book..." : "Select • Read Book"}</span>
            </button>

            <button
              type="button"
              onClick={onCancelReturn}
              disabled={placing}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-slate-200 font-forensic-hud font-semibold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Return to Shelf</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
