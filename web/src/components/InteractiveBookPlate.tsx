"use client";

import React, { useState } from "react";
import { Search, X } from "lucide-react";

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
}

export default function InteractiveBookPlate({
  imageSrc,
  plateNumber,
  caption,
  hotspots,
  nightMode,
}: InteractiveBookPlateProps) {
  const [activeId, setActiveId] = useState<string | null>(
    hotspots[0]?.id ?? null
  );

  const activeSpot = hotspots.find((h) => h.id === activeId) ?? null;

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono-dossier tracking-wider sm:tracking-widest uppercase mb-3 opacity-75">
          <span>{plateNumber}</span>
          <span className="inline-flex items-center gap-1">
            <Search className="w-3 h-3 shrink-0" />
            Tap pins for clues
          </span>
        </div>

        {/* Framed 2D Book Illustration with Interactive Clue Pins */}
        <div
          className={`relative rounded-xl overflow-hidden border-2 shadow-lg group ${
            nightMode ? "border-red-500/35 bg-[#07090f]" : "border-stone-800/25 bg-stone-900"
          }`}
        >
          <img
            src={imageSrc}
            alt={caption}
            className="w-full aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />

          {/* Subtle vignette for pin readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

          {/* Interactive Clue Hotspot Pins */}
          {hotspots.map((spot, idx) => {
            const isActive = spot.id === activeId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveId(isActive ? null : spot.id)}
                style={{
                  left: `${spot.xPercent}%`,
                  top: `${spot.yPercent}%`,
                }}
                aria-label={`Inspect clue: ${spot.label}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono-dossier text-xs font-bold shadow-xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-red-600 text-white scale-110 ring-4 ring-red-500/40"
                    : "bg-slate-950/90 text-amber-300 border border-red-500/70 hover:scale-110"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}

          {/* Plate Caption Overlay */}
          <div className="absolute bottom-3 left-3 right-3 text-xs font-serif-display italic text-slate-100 drop-shadow">
            {caption}
          </div>
        </div>
      </div>

      {/* Detective Field Note Callout for Active Hotspot */}
      <div
        className={`mt-4 rounded-xl border p-3.5 transition-all ${
          nightMode
            ? "bg-[#0d121d] border-red-500/30 text-slate-200"
            : "bg-red-950/[0.04] border-red-900/20 text-stone-800"
        }`}
      >
        {activeSpot ? (
          <div className="flex items-start justify-between gap-2">
            <div>
              <div
                className={`font-mono-dossier text-[10px] font-bold tracking-widest uppercase mb-0.5 ${
                  nightMode ? "text-red-400" : "text-red-700"
                }`}
              >
                Forensic Marker #{hotspots.findIndex((h) => h.id === activeSpot.id) + 1} • {activeSpot.label}
              </div>
              <p className="text-xs leading-relaxed">{activeSpot.note}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label="Close clue note"
              className="opacity-60 hover:opacity-100 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <p className="text-xs opacity-75 italic">
            Tap any numbered brass pin on the illustration above to read Ayush Kumar Patel’s forensic note.
          </p>
        )}
      </div>
    </div>
  );
}
