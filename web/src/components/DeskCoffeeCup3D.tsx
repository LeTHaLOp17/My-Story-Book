"use client";

import React, { useState } from "react";

interface DeskCoffeeCup3DProps {
  nightMode: boolean;
}

export default function DeskCoffeeCup3D({ nightMode }: DeskCoffeeCup3DProps) {
  const [sipRipple, setSipRipple] = useState(0);
  const [showTag, setShowTag] = useState(false);

  const handleCupTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSipRipple((c) => c + 1);
    setShowTag((prev) => !prev);
  };

  return (
    <div
      data-no-flip="true"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-6 z-30 select-none flex flex-col items-end pointer-events-none"
    >
      {/* Forensic Espresso Tooltip Pill */}
      {showTag && (
        <div
          className={`mb-2 px-2.5 py-1 rounded-lg border text-[10px] font-mono-dossier shadow-xl transition-all pointer-events-auto ${
            nightMode
              ? "bg-slate-900/95 border-amber-400/50 text-amber-200"
              : "bg-white/95 border-purple-400 text-stone-900"
          }`}
        >
          68°C Porcelain Espresso • Exhibit A
        </div>
      )}

      {/* 3D Porcelain Espresso Cup + Saucer resting on Wood Table */}
      <button
        type="button"
        onClick={handleCupTap}
        onMouseEnter={() => setShowTag(true)}
        onMouseLeave={() => setShowTag(false)}
        aria-label="Inspect 68 degree Celsius porcelain espresso cup on table"
        title="68°C Espresso • Click to swirl"
        className="pointer-events-auto relative w-20 h-20 sm:w-24 sm:h-24 cursor-pointer group focus:outline-none"
      >
        {/* Rising Animated Steam Plumes */}
        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-14 h-14 flex items-end justify-center gap-1.5">
          <span
            className="coffee-steam-wisp w-2 h-8 rounded-full blur-[3px]"
            style={{
              background: nightMode
                ? "linear-gradient(to top, rgba(248,250,252,0.34), transparent)"
                : "linear-gradient(to top, rgba(255,255,255,0.58), transparent)",
              animationDelay: "0s",
            }}
          />
          <span
            className="coffee-steam-wisp w-2.5 h-10 rounded-full blur-[3.5px]"
            style={{
              background: nightMode
                ? "linear-gradient(to top, rgba(241,245,249,0.42), transparent)"
                : "linear-gradient(to top, rgba(255,255,255,0.68), transparent)",
              animationDelay: "0.75s",
            }}
          />
          <span
            className="coffee-steam-wisp w-2 h-7 rounded-full blur-[3px]"
            style={{
              background: nightMode
                ? "linear-gradient(to top, rgba(226,232,240,0.3), transparent)"
                : "linear-gradient(to top, rgba(255,255,255,0.52), transparent)",
              animationDelay: "1.45s",
            }}
          />
        </div>

        {/* Table Cast Shadow beneath Saucer */}
        <div
          className="absolute bottom-1 left-1 right-1 h-8 rounded-[50%] transition-transform duration-300 group-hover:scale-105"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 55%, transparent 78%)",
            transform: "translate(4px, 5px)",
          }}
        />

        {/* 3D Ceramic Saucer Base & Dish Rim */}
        <div
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[74px] h-[34px] sm:w-[88px] sm:h-[40px] rounded-[50%] border"
          style={{
            background: nightMode
              ? "linear-gradient(145deg, #cbd5e1 0%, #94a3b8 45%, #475569 100%)"
              : "linear-gradient(145deg, #ffffff 0%, #ebe5da 55%, #cfc5b4 100%)",
            borderColor: nightMode
              ? "rgba(148,163,184,0.45)"
              : "rgba(168,162,158,0.65)",
            boxShadow:
              "inset 0 3px 6px rgba(255,255,255,0.45), inset 0 -4px 8px rgba(0,0,0,0.38)",
          }}
        >
          {/* Inner Saucer Well */}
          <div
            className="absolute inset-x-3 inset-y-2 rounded-[50%]"
            style={{
              background: nightMode
                ? "radial-gradient(circle at 45% 40%, #64748b, #334155)"
                : "radial-gradient(circle at 45% 40%, #e7e1d6, #d4cab8)",
              boxShadow: "inset 0 2px 5px rgba(0,0,0,0.4)",
            }}
          />
        </div>

        {/* 3D Ceramic Handle */}
        <div
          className="absolute bottom-[22px] sm:bottom-[26px] right-[4px] sm:right-[5px] w-5 h-6 sm:w-6 sm:h-7 rounded-r-full border-[4px] sm:border-[5px]"
          style={{
            borderColor: nightMode ? "#94a3b8" : "#f5f2ea",
            boxShadow:
              "2px 3px 6px rgba(0,0,0,0.55), inset 1px 1px 2px rgba(255,255,255,0.55)",
            transform: "rotate(-6deg)",
          }}
        />

        {/* 3D Porcelain Cup Cylinder Wall */}
        <div
          className="absolute bottom-[13px] sm:bottom-[15px] left-1/2 -translate-x-1/2 w-[50px] h-[36px] sm:w-[60px] sm:h-[42px] rounded-b-[46%] overflow-hidden border-x border-b"
          style={{
            background: nightMode
              ? "linear-gradient(90deg, #64748b 0%, #e2e8f0 28%, #94a3b8 65%, #334155 100%)"
              : "linear-gradient(90deg, #d6cfc3 0%, #ffffff 28%, #ede8df 66%, #bdb4a4 100%)",
            borderColor: nightMode
              ? "rgba(148,163,184,0.4)"
              : "rgba(168,162,158,0.5)",
            boxShadow: "0 6px 10px -2px rgba(0,0,0,0.55)",
          }}
        >
          {/* Thin Royal Purple & Gold Crest Accent Band around Cup */}
          <div className="w-full h-[3px] mt-[8px] bg-gradient-to-r from-purple-700 via-purple-500 to-amber-500 opacity-85" />
        </div>

        {/* Cup Top Rim & 3D Hot Espresso Liquid Surface */}
        <div
          className="absolute top-[18px] sm:top-[17px] left-1/2 -translate-x-1/2 w-[52px] h-[22px] sm:w-[62px] sm:h-[26px] rounded-[50%] p-[3px] border"
          style={{
            background: nightMode
              ? "linear-gradient(135deg, #e2e8f0, #64748b)"
              : "linear-gradient(135deg, #ffffff, #cfc7b8)",
            borderColor: nightMode
              ? "rgba(226,232,240,0.55)"
              : "rgba(214,211,209,0.9)",
            boxShadow: "0 2px 5px rgba(0,0,0,0.35)",
          }}
        >
          {/* Espresso Liquid + Golden Crema Ring */}
          <div
            key={sipRipple}
            className="relative w-full h-full rounded-[50%] overflow-hidden"
            style={{
              background:
                "radial-gradient(ellipse at 42% 45%, #3c1b0a 0%, #5a2b12 48%, #a16227 78%, #d99b4e 100%)",
              boxShadow: "inset 0 2px 5px rgba(0,0,0,0.7)",
            }}
          >
            {/* Animated Concentric Crema Swirl Ripple */}
            <div className="coffee-ripple-ring absolute inset-1 rounded-[50%] border border-amber-200/35 pointer-events-none" />
            {/* Specular Cup Rim Reflection */}
            <div className="absolute top-1 left-2 w-4 h-1 rounded-full bg-white/35 blur-[0.5px] -rotate-12 pointer-events-none" />
          </div>
        </div>
      </button>
    </div>
  );
}
