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
            <stop
              offset="0%"
              stopColor={
                id === "mahek"
                  ? "#581c87"
                  : id === "rohan"
                  ? "#312e81"
                  : id === "monica"
                  ? "#4a044e"
                  : id === "vijay" || id === "ramesh"
                  ? "#5b21b6"
                  : id === "ayush"
                  ? "#4338ca"
                  : "#4c1d95"
              }
            />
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
            <path d="M16 100 C18 72, 32 66, 50 66 C68 66, 82 72, 84 100 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
            <path d="M35 34 C35 20, 65 20, 65 34 L63 54 C61 63, 39 63, 37 54 Z" fill="#d6a584" stroke="#1e1b2e" strokeWidth="1.5" />
            <path d="M31 31 L69 31 L64 19 C56 16, 44 16, 36 19 Z" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.5" />
            <rect x="33" y="29" width="34" height="4" fill="#a855f7" />
            <path d="M40 42 L47 43 M53 43 L60 42" stroke="#1e1b2e" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M44 53 Q50 51 56 53" stroke="#1e1b2e" strokeWidth="2" fill="none" />
            <circle cx="28" cy="82" r="1.8" fill="#f8fafc" />
            <circle cx="32" cy="86" r="1.4" fill="#f8fafc" />
            <circle cx="25" cy="88" r="1.2" fill="#f8fafc" />
            <polygon points="68,78 72,86 64,86" fill="#f0abfc" />
          </g>
        )}

        {id === "mahek" && (
          <g>
            <path d="M18 100 C22 72, 36 68, 50 68 C64 68, 78 72, 82 100 Z" fill="#065f46" stroke="#34d399" strokeWidth="2" />
            <path d="M29 36 C28 18, 72 18, 71 36 L75 68 C66 64, 34 64, 25 68 Z" fill="#0f0a1a" />
            <ellipse cx="50" cy="41" rx="14" ry="17" fill="#e2b49a" stroke="#1e1b2e" strokeWidth="1.5" />
            <path d="M36 33 Q50 20 64 33" fill="#0f0a1a" />
            <path d="M41 40 Q44 38 47 40 M53 40 Q56 38 59 40" stroke="#1e1b2e" strokeWidth="1.8" fill="none" />
            <path d="M45 50 Q50 53 55 50" stroke="#9d174d" strokeWidth="1.8" fill="none" />
            <line x1="18" y1="92" x2="84" y2="26" stroke="#f5d0fe" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {id === "ankita" && (
          <g>
            <path d="M18 100 C22 72, 35 67, 50 67 C65 67, 78 72, 82 100 Z" fill="#1e293b" stroke="#c084fc" strokeWidth="2" />
            <path d="M31 35 C31 18, 69 18, 69 35 L71 62 L29 62 Z" fill="#181226" />
            <ellipse cx="50" cy="41" rx="14" ry="16.5" fill="#dfa98b" stroke="#1e1b2e" strokeWidth="1.5" />
            <rect x="38" y="36" width="10" height="7" rx="2" fill="none" stroke="#e9d5ff" strokeWidth="1.8" />
            <rect x="52" y="36" width="10" height="7" rx="2" fill="none" stroke="#e9d5ff" strokeWidth="1.8" />
            <line x1="48" y1="39.5" x2="52" y2="39.5" stroke="#e9d5ff" strokeWidth="1.8" />
            <rect x="64" y="64" width="18" height="30" rx="4" fill="#3b0764" stroke="#e879f9" strokeWidth="1.6" />
            <ellipse cx="73" cy="64" rx="9" ry="3" fill="#c084fc" />
          </g>
        )}

        {id === "ayush" && (
          <g>
            {/* Protagonist Ayush Kumar Patel with detective coat, pocket watch & brass loupe */}
            <path d="M16 100 C20 71, 34 66, 50 66 C66 66, 80 71, 84 100 Z" fill="#1e293b" stroke="#a855f7" strokeWidth="2" />
            <path d="M40 66 L50 86 L60 66" fill="#0f172a" />
            <ellipse cx="50" cy="41" rx="14" ry="16" fill="#d8a280" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M35 37 C34 19, 66 19, 65 37 Q51 25 35 37 Z" fill="#0f172a" />
            <path d="M41 41 L47 41 M53 41 L59 41" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <path d="M44 51 Q50 54 56 51" stroke="#0f172a" strokeWidth="1.8" fill="none" />
            <circle cx="72" cy="79" r="8.5" fill="#1e1b2e" stroke="#fbbf24" strokeWidth="2" />
            <line x1="72" y1="79" x2="72" y2="73" stroke="#fde68a" strokeWidth="1.5" />
            <line x1="72" y1="79" x2="76" y2="79" stroke="#fde68a" strokeWidth="1.5" />
          </g>
        )}

        {(id === "vijay" || id === "ramesh") && (
          <g>
            {/* Grandfather/Father watchmaker with white hair, warm brass loupe & pocket watch */}
            <path d="M18 100 C22 72, 34 67, 50 67 C66 67, 78 72, 82 100 Z" fill="#2e1065" stroke="#fbbf24" strokeWidth="2" />
            <ellipse cx="50" cy="41" rx="14" ry="16" fill="#d9a07e" stroke="#1e1b2e" strokeWidth="1.5" />
            <path d="M35 35 C35 20, 65 20, 65 35 Q50 26 35 35 Z" fill="#e2e8f0" />
            <path d="M41 51 Q50 56 59 51" stroke="#e2e8f0" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            {/* Brass watchmaker loupe over right eye */}
            <circle cx="57" cy="40" r="6" fill="#fbbf24" fillOpacity="0.25" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="72" cy="79" r="9" fill="#1e1b2e" stroke="#fbbf24" strokeWidth="2" />
            <line x1="72" y1="79" x2="72" y2="73" stroke="#fde68a" strokeWidth="1.5" />
            <line x1="72" y1="79" x2="76" y2="79" stroke="#fde68a" strokeWidth="1.5" />
          </g>
        )}

        {id === "rohan" && (
          <g>
            {/* Tech analyst with headset & glowing laptop reflection */}
            <path d="M16 100 C20 72, 34 67, 50 67 C66 67, 80 72, 84 100 Z" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="2" />
            <ellipse cx="50" cy="42" rx="14" ry="16" fill="#d69c7a" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M35 36 C36 20, 64 20, 65 36 Q50 28 35 36 Z" fill="#090714" />
            {/* Headset band + mic */}
            <path d="M33 43 C31 20, 69 20, 67 43" fill="none" stroke="#c084fc" strokeWidth="3" />
            <rect x="30" y="38" width="6" height="11" rx="2" fill="#a855f7" />
            <rect x="64" y="38" width="6" height="11" rx="2" fill="#a855f7" />
            <path d="M33 48 Q40 56 49 54" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
            <rect x="26" y="76" width="48" height="22" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          </g>
        )}

        {id === "kabir" && (
          <g>
            {/* Faded memory portrait with glowing cipher ring & jasmine */}
            <path d="M18 100 C22 72, 35 67, 50 67 C65 67, 78 72, 82 100 Z" fill="#3b0764" stroke="#e879f9" strokeWidth="1.8" strokeDasharray="3 2" />
            <ellipse cx="50" cy="41" rx="14" ry="16" fill="#dfb095" stroke="#1e1b2e" strokeWidth="1.4" opacity="0.9" />
            <path d="M35 35 C35 19, 65 19, 65 35 Q50 27 35 35 Z" fill="#140c24" />
            <path d="M43 49 Q50 53 57 49" stroke="#1e1b2e" strokeWidth="1.6" fill="none" />
            <circle cx="72" cy="78" r="8" fill="none" stroke="#f0abfc" strokeWidth="2" strokeDasharray="4 2" />
          </g>
        )}

        {id === "monica" && (
          <g>
            {/* Interpol Inspector with crisp blazer & gold badge */}
            <path d="M16 100 C20 71, 34 66, 50 66 C66 66, 80 71, 84 100 Z" fill="#0f172a" stroke="#e879f9" strokeWidth="2" />
            <path d="M32 38 C32 18, 68 18, 68 38 L66 60 L34 60 Z" fill="#120b1f" />
            <ellipse cx="50" cy="41" rx="13.5" ry="16" fill="#d9a182" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M40 39 L47 40 M53 40 L60 39" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <polygon points="31,74 37,79 34,87 28,87 25,79" fill="#fbbf24" stroke="#f5f3ff" strokeWidth="1" />
          </g>
        )}

        {id === "meera" && (
          <g>
            {/* Senior Vault Auditor in plum saree/blazer holding ledger */}
            <path d="M18 100 C22 72, 35 67, 50 67 C65 67, 78 72, 82 100 Z" fill="#701a75" stroke="#f0abfc" strokeWidth="2" />
            <path d="M31 35 C31 18, 69 18, 69 35 L70 58 L30 58 Z" fill="#180d24" />
            <ellipse cx="50" cy="41" rx="13.5" ry="16" fill="#dfa98b" stroke="#1e1b2e" strokeWidth="1.5" />
            <circle cx="50" cy="54" r="1.5" fill="#f0abfc" />
            <rect x="61" y="69" width="16" height="22" rx="2" fill="#f5f3ff" stroke="#a855f7" strokeWidth="1.6" />
            <line x1="65" y1="76" x2="73" y2="76" stroke="#7e22ce" strokeWidth="1.5" />
            <line x1="65" y1="81" x2="73" y2="81" stroke="#7e22ce" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 comic-halftone opacity-25 pointer-events-none" />
    </div>
  );
}
