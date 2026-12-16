"use client";

import React from "react";

interface SuspectAvatarProps {
  id: string;
  name: string;
}

export default function SuspectAvatar({ id, name }: SuspectAvatarProps) {
  if (id === "ashish") {
    return (
      <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d081a] shadow-md">
        <img
          src="/images/suspect-ashish.jpg"
          alt={`Dossier portrait of ${name}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 comic-halftone opacity-35 pointer-events-none" />
      </div>
    );
  }

  return (
    <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d081a] shadow-md">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        role="img"
        aria-label={`Dossier illustration of ${name}`}
      >
        <defs>
          <radialGradient id={`bg-${id}`} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={id === "mahek" ? "#581c87" : id === "ankita" ? "#4c1d95" : "#3b0764"} />
            <stop offset="100%" stopColor="#090514" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#bg-${id})`} />
        <g opacity="0.2" fill="#e9d5ff">
          <circle cx="15" cy="18" r="1.5" />
          <circle cx="84" cy="22" r="1.5" />
          <circle cx="80" cy="82" r="1.5" />
          <circle cx="18" cy="78" r="1.5" />
        </g>

        {id === "mayank" && (
          <g>
            {/* Broad uniformed shoulders + peaked cap silhouette + security medal */}
            <path d="M16 100 C18 72, 32 66, 50 66 C68 66, 82 72, 84 100 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
            <path d="M35 34 C35 20, 65 20, 65 34 L63 54 C61 63, 39 63, 37 54 Z" fill="#d6a584" stroke="#1e1b2e" strokeWidth="1.5" />
            <path d="M31 31 L69 31 L64 19 C56 16, 44 16, 36 19 Z" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.5" />
            <rect x="33" y="29" width="34" height="4" fill="#a855f7" />
            {/* Stern eyes & mustache */}
            <path d="M40 42 L47 43 M53 43 L60 42" stroke="#1e1b2e" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M44 53 Q50 51 56 53" stroke="#1e1b2e" strokeWidth="2" fill="none" />
            {/* White gypsum dust speckles on left shoulder */}
            <circle cx="28" cy="82" r="1.8" fill="#f8fafc" />
            <circle cx="32" cy="86" r="1.4" fill="#f8fafc" />
            <circle cx="25" cy="88" r="1.2" fill="#f8fafc" />
            <polygon points="68,78 72,86 64,86" fill="#f0abfc" />
          </g>
        )}

        {id === "mahek" && (
          <g>
            {/* Emerald silk gown shoulders + flowing dark hair + violin bow */}
            <path d="M18 100 C22 72, 36 68, 50 68 C64 68, 78 72, 82 100 Z" fill="#065f46" stroke="#34d399" strokeWidth="2" />
            <path d="M29 36 C28 18, 72 18, 71 36 L75 68 C66 64, 34 64, 25 68 Z" fill="#0f0a1a" />
            <ellipse cx="50" cy="41" rx="14" ry="17" fill="#e2b49a" stroke="#1e1b2e" strokeWidth="1.5" />
            <path d="M36 33 Q50 20 64 33" fill="#0f0a1a" />
            <path d="M41 40 Q44 38 47 40 M53 40 Q56 38 59 40" stroke="#1e1b2e" strokeWidth="1.8" fill="none" />
            <path d="M45 50 Q50 53 55 50" stroke="#9d174d" strokeWidth="1.8" fill="none" />
            {/* Violin bow diagonal */}
            <line x1="18" y1="92" x2="84" y2="26" stroke="#f5d0fe" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {id === "ankita" && (
          <g>
            {/* Charcoal blazer + glasses + blueprint scroll */}
            <path d="M18 100 C22 72, 35 67, 50 67 C65 67, 78 72, 82 100 Z" fill="#1e293b" stroke="#c084fc" strokeWidth="2" />
            <path d="M31 35 C31 18, 69 18, 69 35 L71 62 L29 62 Z" fill="#181226" />
            <ellipse cx="50" cy="41" rx="14" ry="16.5" fill="#dfa98b" stroke="#1e1b2e" strokeWidth="1.5" />
            {/* Glasses */}
            <rect x="38" y="36" width="10" height="7" rx="2" fill="none" stroke="#e9d5ff" strokeWidth="1.8" />
            <rect x="52" y="36" width="10" height="7" rx="2" fill="none" stroke="#e9d5ff" strokeWidth="1.8" />
            <line x1="48" y1="39.5" x2="52" y2="39.5" stroke="#e9d5ff" strokeWidth="1.8" />
            {/* Blueprint roll */}
            <rect x="64" y="64" width="18" height="30" rx="4" fill="#3b0764" stroke="#e879f9" strokeWidth="1.6" />
            <ellipse cx="73" cy="64" rx="9" ry="3" fill="#c084fc" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 comic-halftone opacity-25 pointer-events-none" />
    </div>
  );
}
