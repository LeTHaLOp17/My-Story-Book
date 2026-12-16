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

const CROPPED_PORTRAITS: Record<
  string,
  {
    src: string;
    imgW: number;
    imgH: number;
    viewBox: string;
    filterClass?: string;
  }
> = {
  mayank: {
    src: "/images/comic-ch2-library.jpg",
    imgW: 160,
    imgH: 90,
    viewBox: "110 20 31 31",
  },
  ankita: {
    src: "/images/comic-ch4-dock.jpg",
    imgW: 160,
    imgH: 90,
    viewBox: "114 10 34 34",
  },
  rohan: {
    src: "/images/comic-ch2-dust.jpg",
    imgW: 160,
    imgH: 90,
    viewBox: "43 21 31 31",
  },
  kabir: {
    src: "/images/comic-cover.jpg",
    imgW: 120,
    imgH: 160,
    viewBox: "46 28 36 36",
    filterClass: "sepia-[35%] saturate-75 contrast-110",
  },
  monica: {
    src: "/images/comic-ch5-reveal.jpg",
    imgW: 160,
    imgH: 90,
    viewBox: "94 23 22 22",
  },
  meera: {
    src: "/images/comic-ch2-library.jpg",
    imgW: 160,
    imgH: 90,
    viewBox: "90 29 24 24",
    filterClass: "hue-rotate-[15deg] saturate-90",
  },
};

export default function SuspectAvatar({ id, name }: SuspectAvatarProps) {
  const directSrc = DIRECT_PORTRAITS[id];
  if (directSrc) {
    return (
      <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d1018] shadow-md">
        <img
          src={directSrc}
          alt={`Dossier portrait of ${name}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 comic-halftone opacity-25 pointer-events-none" />
      </div>
    );
  }

  const crop = CROPPED_PORTRAITS[id] ?? {
    src: "/images/portrait-ayush.jpg",
    imgW: 100,
    imgH: 100,
    viewBox: "0 0 100 100",
  };

  return (
    <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-purple-500/60 shrink-0 bg-[#0d1018] shadow-md">
      <svg
        viewBox={crop.viewBox}
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full ${crop.filterClass ?? ""}`}
        role="img"
        aria-label={`Dossier portrait of ${name}`}
      >
        <image
          href={crop.src}
          x="0"
          y="0"
          width={crop.imgW}
          height={crop.imgH}
          preserveAspectRatio="none"
        />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 comic-halftone opacity-25 pointer-events-none" />
    </div>
  );
}
