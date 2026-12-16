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
      className="fixed bottom-2.5 right-2.5 sm:bottom-5 sm:right-6 z-30 select-none flex flex-col items-end pointer-events-none"
    >
      {/* Forensic Exhibit Tooltip */}
      {showTag && (
        <div
          className={`mb-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono-dossier shadow-xl transition-all pointer-events-auto ${
            nightMode
              ? "bg-slate-900/95 border-amber-400/50 text-amber-200"
              : "bg-white/95 border-purple-500/60 text-stone-900"
          }`}
        >
          68°C Porcelain Espresso • Exhibit A
        </div>
      )}

      {/* Sculpted Realistic 3D Porcelain Cup + Saucer + Brass Spoon + Cork Coaster */}
      <button
        type="button"
        onClick={handleCupTap}
        onMouseEnter={() => setShowTag(true)}
        onMouseLeave={() => setShowTag(false)}
        aria-label="Inspect 68 degree Celsius porcelain espresso cup on table"
        title="68°C Porcelain Espresso • Click to swirl"
        className="pointer-events-auto relative w-24 h-24 sm:w-28 sm:h-28 cursor-pointer group focus:outline-none"
      >
        {/* Organic Curving Vapor/Steam Plumes */}
        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-16 h-16 overflow-visible">
          <svg
            viewBox="0 0 80 80"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <filter id="steamBlur">
                <feGaussianBlur stdDeviation="2.6" />
              </filter>
            </defs>
            <path
              d="M32 68 C24 52, 42 40, 30 22 C24 12, 34 4, 34 4"
              fill="none"
              stroke={nightMode ? "rgba(241,245,249,0.42)" : "rgba(255,255,255,0.72)"}
              strokeWidth="4.5"
              strokeLinecap="round"
              filter="url(#steamBlur)"
              className="coffee-steam-wisp"
            />
            <path
              d="M44 70 C54 54, 36 42, 46 24 C50 14, 42 6, 42 6"
              fill="none"
              stroke={nightMode ? "rgba(226,232,240,0.36)" : "rgba(255,255,255,0.62)"}
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#steamBlur)"
              className="coffee-steam-wisp"
              style={{ animationDelay: "0.9s" }}
            />
            <path
              d="M38 66 C34 48, 48 38, 38 18"
              fill="none"
              stroke={nightMode ? "rgba(248,250,252,0.32)" : "rgba(255,255,255,0.58)"}
              strokeWidth="3.2"
              strokeLinecap="round"
              filter="url(#steamBlur)"
              className="coffee-steam-wisp"
              style={{ animationDelay: "1.65s" }}
            />
          </svg>
        </div>

        {/* High-Detail Perspective 3D Porcelain Cup & Saucer SVG */}
        <svg
          viewBox="0 0 180 165"
          className="w-full h-full overflow-visible drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-[1.03]"
          aria-hidden="true"
        >
          <defs>
            {/* Long Ambient + Directional Table Shadow */}
            <radialGradient id="tableShadow" cx="46%" cy="52%" r="52%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.82)" />
              <stop offset="65%" stopColor="rgba(0,0,0,0.42)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>

            {/* Stitched Leather/Cork Coaster */}
            <radialGradient id="coasterGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#523523" />
              <stop offset="70%" stopColor="#352014" />
              <stop offset="100%" stopColor="#1e110a" />
            </radialGradient>

            {/* Sculpted Porcelain Saucer Gradient */}
            <radialGradient id="saucerTop" cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor={nightMode ? "#eef2f6" : "#ffffff"} />
              <stop offset="52%" stopColor={nightMode ? "#cbd5e1" : "#f2ede4"} />
              <stop offset="86%" stopColor={nightMode ? "#64748b" : "#cfc7b8"} />
              <stop offset="100%" stopColor={nightMode ? "#334155" : "#9c9383"} />
            </radialGradient>

            <radialGradient id="saucerWell" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor={nightMode ? "#334155" : "#bfb6a6"} />
              <stop offset="75%" stopColor={nightMode ? "#64748b" : "#dfd8cb"} />
              <stop offset="100%" stopColor={nightMode ? "#94a3b8" : "#f5f1e8"} />
            </radialGradient>

            {/* Cylindrical Tapered Porcelain Cup Shading */}
            <linearGradient id="cupWall" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={nightMode ? "#475569" : "#b8afa0"} />
              <stop offset="22%" stopColor={nightMode ? "#f1f5f9" : "#ffffff"} />
              <stop offset="50%" stopColor={nightMode ? "#cbd5e1" : "#f3efe6"} />
              <stop offset="82%" stopColor={nightMode ? "#64748b" : "#c7beb0"} />
              <stop offset="100%" stopColor={nightMode ? "#1e293b" : "#8c8375"} />
            </linearGradient>

            <linearGradient id="cupVerticalShade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="65%" stopColor="rgba(0,0,0,0.06)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.34)" />
            </linearGradient>

            {/* Glossy 68C Roasted Espresso & Tiger-Stripe Golden Crema */}
            <radialGradient id="espressoCrema" cx="44%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#261006" />
              <stop offset="44%" stopColor="#421d0b" />
              <stop offset="72%" stopColor="#85481a" />
              <stop offset="88%" stopColor="#c47e35" />
              <stop offset="96%" stopColor="#613010" />
              <stop offset="100%" stopColor="#2a1106" />
            </radialGradient>

            {/* Metallic Brass/Silver Espresso Spoon */}
            <linearGradient id="spoonMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="45%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#785614" />
            </linearGradient>
          </defs>

          {/* 1. Desk Cast Shadow */}
          <ellipse cx="96" cy="126" rx="76" ry="32" fill="url(#tableShadow)" />

          {/* 2. Stitched Leather Coaster on Wood Table */}
          <ellipse
            cx="84"
            cy="118"
            rx="68"
            ry="27"
            fill="url(#coasterGrad)"
            stroke="#160c06"
            strokeWidth="2"
          />
          <ellipse
            cx="84"
            cy="117"
            rx="63"
            ry="23.5"
            fill="none"
            stroke="rgba(217, 165, 98, 0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* 3. Saucer Outer Shadow & Sculpted Ceramic Dish */}
          <ellipse cx="86" cy="115" rx="60" ry="23" fill="rgba(0,0,0,0.45)" />
          <ellipse
            cx="84"
            cy="111"
            rx="58"
            ry="22"
            fill="url(#saucerTop)"
            stroke={nightMode ? "#475569" : "#b5aca0"}
            strokeWidth="1.2"
          />
          {/* Saucer Gold/Purple Pin Stripe */}
          <ellipse
            cx="84"
            cy="110.5"
            rx="51"
            ry="18.5"
            fill="none"
            stroke="rgba(126, 34, 206, 0.38)"
            strokeWidth="1"
          />
          {/* Inner Recessed Cup Well */}
          <ellipse cx="84" cy="111.5" rx="31" ry="11.5" fill="url(#saucerWell)" />

          {/* 4. Resting Brass Espresso Spoon on Saucer Rim */}
          <g transform="rotate(14, 118, 121)">
            <ellipse cx="136" cy="121" rx="11" ry="4.5" fill="rgba(0,0,0,0.3)" />
            <path
              d="M96 121 L128 119.5"
              stroke="url(#spoonMetal)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <ellipse
              cx="135"
              cy="119"
              rx="9.5"
              ry="4"
              fill="url(#spoonMetal)"
              stroke="#523808"
              strokeWidth="0.6"
            />
          </g>

          {/* 5. Cup Bottom Cast Shadow onto Saucer Well */}
          <ellipse cx="86" cy="112" rx="28" ry="10" fill="rgba(0,0,0,0.52)" />

          {/* 6. 3D Sculpted Curved Ceramic Handle */}
          <path
            d="M119 64 C146 61, 149 95, 116 98"
            fill="none"
            stroke={nightMode ? "#334155" : "#9c9383"}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M119 64 C145 61, 147 93, 116 97"
            fill="none"
            stroke={nightMode ? "#cbd5e1" : "#faf7f0"}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M122 65 C142 63, 144 85, 125 92"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* 7. Tapered 3D Porcelain Cup Body */}
          <path
            d="M44 56 L53 103 C56 114, 112 114, 115 103 L124 56 Z"
            fill="url(#cupWall)"
          />
          <path
            d="M44 56 L53 103 C56 114, 112 114, 115 103 L124 56 Z"
            fill="url(#cupVerticalShade)"
          />
          {/* Subtle Royal Purple & Gold Crest Ring on Cup Body */}
          <path
            d="M47 71 Q84 82 121 71"
            fill="none"
            stroke="rgba(126, 34, 206, 0.55)"
            strokeWidth="2"
          />
          <path
            d="M47.5 73.5 Q84 84.5 120.5 73.5"
            fill="none"
            stroke="rgba(217, 119, 6, 0.55)"
            strokeWidth="1"
          />

          {/* 8. Rolled Upper Porcelain Cup Rim */}
          <ellipse
            cx="84"
            cy="56"
            rx="40"
            ry="15"
            fill={nightMode ? "#e2e8f0" : "#ffffff"}
            stroke={nightMode ? "#475569" : "#b8afa0"}
            strokeWidth="1.2"
          />
          {/* Inner Cup Rim Depth Wall */}
          <ellipse cx="84" cy="56.5" rx="35.5" ry="12.5" fill="#d6cbb9" />

          {/* 9. Hot Espresso Surface with Golden Crema & Lamp Specular Reflection */}
          <g key={swirlCount}>
            <ellipse cx="84" cy="58.5" rx="34.5" ry="11.5" fill="url(#espressoCrema)" />
            {/* Animated Thermal Swirl Ring */}
            <ellipse
              cx="84"
              cy="58.5"
              rx="25"
              ry="7.5"
              fill="none"
              stroke="rgba(253, 224, 171, 0.35)"
              strokeWidth="1"
              className="coffee-ripple-ring"
              style={{ transformOrigin: "84px 58.5px" }}
            />
            {/* Crema Micro-Bubbles */}
            <circle cx="65" cy="58" r="1.1" fill="#e9be7a" opacity="0.7" />
            <circle cx="98" cy="61" r="0.9" fill="#e9be7a" opacity="0.6" />
            <circle cx="77" cy="53" r="0.8" fill="#f5d59c" opacity="0.65" />
            {/* Overhead Lamp Gloss Specular Arc */}
            <path
              d="M60 54 Q76 49 92 52"
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </button>
    </div>
  );
}
