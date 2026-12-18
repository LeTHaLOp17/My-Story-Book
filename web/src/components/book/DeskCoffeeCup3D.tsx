"use client";

import React, { useState } from "react";

interface DeskCoffeeCup3DProps {
  nightMode: boolean;
}

export default function DeskCoffeeCup3D({ nightMode }: DeskCoffeeCup3DProps) {
  const [swirlCount, setSwirlCount] = useState(0);
  const [showTag, setShowTag] = useState(false);

  const handleCupTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSwirlCount((c) => c + 1);
    setShowTag((prev) => !prev);
  };

  return (
    <div
      data-no-flip="true"
      className="fixed bottom-3 right-3 xl:bottom-5 xl:right-5 z-10 select-none hidden xl:flex flex-col items-end pointer-events-none"
    >
      {/* Forensic Exhibit Pill */}
      {showTag && (
        <div
          className={`mb-2 px-3 py-1 rounded-lg border text-[10px] sm:text-xs font-mono-dossier shadow-2xl transition-all pointer-events-auto ${
            nightMode
              ? "bg-slate-900/95 border-amber-400/55 text-amber-200"
              : "bg-white/95 border-purple-500/60 text-stone-900"
          }`}
        >
          68°C Porcelain Espresso • Top-Down Table Exhibit
        </div>
      )}

      {/* Top-View Realistic Coffee Saucer Photo Proportionally Scaled Beside Book */}
      <button
        type="button"
        onClick={handleCupTap}
        onMouseEnter={() => setShowTag(true)}
        onMouseLeave={() => setShowTag(false)}
        aria-label="Inspect top-view 68 degree Celsius porcelain espresso on wooden table"
        title="68°C Espresso • Click to swirl & inspect"
        className="pointer-events-auto relative w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 xl:w-44 xl:h-44 cursor-pointer group focus:outline-none"
      >
        {/* 1. Directional Cast Shadow Across Wooden Table Planks */}
        <div
          className="absolute inset-0 rounded-full transition-transform duration-300 group-hover:scale-105"
          style={{
            background:
              "radial-gradient(circle at 46% 46%, rgba(0,0,0,0.78) 45%, rgba(0,0,0,0.42) 68%, transparent 88%)",
            transform: "translate(6px, 8px) scale(1.12)",
          }}
        />

        {/* 2. Dark Stitched Leather Desk Coaster Ring Under Saucer */}
        <div
          className="absolute -inset-1 rounded-full border-2 shadow-xl"
          style={{
            background:
              "radial-gradient(circle at 40% 35%, #4a2e1d 0%, #2b180e 75%, #170b05 100%)",
            borderColor: "#140a04",
            boxShadow:
              "inset 0 0 0 2px rgba(217, 165, 98, 0.22), 0 8px 18px rgba(0,0,0,0.65)",
          }}
        />

        {/* 3. Photorealistic Top-View Espresso Saucer Image (Circular Cropped flush to porcelain rim!) */}
        <div className="relative w-full h-full rounded-full overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.65)] ring-1 ring-black/25">
          <img
            src="/images/coffee-topview.jpg"
            alt="Top-down view of porcelain espresso cup and spoon on saucer"
            className={`w-full h-full object-cover scale-[1.11] transition-all duration-300 group-hover:scale-[1.13] ${
              nightMode
                ? "brightness-[0.86] contrast-[1.06] saturate-[0.95]"
                : "brightness-[1.01] contrast-[1.02]"
            }`}
          />

          {/* Warm Night-Lamp Radial Lighting Grade (blends porcelain naturally with dark table) */}
          {nightMode && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 32% 30%, rgba(251, 191, 36, 0.08) 0%, rgba(15, 23, 42, 0.26) 80%)",
              }}
            />
          )}

          {/* 4. Interactive Crema Thermal Ripple Wave Centered Over Coffee Surface */}
          <div
            key={swirlCount}
            className="coffee-ripple-ring pointer-events-none absolute left-[50.5%] top-[50%] -translate-x-1/2 -translate-y-1/2 w-[36%] h-[36%] rounded-full border border-amber-200/55"
          />

          {/* Live 68°C Micro Forensic Badge Pill on Saucer Edge */}
          <span
            className={`pointer-events-none absolute bottom-1.5 right-2.5 px-1.5 py-0.2 rounded text-[8px] font-mono-dossier font-bold tracking-tight shadow ${
              nightMode
                ? "bg-slate-950/80 text-amber-300 border border-amber-400/40"
                : "bg-stone-900/80 text-amber-200 border border-stone-600"
            }`}
          >
            68°C
          </span>
        </div>

        {/* 5. Curling Animated Rising Steam Plumes Directly Above Real Espresso Cup */}
        <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-14 h-16 overflow-visible z-20">
          <svg
            viewBox="0 0 80 80"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <filter id="topEspressoSteam">
                <feGaussianBlur stdDeviation="2.5" />
              </filter>
            </defs>
            <path
              d="M34 64 C26 48, 44 36, 32 18 C28 10, 36 4, 36 4"
              fill="none"
              stroke={
                nightMode
                  ? "rgba(248, 250, 252, 0.48)"
                  : "rgba(255, 255, 255, 0.78)"
              }
              strokeWidth="4.8"
              strokeLinecap="round"
              filter="url(#topEspressoSteam)"
              className="coffee-steam-wisp"
            />
            <path
              d="M44 66 C52 50, 36 38, 46 20 C48 12, 42 6, 42 6"
              fill="none"
              stroke={
                nightMode
                  ? "rgba(226, 232, 240, 0.42)"
                  : "rgba(255, 255, 255, 0.68)"
              }
              strokeWidth="4.2"
              strokeLinecap="round"
              filter="url(#topEspressoSteam)"
              className="coffee-steam-wisp"
              style={{ animationDelay: "0.95s" }}
            />
            <path
              d="M39 62 C35 44, 48 34, 38 14"
              fill="none"
              stroke={
                nightMode
                  ? "rgba(241, 245, 249, 0.36)"
                  : "rgba(255, 255, 255, 0.6)"
              }
              strokeWidth="3.2"
              strokeLinecap="round"
              filter="url(#topEspressoSteam)"
              className="coffee-steam-wisp"
              style={{ animationDelay: "1.7s" }}
            />
          </svg>
        </div>
      </button>
    </div>
  );
}
