"use client";

import React from "react";

interface SuspectAvatarProps {
  id: string;
  name: string;
}

const DIRECT_PORTRAITS: Record<string, string> = {
  ashish: "/images/suspect-ashish.jpg",
  ayush: "/images/portrait-ayush.jpg",
  vijay: "/images/portrait-vijay.jpg",
  ramesh: "/images/portrait-vijay.jpg",
  mahek: "/images/portrait-mahek.jpg",
};

const SEAL_PROFILES: Record<
  string,
  { initials: string; tag: string; bgFrom: string; bgTo: string; accent: string }
> = {
  prerna: {
    initials: "PV",
    tag: "ROYAL ENVOY",
    bgFrom: "#4c1d95",
    bgTo: "#1e1b4b",
    accent: "#fbbf24",
  },
  ankita: {
    initials: "AV",
    tag: "ARCHITECT",
    bgFrom: "#1e1b4b",
    bgTo: "#0f172a",
    accent: "#a855f7",
  },
  rohan: {
    initials: "RD",
    tag: "CYBER OPS",
    bgFrom: "#0f172a",
    bgTo: "#1e293b",
    accent: "#38bdf8",
  },
  kabir: {
    initials: "KV",
    tag: "CIPHER LOG",
    bgFrom: "#2e1065",
    bgTo: "#090d16",
    accent: "#d8b4fe",
  },
  monica: {
    initials: "MR",
    tag: "INTERPOL",
    bgFrom: "#172554",
    bgTo: "#090d16",
    accent: "#fbbf24",
  },
  meera: {
    initials: "MI",
    tag: "AUDITOR",
    bgFrom: "#3b0764",
    bgTo: "#0f172a",
    accent: "#f59e0b",
  },
};

export default function SuspectAvatar({ id, name }: SuspectAvatarProps) {
  const directSrc = DIRECT_PORTRAITS[id];
  if (directSrc) {
    return (
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d1018] shadow-md">
        <img
          src={directSrc}
          alt={`Dossier portrait of ${name}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 comic-halftone opacity-20 pointer-events-none" />
      </div>
    );
  }

  if (id === "mayank") {
    return (
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d1018] shadow-md">
        <svg
          viewBox="112 22 24 24"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          role="img"
          aria-label={`Dossier portrait of ${name}`}
        >
          <image
            href="/images/comic-ch2-library.jpg"
            x="0"
            y="0"
            width="160"
            height="90"
            preserveAspectRatio="none"
          />
        </svg>
        <div className="absolute inset-0 comic-halftone opacity-20 pointer-events-none" />
      </div>
    );
  }

  const seal = SEAL_PROFILES[id] ?? {
    initials: name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join(""),
    tag: "CASE FILE",
    bgFrom: "#1e293b",
    bgTo: "#0f172a",
    accent: "#a855f7",
  };

  return (
    <div
      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 shadow-md flex flex-col items-center justify-center select-none"
      style={{
        background: `linear-gradient(145deg, ${seal.bgFrom}, ${seal.bgTo})`,
      }}
      aria-label={`Dossier crest for ${name}`}
    >
      <div
        className="w-8 h-8 rounded-full border flex items-center justify-center font-cover-title font-bold text-sm text-white"
        style={{ borderColor: seal.accent }}
      >
        {seal.initials}
      </div>
      <span
        className="mt-0.5 font-mono-dossier text-[7.5px] font-bold tracking-wider uppercase"
        style={{ color: seal.accent }}
      >
        {seal.tag}
      </span>
    </div>
  );
}
