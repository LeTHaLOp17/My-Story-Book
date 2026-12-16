"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Search, X } from "lucide-react";

export interface ClueHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  note: string;
}

interface InteractiveBookPlateProps {
  imageSrc: string;
  plateNumber: string;
  caption: string;
  hotspots: ClueHotspot[];
  nightMode: boolean;
  compact?: boolean;
}

export default function InteractiveBookPlate({
  imageSrc,
  plateNumber,
  caption,
  hotspots,
  nightMode,
  compact = false,
}: InteractiveBookPlateProps) {
  const [activeId, setActiveId] = useState<string | null>(
    hotspots[0]?.id ?? null
  );
  const [overlayOpen, setOverlayOpen] = useState(!compact);

  const activeIdx = hotspots.findIndex((h) => h.id === activeId);
  const activeSpot = activeIdx >= 0 ? hotspots[activeIdx] : null;

  const selectPin = (id: string) => {
    setActiveId(id);
    if (!compact) setOverlayOpen(true);
  };

  const stepPin = (dir: -1 | 1) => {
    if (hotspots.length === 0) return;
    const base = activeIdx >= 0 ? activeIdx : 0;
    const next = (base + dir + hotspots.length) % hotspots.length;
    selectPin(hotspots[next].id);
  };

  return (
    <div
      data-no-flip="true"
      className={`flex flex-col ${compact ? "gap-2" : "gap-3.5"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-forensic-hud tracking-wide uppercase opacity-85">
        <span>{plateNumber}</span>
        <span className="inline-flex items-center gap-1 text-purple-400 font-medium">
          <Search className="w-3 h-3 shrink-0" />
          Tap 1, 2, 3 to inspect clues
        </span>
      </div>

      {/* Framed 2D Book Illustration with Exact 3:4 Proportions so Nothing Crops & Pins Align */}
      <div
        className={`relative mx-auto rounded-xl overflow-hidden border-2 shadow-xl ${
          compact ? "h-[clamp(165px,42dvh,325px)] w-auto aspect-[3/4]" : "w-full aspect-[3/4]"
        } ${
          nightMode
            ? "border-purple-500/40 bg-[#080612]"
            : "border-purple-900/25 bg-slate-900"
        }`}
      >
        <img
          src={imageSrc}
          alt={caption}
          className="w-full h-full object-cover"
        />

        {/* Subtle vignette for pin & popup readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070410]/90 via-transparent to-black/25 pointer-events-none" />

        {/* Interactive Clue Hotspot Pins */}
        {hotspots.map((spot, idx) => {
          const isActive = spot.id === activeId;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => selectPin(spot.id)}
              style={{
                left: `${spot.xPercent}%`,
                top: `${spot.yPercent}%`,
              }}
              title={`Clue #${idx + 1}: ${spot.label}`}
              aria-label={`Inspect Clue ${idx + 1}: ${spot.label}`}
              aria-pressed={isActive}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono-dossier text-xs font-bold shadow-xl transition-all cursor-pointer ${
                isActive
                  ? "bg-purple-600 text-white scale-115 ring-4 ring-purple-400/55 z-20"
                  : "bg-[#0d081a]/90 text-purple-200 border-2 border-purple-400/80 hover:scale-110 hover:bg-purple-700 hover:text-white z-10"
              }`}
            >
              {isActive && (
                <span className="absolute inset-0 rounded-full bg-purple-400/40 animate-ping pointer-events-none" />
              )}
              <span className="relative">{idx + 1}</span>
            </button>
          );
        })}

        {/* Floating On-Image Clue Pop-up Card (immediately updates when 1, 2, or 3 is clicked) */}
        {activeSpot && overlayOpen ? (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-30 rounded-xl bg-[#0e091d]/92 backdrop-blur-md border border-purple-400/50 p-3 shadow-2xl text-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-cipher-tech text-xs font-bold tracking-wider uppercase text-purple-300">
                  <MapPin className="w-3 h-3 text-fuchsia-400 shrink-0" />
                  <span>
                    Clue #{activeIdx + 1} of {hotspots.length} • {activeSpot.label}
                  </span>
                </div>
                <p className="font-forensic-hud text-xs text-slate-100 leading-relaxed mt-1">
                  {activeSpot.note}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOverlayOpen(false)}
                aria-label="Minimize clue popup"
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="absolute bottom-3 left-3 right-3 text-sm font-epigraph italic text-purple-100 drop-shadow">
            {caption}
          </div>
        )}
      </div>

      {/* Directly Attached Clue Selector & Detailed Detective Note */}
      <div
        className={`rounded-xl border transition-all ${compact ? "p-2.5" : "p-3.5"} ${
          nightMode
            ? "bg-[#151923]/95 border-slate-700/80 text-slate-100"
            : "bg-white/95 border-stone-300 text-stone-900"
        }`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-1.5 ${
            compact ? "mb-1.5" : "mb-2.5"
          }`}
        >
          <div className="flex flex-wrap gap-1.5">
            {hotspots.map((spot, idx) => {
              const isActive = spot.id === activeId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => selectPin(spot.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-forensic-hud text-[11px] font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-purple-600 text-white shadow-sm"
                      : nightMode
                      ? "bg-[#1c2130] text-slate-200 border border-slate-700 hover:border-purple-400"
                      : "bg-stone-100 text-stone-800 border border-stone-300 hover:border-purple-600"
                  }`}
                >
                  <span>#{idx + 1}</span>
                  <span className="truncate max-w-[125px] sm:max-w-[150px]">
                    {spot.label}
                  </span>
                </button>
              );
            })}
          </div>

          {hotspots.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepPin(-1)}
                aria-label="Previous clue"
                className={`p-1 rounded-md border transition cursor-pointer ${
                  nightMode
                    ? "bg-[#1b1333] border-purple-500/30 text-purple-200 hover:bg-purple-900/60"
                    : "bg-white border-purple-300 text-purple-800 hover:bg-purple-100"
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepPin(1)}
                aria-label="Next clue"
                className={`p-1 rounded-md border transition cursor-pointer ${
                  nightMode
                    ? "bg-[#1b1333] border-purple-500/30 text-purple-200 hover:bg-purple-900/60"
                    : "bg-white border-purple-300 text-purple-800 hover:bg-purple-100"
                }`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {activeSpot ? (
          <div className="text-xs leading-relaxed font-forensic-hud">
            <span
              className={`font-typewriter text-[11px] uppercase tracking-wider mr-1.5 ${
                nightMode ? "text-fuchsia-300" : "text-purple-700"
              }`}
            >
              Ayush&apos;s Clue #{activeIdx + 1}:
            </span>
            <span>{activeSpot.note}</span>
          </div>
        ) : (
          <p className="text-xs opacity-80 italic">
            Tap any numbered marker (1, 2, 3) on the scene or a clue button above to read Ayush Kumar Patel&apos;s note.
          </p>
        )}
      </div>
    </div>
  );
}
