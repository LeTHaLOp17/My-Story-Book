"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  EyeOff,
  Moon,
  RotateCcw,
  RotateCw,
  Smartphone,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import InteractiveBookPlate, { type ClueHotspot } from "./InteractiveBookPlate";
import CaseSolverLab from "./CaseSolverLab";
import HandwritingPracticePad from "./HandwritingPracticePad";
import CaseVisualizations from "./CaseVisualizations";
import SuspectAvatar from "./SuspectAvatar";
import {
  SCENE_AUDIO_LABELS,
  suspenseAudio,
  type StorySceneId,
} from "@/lib/suspenseAudio";

export interface StoryData {
  meta: {
    title: string;
    subtitle: string;
    author: string;
    protagonist: string;
    readingLevel: string;
    inspiredBy: string[];
  };
  caseBrief: {
    location: string;
    timeOfCrime: string;
    storySetup?: { question: string; answer: string }[];
    impossibleFacts: string[];
    cipherChallenge: {
      etchedText: string;
      hint: string;
      solution: string;
    };
  };
  suspects: {
    id: string;
    name: string;
    role: string;
    alibi: string;
    clue: string;
  }[];
  supportingCast?: {
    id: string;
    name: string;
    relation: string;
    backstory: string;
  }[];
  chapters: {
    number: number;
    title: string;
    scene3d: string;
    gapQuote: string;
    paragraphs: string[];
    vocab: { word: string; meaning: string }[];
  }[];
  craftLessons: {
    title: string;
    badExample: string;
    goodExample: string;
    rule: string;
  }[];
  handwritingSheets: {
    sheetTitle: string;
    instruction: string;
    lines: string[];
  }[];
}

const CHAPTER_PLATES: Record<
  number,
  {
    imageSrc: string;
    comicSrc: string;
    comicSfx: string;
    comicCaption: string;
    midComicSrc: string;
    midComicSfx: string;
    midComicCaption: string;
    sceneId: StorySceneId;
    plateTitle: string;
    caption: string;
    hotspots: ClueHotspot[];
  }
> = {
  1: {
    imageSrc: "/images/plate-vault.jpg",
    comicSrc: "/images/comic-ch1-storm.jpg",
    comicSfx: "KRAAK-BOOM!",
    comicCaption: "12:08 AM • Speedboat storm crossing & 68°C espresso forensics",
    midComicSrc: "/images/comic-ch1-watch.jpg",
    midComicSfx: "68°C & GLASS!",
    midComicCaption:
      "Ayush inspects the cracked Swiss watch, thermometer & cloudy glass stone",
    sceneId: "chapter-1",
    plateTitle: "Plate I • Sub-Level Vault",
    caption: "The 14-ton titanium door remained sealed while Box 09 stood empty.",
    hotspots: [
      {
        id: "door",
        xPercent: 52,
        yPercent: 38,
        label: "14-Ton Titanium Door",
        note: "Zero biometric openings recorded between 9:00 PM and 12:15 AM.",
      },
      {
        id: "lasers",
        xPercent: 72,
        yPercent: 55,
        label: "Crimson Laser Matrix",
        note: "Every floor beam stayed unbroken—proving nobody walked through the doorway.",
      },
      {
        id: "pedestal",
        xPercent: 50,
        yPercent: 84,
        label: "Box 09 Scale (1,600.0 g)",
        note: "The total weight stayed locked at 1,600 grams using cut glass + 400g lead.",
      },
    ],
  },
  2: {
    imageSrc: "/images/plate-library.jpg",
    comicSrc: "/images/comic-ch2-library.jpg",
    comicSfx: "ZOOM 400%!",
    comicCaption: "11:42 PM • Ayush freezes Camera 4 and exposes the dry fountain",
    midComicSrc: "/images/comic-ch2-dust.jpg",
    midComicSfx: "GYPSUM DUST!",
    midComicCaption:
      "Ayush traps Chief Mayank Patel with white ceiling powder in his boot tread",
    sceneId: "chapter-2",
    plateTitle: "Plate II • The Mansion Library",
    caption:
      "Four suspects wait beside the fireplace while Camera 4 betrays a dry fountain.",
    hotspots: [
      {
        id: "monitor",
        xPercent: 48,
        yPercent: 46,
        label: "Camera 4 Courtyard Feed",
        note: "The stone fountain behind Mahek is OFF—proving the footage was looped from 10:25 PM.",
      },
      {
        id: "violinist",
        xPercent: 72,
        yPercent: 52,
        label: "Mahek Kapoor",
        note: "Former cyber-operative posing as tonight’s concert violinist.",
      },
      {
        id: "chief",
        xPercent: 84,
        yPercent: 60,
        label: "Chief Mayank Patel",
        note: "Fine white gypsum ceiling dust hides in his left sleeve cuff and shoe tread.",
      },
    ],
  },
  3: {
    imageSrc: "/images/plate-shaft.jpg",
    comicSrc: "/images/comic-ch3-cryo.jpg",
    comicSfx: "45s PURGE!",
    comicCaption:
      "CRYO TRAP • Blast doors slam as Ayush rips the thermal sensor wire",
    midComicSrc: "/images/comic-ch3-cipher.jpg",
    midComicSfx: "D → A UNLOCKED!",
    midComicCaption:
      "Frost coats the glass as Ayush cracks GENEVA DOCK FOUR in seconds",
    sceneId: "chapter-3",
    plateTitle: "Plate III • 18cm Cryo Shaft",
    caption:
      "No human could fit inside 18 centimeters—so Rook sent a silent machine.",
    hotspots: [
      {
        id: "cable",
        xPercent: 50,
        yPercent: 22,
        label: "Carbon-Fiber Winch Line",
        note: "Fresh micro-scratches on the upper rim match a thin tether lowered during fireworks.",
      },
      {
        id: "crawler",
        xPercent: 50,
        yPercent: 52,
        label: "Magnetic Micro-Crawler",
        note: "Guided down the freezing pipe straight into Box 09’s roof service chute.",
      },
      {
        id: "drive",
        xPercent: 50,
        yPercent: 72,
        label: "Project Chimera Red Drive",
        note: "400 grams—swapped smoothly for a 400-gram lead counterweight cylinder.",
      },
    ],
  },
  4: {
    imageSrc: "/images/plate-dock.jpg",
    comicSrc: "/images/comic-ch4-dock.jpg",
    comicSfx: "PIER STANDOFF!",
    comicCaption: "12:38 AM • Rain-soaked showdown beside the torpedo capsule",
    midComicSrc: "/images/comic-ch4-capsule.jpg",
    midComicSfx: "CHIMERA DRIVE!",
    midComicCaption:
      "Inside the waterproof capsule: the crimson Red Drive & Mahek's warning note",
    sceneId: "chapter-4",
    plateTitle: "Plate IV • Geneva Dock Four",
    caption:
      "Where the underground lake cooling outflow pipe meets the midnight rain.",
    hotspots: [
      {
        id: "lantern",
        xPercent: 68,
        yPercent: 24,
        label: "Dock Four Lantern",
        note: "Decoded from JHQHYD GRFN IRXU using the +3 East cipher ring.",
      },
      {
        id: "capsule",
        xPercent: 56,
        yPercent: 74,
        label: "Waterproof Torpedo Capsule",
        note: "Flushed through the lake outflow pipe carrying the untouched Red Drive and a note for Ayush.",
      },
    ],
  },
  5: {
    imageSrc: "/images/plate-evidence.jpg",
    comicSrc: "/images/comic-ch5-reveal.jpg",
    comicSfx: "CASE CLOSED!",
    comicCaption:
      "1:15 AM • Four clues shatter Ashish's lie—Mahek leaves one jasmine",
    midComicSrc: "/images/comic-ch5-jasmine.jpg",
    midComicSfx: "PICTURE ABHI BAAKI HAI!",
    midComicCaption:
      "Cruiser three stands empty—only a single white jasmine flower remains",
    sceneId: "chapter-5",
    plateTitle: "Plate V • Evidence on Mahogany",
    caption:
      "Two separate crimes solved by coffee heat and a half-turned watch date.",
    hotspots: [
      {
        id: "watch",
        xPercent: 32,
        yPercent: 56,
        label: "Swiss Watch (11:39 PM)",
        note: "Hands wound back to 11:39, but the date wheel is halfway between 14 and 15 (11:55–12:05 AM!).",
      },
      {
        id: "espresso",
        xPercent: 68,
        yPercent: 44,
        label: "68°C Porcelain Espresso",
        note: "Still piping hot at 12:15 AM—brewed minutes before midnight, not at 11:35 PM.",
      },
      {
        id: "gems",
        xPercent: 45,
        yPercent: 74,
        label: "Cloudy Cut-Glass Stones",
        note: "Real diamonds shine crisply under water. Ashish replaced them with glass 6 months ago.",
      },
    ],
  },
};

const SPREAD_META: {
  id: string;
  label: string;
  scene: StorySceneId;
  leftBg: string;
  rightBg: string;
}[] = [
  {
    id: "front-cover",
    label: "Front Cover",
    scene: "cover",
    leftBg: "/images/comic-cover.jpg",
    rightBg: "/images/comic-cover.jpg",
  },
  {
    id: "prologue",
    label: "Pages 01–02 • Prologue",
    scene: "brief",
    leftBg: "/images/plate-vault.jpg",
    rightBg: "/images/comic-ch1-storm.jpg",
  },
  {
    id: "cast",
    label: "Pages 03–04 • Suspects & Cast",
    scene: "brief",
    leftBg: "/images/suspect-ashish.jpg",
    rightBg: "/images/plate-library.jpg",
  },
  {
    id: "diagrams",
    label: "Pages 05–06 • Case Board",
    scene: "brief",
    leftBg: "/images/plate-shaft.jpg",
    rightBg: "/images/plate-dock.jpg",
  },
  {
    id: "ch1-a",
    label: "Pages 07–08 • Ch.1 Watchmaker's Son",
    scene: "chapter-1",
    leftBg: "/images/comic-ch1-storm.jpg",
    rightBg: "/images/plate-vault.jpg",
  },
  {
    id: "ch1-b",
    label: "Pages 09–10 • Ch.1 Box 09 Clues",
    scene: "chapter-1",
    leftBg: "/images/comic-ch1-watch.jpg",
    rightBg: "/images/plate-evidence.jpg",
  },
  {
    id: "ch2-a",
    label: "Pages 11–12 • Ch.2 Ghosts of Mumbai",
    scene: "chapter-2",
    leftBg: "/images/comic-ch2-library.jpg",
    rightBg: "/images/plate-library.jpg",
  },
  {
    id: "ch2-b",
    label: "Pages 13–14 • Ch.2 Camera Four",
    scene: "chapter-2",
    leftBg: "/images/comic-ch2-dust.jpg",
    rightBg: "/images/comic-ch2-library.jpg",
  },
  {
    id: "ch3-a",
    label: "Pages 15–16 • Ch.3 45s Freeze",
    scene: "chapter-3",
    leftBg: "/images/comic-ch3-cryo.jpg",
    rightBg: "/images/plate-shaft.jpg",
  },
  {
    id: "ch3-b",
    label: "Pages 17–18 • Ch.3 Cipher Override",
    scene: "chapter-3",
    leftBg: "/images/comic-ch3-cipher.jpg",
    rightBg: "/images/comic-ch3-cryo.jpg",
  },
  {
    id: "ch4-a",
    label: "Pages 19–20 • Ch.4 Geneva Dock",
    scene: "chapter-4",
    leftBg: "/images/comic-ch4-dock.jpg",
    rightBg: "/images/plate-dock.jpg",
  },
  {
    id: "ch4-b",
    label: "Pages 21–22 • Ch.4 Red Drive",
    scene: "chapter-4",
    leftBg: "/images/comic-ch4-capsule.jpg",
    rightBg: "/images/comic-ch4-dock.jpg",
  },
  {
    id: "ch5-a",
    label: "Pages 23–24 • Ch.5 Midnight Confession",
    scene: "chapter-5",
    leftBg: "/images/comic-ch5-reveal.jpg",
    rightBg: "/images/plate-evidence.jpg",
  },
  {
    id: "ch5-b",
    label: "Pages 25–26 • Ch.5 One White Jasmine",
    scene: "chapter-5",
    leftBg: "/images/comic-ch5-jasmine.jpg",
    rightBg: "/images/comic-ch5-reveal.jpg",
  },
  {
    id: "solver",
    label: "Pages 27–28 • Cipher & Verdict",
    scene: "solver",
    leftBg: "/images/comic-ch3-cipher.jpg",
    rightBg: "/images/plate-evidence.jpg",
  },
  {
    id: "workbook",
    label: "Pages 29–30 • Craft & Penmanship",
    scene: "workbook",
    leftBg: "/images/plate-library.jpg",
    rightBg: "/images/comic-ch5-jasmine.jpg",
  },
  {
    id: "back-cover",
    label: "Closing Back Cover",
    scene: "backcover",
    leftBg: "/images/comic-ch5-jasmine.jpg",
    rightBg: "/images/comic-ch5-jasmine.jpg",
  },
];

const BACK_COVER_IDX = SPREAD_META.length - 1;

interface FlipState {
  dir: "next" | "prev";
  from: number;
  to: number;
  id: number;
}

function PageBackdrop({
  src,
  nightMode,
  cover = false,
}: {
  src: string;
  nightMode: boolean;
  cover?: boolean;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={`w-full h-full object-cover scale-105 ${
          cover
            ? "opacity-65 brightness-75 saturate-110"
            : nightMode
            ? "opacity-[0.22] saturate-90"
            : "opacity-[0.14] sepia-[25%]"
        }`}
      />
      <div
        className={`absolute inset-0 ${
          cover
            ? "bg-gradient-to-b from-[#090514]/65 via-[#0d081d]/75 to-[#06030d]/95"
            : nightMode
            ? "bg-gradient-to-br from-[#0e0a1a]/88 via-[#120b24]/82 to-[#090514]/92"
            : "bg-gradient-to-br from-[#f6f2fb]/90 via-[#efe7f8]/86 to-[#e6daf4]/92"
        }`}
      />
    </div>
  );
}

const isInteractiveTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return Boolean(
    el?.closest(
      "button, a, input, select, textarea, label, canvas, [data-no-flip='true']"
    )
  );
};

export default function StoryExperience({ data }: { data: StoryData }) {
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [nightMode, setNightMode] = useState(true);
  const [showSuspectClues, setShowSuspectClues] = useState(false);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [pageSfxOn, setPageSfxOn] = useState(true);
  const [activeScene, setActiveScene] = useState<StorySceneId>("cover");
  const [cipherShift, setCipherShift] = useState(0);

  // Small-device portrait rotation prompt state
  const [isSmallPortrait, setIsSmallPortrait] = useState(false);
  const [allowPortrait, setAllowPortrait] = useState(false);

  const flipTimerRef = useRef<number | null>(null);
  const flipCounterRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const userMutedRef = useRef(false);

  useEffect(() => {
    const checkOrientation = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsSmallPortrait(w < 768 && h > w);
    };
    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  useEffect(() => {
    const unsub = suspenseAudio.subscribeScene((scene) => {
      setActiveScene(scene);
    });
    return () => {
      unsub();
      suspenseAudio.stop();
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const toggleAmbience = () => {
    setAmbienceOn((prev) => {
      const next = !prev;
      if (next) {
        userMutedRef.current = false;
        suspenseAudio.start(SPREAD_META[visibleSpreadIdx].scene);
      } else {
        userMutedRef.current = true;
        suspenseAudio.stop();
      }
      return next;
    });
  };

  const playSceneAudio = (scene: StorySceneId) => {
    userMutedRef.current = false;
    setActiveScene(scene);
    if (!ambienceOn) {
      setAmbienceOn(true);
      suspenseAudio.start(scene);
    } else {
      suspenseAudio.setScene(scene);
    }
  };

  const goToSpread = useCallback(
    (targetIdx: number) => {
      const currentSpread = flip ? flip.to : spreadIdx;
      const clamped = Math.max(0, Math.min(BACK_COVER_IDX, targetIdx));
      if (clamped === currentSpread) return;

      const dir: "next" | "prev" = clamped > currentSpread ? "next" : "prev";
      const isCoverTransition =
        (currentSpread === 0 && clamped >= 1) ||
        (currentSpread >= 1 && clamped === 0) ||
        clamped === BACK_COVER_IDX ||
        currentSpread === BACK_COVER_IDX;

      if (pageSfxOn) {
        if (isCoverTransition) {
          const closing =
            clamped === 0 || clamped === BACK_COVER_IDX ? "close" : "open";
          suspenseAudio.playBookCoverFlip(closing);
        } else {
          suspenseAudio.playPageTurn(dir);
        }
      }

      const nextScene = SPREAD_META[clamped].scene;
      setActiveScene(nextScene);

      // Automatically fade in story ambience when opening the book unless muted
      if (clamped >= 1 && clamped < BACK_COVER_IDX && !userMutedRef.current) {
        if (!ambienceOn) {
          setAmbienceOn(true);
          suspenseAudio.start(nextScene);
        } else {
          suspenseAudio.setScene(nextScene);
        }
      } else if (clamped === BACK_COVER_IDX && ambienceOn) {
        suspenseAudio.setScene("backcover");
      } else if (ambienceOn) {
        suspenseAudio.setScene(nextScene);
      }

      if (flipTimerRef.current) {
        window.clearTimeout(flipTimerRef.current);
      }

      if (isSmallPortrait && allowPortrait) {
        setFlip(null);
        setSpreadIdx(clamped);
        return;
      }

      if (flip) {
        setSpreadIdx(flip.to);
      }

      const id = ++flipCounterRef.current;
      setFlip({ dir, from: currentSpread, to: clamped, id });

      flipTimerRef.current = window.setTimeout(() => {
        setSpreadIdx(clamped);
        setFlip((current) => (current?.id === id ? null : current));
      }, 760);
    },
    [allowPortrait, ambienceOn, flip, isSmallPortrait, pageSfxOn, spreadIdx]
  );

  const visibleSpreadIdx = flip ? flip.to : spreadIdx;
  const leftDisplayIdx = flip
    ? flip.dir === "next"
      ? flip.from
      : flip.to
    : spreadIdx;
  const rightDisplayIdx = flip
    ? flip.dir === "next"
      ? flip.to
      : flip.from
    : spreadIdx;

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSpread(visibleSpreadIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSpread(visibleSpreadIdx - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToSpread, visibleSpreadIdx]);

  // Touch swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest("[data-no-swipe='true']") ||
      target?.closest("canvas, select, input, textarea")
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        goToSpread(visibleSpreadIdx + 1);
      } else {
        goToSpread(visibleSpreadIdx - 1);
      }
    }
  };

  // Closed Hardcover FRONT COVER content (sits in RIGHT slot centered)
  const renderFrontCover = (): React.ReactNode => (
    <div className="relative h-full w-full flex flex-col justify-between p-5 sm:p-8 select-none">
      {/* Hardcover Left Hinge Spine Groove */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-4 sm:w-5 bg-gradient-to-r from-black/75 via-purple-950/60 to-transparent border-r border-purple-400/20" />

      <div className="relative z-10 pl-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-600/35 border border-purple-400/50 text-purple-100 text-[10px] sm:text-xs font-forensic-hud backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
          CASE FILE 007-M • EDITION II
        </span>
        <span className="px-2.5 py-0.5 rounded bg-purple-600/90 text-white font-comic-sfx text-xs sm:text-sm tracking-wider -rotate-2 shadow-lg">
          ISSUE #01
        </span>
      </div>

      <div className="relative z-10 pl-2 my-auto text-center sm:text-left">
        <p className="font-epigraph italic text-sm sm:text-lg text-fuchsia-300/95 mb-1">
          A Detective Mystery Featuring Ayush Kumar Patel
        </p>
        <h1 className="font-cover-title font-bold text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.04] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
          {data.meta.title}
        </h1>
        <p className="font-typewriter text-xs sm:text-sm tracking-widest uppercase text-purple-200 mt-2">
          {data.meta.subtitle}
        </p>
        <div className="mt-4 max-w-md mx-auto sm:mx-0 rounded-xl bg-[#0d0719]/80 backdrop-blur-md border border-purple-400/30 p-3 text-left">
          <p className="font-novel-prose text-[11px] sm:text-xs text-slate-200 leading-relaxed">
            Beneath stormy Lake Geneva, a 14-ton vault never opened—yet{" "}
            <strong className="text-white">$40M in diamonds</strong> and the
            Chimera Red Drive vanished at{" "}
            <strong className="text-fuchsia-300">11:42 PM</strong>.
          </p>
        </div>
      </div>

      <div className="relative z-10 pl-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-purple-400/25">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600/95 hover:bg-purple-500 text-white font-forensic-hud font-semibold text-xs sm:text-sm shadow-xl shadow-purple-950/70">
          <BookOpen className="w-4 h-4" />
          <span>Click Cover to Open Book →</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playSceneAudio("cover");
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#140d26]/90 hover:bg-[#1f1438] border border-fuchsia-400/45 text-fuchsia-200 text-xs font-forensic-hud transition cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 text-fuchsia-400" />
          Storm SFX
        </button>
      </div>
    </div>
  );

  // Closed Hardcover BACK COVER content (sits in LEFT slot centered)
  const renderBackCover = (): React.ReactNode => (
    <div className="relative h-full w-full flex flex-col justify-between p-5 sm:p-8 select-none">
      {/* Hardcover Right Hinge Spine Groove */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-5 bg-gradient-to-l from-black/75 via-purple-950/60 to-transparent border-l border-purple-400/20" />

      <div className="relative z-10 pr-2 flex items-center justify-between gap-2">
        <span className="font-mono-dossier text-[10px] sm:text-xs tracking-widest uppercase text-purple-300">
          Interpol Closed Dossier • Case 007-M
        </span>
        <span className="px-2.5 py-0.5 rounded bg-fuchsia-600/90 text-white font-comic-sfx text-xs sm:text-sm tracking-wider rotate-2 shadow-lg">
          TO BE CONTINUED
        </span>
      </div>

      <div className="relative z-10 pr-2 my-auto space-y-3">
        <h2 className="font-cover-title font-bold text-2xl sm:text-4xl text-white leading-tight drop-shadow-lg">
          Picture Abhi Baaki Hai...
        </h2>
        <p className="font-epigraph italic text-base sm:text-xl text-fuchsia-200">
          “Meet me in Mumbai, Ayush.” — Agent Rook
        </p>
        <div className="rounded-xl bg-[#0d0719]/82 backdrop-blur-md border border-purple-400/35 p-3.5 space-y-2">
          <p className="font-novel-prose text-[11px] sm:text-xs text-slate-200 leading-relaxed">
            In one storm-swept midnight beneath Lake Geneva,{" "}
            <strong>Ayush Kumar Patel</strong> honored watchmaker{" "}
            <strong>Ramesh Patel&apos;s</strong> craft, cleared{" "}
            <strong>Kabir Verma&apos;s</strong> name alongside{" "}
            <strong>Dr. Ankita Verma</strong>, and unmasked{" "}
            <strong>Ashish Patel&apos;s</strong> deception.
          </p>
          <div className="pt-2 border-t border-purple-500/25 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-dossier text-purple-200/85">
            <span>Cast: Ayush • Mahek • Mayank • Monica • Rohan • Meera</span>
            <span className="px-2 py-0.5 rounded border border-purple-400/40 bg-purple-950/60">
              ISBN 007-M-GENEVA
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 pr-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-purple-400/25">
        <div className="inline-flex items-center gap-1.5 text-xs font-forensic-hud text-purple-200">
          <ChevronLeft className="w-4 h-4" />
          <span>Click Back Cover to Reopen Last Page</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goToSpread(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-forensic-hud font-semibold text-xs transition cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Front Cover
          </button>
        </div>
      </div>
    </div>
  );

  // Render Left Half of Spread idx (0 -> invisible desk gap; 1..15 -> Left page; 16 -> Back Cover)
  const renderSpreadLeft = (idx: number): React.ReactNode => {
    if (idx === 0) return null;
    if (idx === BACK_COVER_IDX) return renderBackCover();

    if (idx === 1) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-80">
            <span>Prologue • The Setup</span>
            <span>Page 01</span>
          </div>

          <div>
            <h2 className="font-chapter-heading font-bold text-lg sm:text-2xl mb-2">
              Why Lake Geneva? Why Are We Here?
            </h2>
            <div className="space-y-2">
              {data.caseBrief.storySetup?.map((item, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-2.5 sm:p-3 ${
                    nightMode
                      ? "bg-[#150e28]/85 border-purple-700/50"
                      : "bg-white/80 border-purple-300"
                  }`}
                >
                  <div
                    className={`font-typewriter text-[10px] sm:text-[11px] uppercase mb-0.5 ${
                      nightMode ? "text-fuchsia-300" : "text-purple-800"
                    }`}
                  >
                    0{i + 1} • {item.question}
                  </div>
                  <p className="font-novel-prose text-[11px] sm:text-xs leading-snug sm:leading-relaxed opacity-95">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-forensic-hud opacity-70 pt-1 border-t border-current/15">
            <span>Protagonist: {data.meta.protagonist}</span>
            <span>← Click page to close cover</span>
          </div>
        </div>
      );
    }

    if (idx === 2) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div>
              <div className="text-[10px] font-typewriter uppercase tracking-wider opacity-75">
                Dossier • Page 03
              </div>
              <h2 className="font-typewriter text-lg sm:text-xl font-bold">
                Four Suspects in the Library
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowSuspectClues((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-forensic-hud border transition cursor-pointer ${
                nightMode
                  ? "bg-[#140e26] border-purple-500/45 text-purple-200 hover:border-fuchsia-400"
                  : "bg-white border-purple-300 text-purple-800 hover:border-purple-600"
              }`}
            >
              {showSuspectClues ? (
                <>
                  <EyeOff className="w-3 h-3" />
                  Hide Notes
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" />
                  Reveal Clues
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-h-0">
            {data.suspects.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl border p-2 sm:p-2.5 flex flex-col justify-between ${
                  nightMode
                    ? "bg-[#140e26]/85 border-purple-800/60"
                    : "bg-white/85 border-purple-200"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <SuspectAvatar id={s.id} name={s.name} />
                    <div className="min-w-0">
                      <div className="font-chapter-heading text-xs sm:text-sm font-bold leading-tight truncate">
                        {s.name}
                      </div>
                      <div
                        className={`font-forensic-hud text-[9px] font-semibold tracking-wider uppercase truncate ${
                          nightMode ? "text-purple-300" : "text-purple-700"
                        }`}
                      >
                        {s.role}
                      </div>
                    </div>
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] leading-snug opacity-90 line-clamp-3">
                    {s.alibi}
                  </p>
                </div>
                {showSuspectClues && (
                  <div
                    className={`mt-1.5 pt-1 border-t text-[10px] leading-snug ${
                      nightMode
                        ? "border-purple-900/60 text-fuchsia-200"
                        : "border-purple-200 text-purple-900"
                    }`}
                  >
                    <strong>Note:</strong> {s.clue}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (idx === 3) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Forensic Overview • Page 05</span>
            <span className="inline-flex items-center gap-1 text-fuchsia-300">
              <Compass className="w-3 h-3" />
              Meridian Fortress
            </span>
          </div>

          <div>
            <h2 className="font-cipher-tech font-bold text-2xl sm:text-3xl uppercase mb-2">
              How Can A Vault Be Robbed Without Opening?
            </h2>
            <p className="font-novel-prose text-xs sm:text-sm leading-relaxed opacity-90 mb-3">
              Beneath 120 meters of freezing Swiss lake water, solid granite stops
              all tunnels, and twenty sensors guard every beam of light. Study
              Ayush&apos;s reconstruction console on the opposite page before
              entering Chapter One.
            </p>
            <div
              className={`rounded-xl border p-3 space-y-2 text-xs ${
                nightMode
                  ? "bg-[#150e28]/85 border-purple-700/50"
                  : "bg-white/85 border-purple-300"
              }`}
            >
              <div className="font-typewriter text-[11px] text-fuchsia-300 uppercase">
                Key Investigation Tools Used Tonight
              </div>
              <p className="leading-relaxed opacity-90">
                • <strong>Precision Scale (1,600.0 g):</strong> Tracks swapped
                mass inside Safe Box 09 to a single tenth of a gram.
              </p>
              <p className="leading-relaxed opacity-90">
                • <strong>Steel Thermometer &amp; Watch Loupe:</strong> Proves exact
                timelines even when clocks and coffee cups lie.
              </p>
              <p className="leading-relaxed opacity-90">
                • <strong>Geneva Water Grid:</strong> Exposes looped camera video
                when no guard notices the silent courtyard fountain.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playSceneAudio("brief")}
            className={`self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-forensic-hud font-semibold transition cursor-pointer ${
              nightMode
                ? "bg-purple-600/30 border border-purple-400/50 text-purple-200 hover:bg-purple-600/50"
                : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Play Thunderstorm Briefing Audio
          </button>
        </div>
      );
    }

    // Chapters 1..5 split across pairs: (4,5), (6,7), (8,9), (10,11), (12,13)
    if (idx >= 4 && idx <= 13) {
      const chNum = Math.floor((idx - 4) / 2) + 1;
      const isPartA = (idx - 4) % 2 === 0;
      const ch = data.chapters[chNum - 1];
      const plate = CHAPTER_PLATES[chNum];
      const pageNumber = String((idx - 1) * 2 + 1).padStart(2, "0");

      if (isPartA) {
        return (
          <div className="relative z-10 h-full flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-80 mb-1">
                <span>Chapter 0{ch.number} • Scene I</span>
                <span>Page {pageNumber}</span>
              </div>
              <h2 className="font-chapter-heading font-bold text-xl sm:text-2xl leading-tight">
                {ch.title}
              </h2>
            </div>

            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080511] shrink-0">
              <img
                src={plate.comicSrc}
                alt={`Chapter ${ch.number} comic panel: ${ch.title}`}
                className="w-full h-[115px] sm:h-[155px] lg:h-[185px] object-cover"
              />
              <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
              <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-xs tracking-wider -rotate-2 shadow-lg">
                {plate.comicSfx}
              </div>
              <div className="bg-[#0d081a]/92 border-t border-purple-500/50 px-2.5 py-1 text-[10px] sm:text-[11px] font-forensic-hud text-purple-100 truncate">
                {plate.comicCaption}
              </div>
            </div>

            <div className="space-y-1.5 font-novel-prose text-[11px] sm:text-xs lg:text-[13px] leading-[1.45] sm:leading-[1.58] overflow-hidden">
              {ch.paragraphs.slice(0, 2).map((p, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? `border-l-3 ${
                          nightMode
                            ? "border-purple-500/75 bg-purple-950/25"
                            : "border-purple-600/75 bg-purple-50/70"
                        } pl-2.5 py-1 rounded-r-md first-letter:float-left first-letter:text-2xl sm:first-letter:text-3xl first-letter:font-bold ${
                          nightMode
                            ? "first-letter:text-purple-300"
                            : "first-letter:text-purple-700"
                        } first-letter:pr-1.5 first-letter:leading-[0.88]`
                      : ""
                  }
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        );
      } else {
        const midStart = chNum === 5 ? 5 : 4;
        const midEnd = chNum >= 4 ? chNum + 2 : 5;
        return (
          <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-forensic-hud uppercase tracking-wider opacity-80">
              <span className="text-fuchsia-400 font-bold">
                Chapter 0{ch.number} • Scene II
              </span>
              <span>Page {pageNumber}</span>
            </div>

            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080511] shrink-0">
              <img
                src={plate.midComicSrc}
                alt={`Chapter ${ch.number} climax panel: ${plate.midComicCaption}`}
                className="w-full h-[130px] sm:h-[180px] lg:h-[225px] object-cover"
              />
              <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
              <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded bg-fuchsia-600 text-white font-comic-sfx text-xs tracking-wider -rotate-2 shadow-lg">
                {plate.midComicSfx}
              </div>
              <div className="bg-[#0d081a]/92 border-t border-fuchsia-500/50 px-2.5 py-1.5 text-[10px] sm:text-[11px] font-forensic-hud text-purple-100">
                {plate.midComicCaption}
              </div>
            </div>

            <div className="space-y-2 font-novel-prose text-[11px] sm:text-xs lg:text-[13.5px] leading-[1.5] sm:leading-[1.65] overflow-hidden">
              {ch.paragraphs.slice(midStart, midEnd).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        );
      }
    }

    if (idx === 14) {
      return (
        <div className="relative z-10 h-full">
          <CaseSolverLab
            nightMode={nightMode}
            side="left"
            cipherShift={cipherShift}
            onCipherShiftChange={setCipherShift}
          />
        </div>
      );
    }

    return (
      <div className="relative z-10 h-full">
        <HandwritingPracticePad
          lessons={data.craftLessons}
          sheets={data.handwritingSheets}
          side="left"
        />
      </div>
    );
  };

  // Render Right Half of Spread idx (0 -> Front Cover; 1..15 -> Right page; 16 -> invisible desk gap)
  const renderSpreadRight = (idx: number): React.ReactNode => {
    if (idx === 0) return renderFrontCover();
    if (idx === BACK_COVER_IDX) return null;

    if (idx === 1) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider">
            <span className="opacity-75">Case Briefing • Page 02</span>
            <button
              type="button"
              onClick={() => playSceneAudio("brief")}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                nightMode
                  ? "bg-purple-600/30 border border-purple-400/45 text-purple-200 hover:bg-purple-600/50"
                  : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
              }`}
            >
              <Volume2 className="w-3 h-3" />
              Thunder &amp; Watch
            </button>
          </div>

          <div>
            <h3 className="font-typewriter text-lg sm:text-xl font-bold mb-2">
              Four Impossible Facts
            </h3>
            <ul className="space-y-1.5 text-[11px] sm:text-xs leading-snug sm:leading-relaxed">
              {data.caseBrief.impossibleFacts.map((fact, i) => (
                <li
                  key={i}
                  className={`flex items-start gap-2 p-2 sm:p-2.5 rounded-xl border ${
                    nightMode
                      ? "bg-[#140e26]/85 border-purple-800/60"
                      : "bg-white/85 border-purple-200"
                  }`}
                >
                  <span
                    className={`font-mono-dossier font-bold shrink-0 ${
                      nightMode ? "text-purple-300" : "text-purple-700"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`rounded-xl border p-2.5 sm:p-3 ${
              nightMode
                ? "bg-[#0c0718]/90 border-fuchsia-500/35"
                : "bg-purple-50/90 border-purple-300"
            }`}
          >
            <div className="font-mono-dossier text-[10px] uppercase tracking-wider text-fuchsia-400 mb-0.5">
              Etched Lead Cylinder Code • 1,600.0 g Scale
            </div>
            <div className="font-mono-dossier text-xs sm:text-sm font-bold tracking-[0.2em]">
              {data.caseBrief.cipherChallenge.etchedText}
            </div>
          </div>
        </div>
      );
    }

    if (idx === 2) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Backstory &amp; Allies</span>
            <span>Page 04</span>
          </div>

          <h2 className="font-chapter-heading font-bold text-lg sm:text-xl">
            Mentors, Partners &amp; Ghosts
          </h2>

          <div className="grid grid-cols-1 gap-1.5 flex-1 min-h-0">
            {data.supportingCast?.map((person) => (
              <div
                key={person.id}
                className={`rounded-xl border p-2 sm:p-2.5 flex items-center gap-2.5 ${
                  nightMode
                    ? "bg-[#140e26]/85 border-purple-800/60"
                    : "bg-white/85 border-purple-200"
                }`}
              >
                <SuspectAvatar id={person.id} name={person.name} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-chapter-heading text-xs sm:text-sm font-bold">
                      {person.name}
                    </span>
                    <span
                      className={`font-forensic-hud text-[9px] font-semibold uppercase tracking-wider ${
                        nightMode ? "text-fuchsia-300" : "text-purple-700"
                      }`}
                    >
                      {person.relation}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] leading-snug opacity-85 line-clamp-2">
                    {person.backstory}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (idx === 3) {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Case Architecture</span>
            <span>Page 06</span>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <CaseVisualizations nightMode={nightMode} embedded />
          </div>
        </div>
      );
    }

    // Chapters 1..5 split across pairs: (4,5), (6,7), (8,9), (10,11), (12,13)
    if (idx >= 4 && idx <= 13) {
      const chNum = Math.floor((idx - 4) / 2) + 1;
      const isPartA = (idx - 4) % 2 === 0;
      const ch = data.chapters[chNum - 1];
      const plate = CHAPTER_PLATES[chNum];
      const pageNumber = String((idx - 1) * 2 + 2).padStart(2, "0");

      if (isPartA) {
        const endSlice = chNum === 5 ? 5 : 4;
        return (
          <div className="relative z-10 h-full flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider">
              <button
                type="button"
                onClick={() => playSceneAudio(plate.sceneId)}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                  nightMode
                    ? "bg-purple-600/30 border border-purple-400/45 text-purple-200 hover:bg-purple-600/50"
                    : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
                }`}
              >
                <Volume2 className="w-3 h-3" />
                {SCENE_AUDIO_LABELS[plate.sceneId]}
              </button>
              <span className="opacity-75">Page {pageNumber}</span>
            </div>

            <InteractiveBookPlate
              imageSrc={plate.imageSrc}
              plateNumber={plate.plateTitle}
              caption={plate.caption}
              hotspots={plate.hotspots}
              nightMode={nightMode}
              compact
            />

            <div className="space-y-1.5 font-novel-prose text-[11px] sm:text-xs lg:text-[13px] leading-[1.45] sm:leading-[1.58] overflow-hidden">
              {ch.paragraphs.slice(2, endSlice).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        );
      } else {
        const tailStart = chNum === 5 ? 7 : chNum === 4 ? 6 : 5;
        return (
          <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
              <span>Chapter 0{ch.number} • Climax</span>
              <span>Page {pageNumber}</span>
            </div>

            <blockquote
              className={`font-epigraph italic text-sm sm:text-base lg:text-lg pb-2 border-b border-current/15 ${
                nightMode ? "text-purple-300" : "text-purple-800"
              }`}
            >
              “{ch.gapQuote}”
            </blockquote>

            <div className="space-y-2 font-novel-prose text-[11px] sm:text-xs lg:text-[13.5px] leading-[1.5] sm:leading-[1.64] overflow-hidden">
              {ch.paragraphs.slice(tailStart).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div
              className={`rounded-xl border p-2.5 sm:p-3 ${
                nightMode
                  ? "bg-[#150e28]/90 border-purple-500/30"
                  : "bg-purple-50/90 border-purple-200"
              }`}
            >
              <div
                className={`flex items-center gap-1.5 font-forensic-hud text-[10px] font-bold uppercase tracking-wider mb-1 ${
                  nightMode ? "text-purple-300" : "text-purple-800"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Easy English Vocabulary Helper
              </div>
              <ul className="space-y-0.5 text-[10.5px] sm:text-xs leading-snug">
                {ch.vocab.map((v, i) => (
                  <li key={i}>
                    <strong>{v.word}:</strong> {v.meaning}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      }
    }

    if (idx === 14) {
      return (
        <div className="relative z-10 h-full">
          <CaseSolverLab
            nightMode={nightMode}
            side="right"
            cipherShift={cipherShift}
            onCipherShiftChange={setCipherShift}
          />
        </div>
      );
    }

    return (
      <div className="relative z-10 h-full">
        <HandwritingPracticePad
          lessons={data.craftLessons}
          sheets={data.handwritingSheets}
          side="right"
        />
      </div>
    );
  };

  const currentMeta = SPREAD_META[visibleSpreadIdx];
  const progressPct = Math.round((visibleSpreadIdx / BACK_COVER_IDX) * 100);

  // Center closed cover or closed back cover seamlessly on the desk
  const shellOffsetClass =
    allowPortrait && isSmallPortrait
      ? "translate-x-0"
      : visibleSpreadIdx === 0
      ? "-translate-x-1/4"
      : visibleSpreadIdx === BACK_COVER_IDX
      ? "translate-x-1/4"
      : "translate-x-0";

  const showLeftSlot = leftDisplayIdx !== 0;
  const showRightSlot = rightDisplayIdx !== BACK_COVER_IDX;

  return (
    <div className="h-[100dvh] w-full flex flex-col desk-cloth-bg text-slate-100 overflow-hidden">
      {/* SMALL-DEVICE PORTRAIT ROTATE GATE */}
      {isSmallPortrait && !allowPortrait && (
        <div className="fixed inset-0 z-[100] bg-[#080511]/97 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xs w-full rounded-2xl border border-purple-500/45 bg-[#120b24] p-7 shadow-2xl">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-purple-600/25 border border-purple-400/50 flex items-center justify-center mb-5">
              <Smartphone className="w-8 h-8 text-purple-300 animate-pulse -rotate-90" />
            </div>
            <div className="inline-flex items-center gap-1.5 font-typewriter text-xs text-fuchsia-300 uppercase tracking-wider mb-2">
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
              Rotate Device First
            </div>
            <h2 className="font-cover-title font-bold text-xl text-white mb-2">
              Turn Your Phone Sideways
            </h2>
            <p className="font-novel-prose text-xs text-slate-300 leading-relaxed mb-5">
              <strong>Midnight at Meridian</strong> opens as a real hardcover 3D
              book. Rotate your device to landscape mode, then swipe, tap a page,
              or use the arrows to flip!
            </p>
            <button
              type="button"
              onClick={() => setAllowPortrait(true)}
              className="w-full py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/40 text-purple-200 text-xs font-forensic-hud font-semibold transition cursor-pointer"
            >
              Continue in Portrait Anyway
            </button>
          </div>
        </div>
      )}

      {/* SLIM FLOATING UTILITY HEADER (NO BUTTON NAVBAR) */}
      <header className="shrink-0 z-40 px-3 sm:px-6 py-1.5 bg-[#090613]/85 backdrop-blur-lg border-b border-purple-500/25 relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="font-cover-title font-bold text-xs sm:text-sm tracking-wider text-purple-50 truncate">
              Midnight at Meridian
            </span>
            <span className="hidden sm:inline-block font-forensic-hud text-[11px] text-fuchsia-300/85 border-l border-purple-900/60 pl-2.5 truncate">
              {currentMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPageSfxOn((s) => !s)}
              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-forensic-hud border transition cursor-pointer ${
                pageSfxOn
                  ? "bg-[#150f29] border-purple-500/40 text-purple-200"
                  : "bg-[#120d22] border-purple-900/50 text-slate-400"
              }`}
            >
              SFX {pageSfxOn ? "On" : "Off"}
            </button>

            <button
              type="button"
              onClick={toggleAmbience}
              aria-pressed={ambienceOn}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-forensic-hud border transition cursor-pointer ${
                ambienceOn
                  ? "bg-purple-950/90 border-fuchsia-500/55 text-fuchsia-200"
                  : "bg-[#120d22] border-purple-900/60 text-slate-300 hover:border-purple-400/60"
              }`}
            >
              {ambienceOn ? (
                <>
                  <Volume2 className="w-3 h-3 text-fuchsia-400" />
                  <span className="hidden sm:inline">
                    {SCENE_AUDIO_LABELS[activeScene]}
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3 h-3 text-slate-400" />
                  <span className="hidden sm:inline">Audio Off</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNightMode((n) => !n)}
              aria-label={
                nightMode ? "Switch to Dossier Paper" : "Switch to Noir Pages"
              }
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-forensic-hud bg-[#120d22] border border-purple-900/60 text-purple-100 hover:border-purple-400/60 transition cursor-pointer"
            >
              {nightMode ? (
                <>
                  <Sun className="w-3 h-3 text-fuchsia-300" />
                  <span className="hidden md:inline">Dossier</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-purple-400" />
                  <span className="hidden md:inline">Noir</span>
                </>
              )}
            </button>

            <a
              href="/Midnight_at_Meridian_Story_and_Workbook.pdf"
              download
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold bg-purple-600 hover:bg-purple-500 text-white transition"
            >
              <Download className="w-3 h-3" />
              <span>PDF</span>
            </a>
          </div>
        </div>

        {/* Hairline Progress */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#150f28]">
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-400 to-violet-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* REAL 3D HARDCOVER BOOK DESK STAGE (ZERO SCROLLING PAGES) */}
      <main
        className="flex-1 min-h-0 flex flex-col justify-center px-2 sm:px-5 py-2 sm:py-3"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full max-w-6xl mx-auto flex-1 min-h-0 flex items-center gap-1.5 sm:gap-3">
          {/* Left Page-Turn Arrow Button */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx - 1)}
            disabled={visibleSpreadIdx === 0}
            aria-label="Previous page"
            className="flex shrink-0 w-8 h-12 sm:w-10 sm:h-14 items-center justify-center rounded-xl bg-[#130c24]/90 border border-purple-500/40 text-purple-200 hover:bg-purple-600 hover:text-white disabled:opacity-20 disabled:pointer-events-none transition shadow-xl cursor-pointer z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 3D Perspective Book Container */}
          <div className="book-stage relative flex-1 h-full min-h-0">
            <div
              className={`book-3d-shell relative w-full h-full transition-transform duration-[760ms] ease-[cubic-bezier(0.645,0.045,0.355,1)] ${shellOffsetClass}`}
            >
              {/* Static Base Grid (each half has its own card border/shadow so closed cover shows strictly ONE panel!) */}
              <div
                className={`relative w-full h-full grid ${
                  allowPortrait && isSmallPortrait
                    ? "grid-cols-1 grid-rows-2"
                    : "grid-cols-2"
                }`}
              >
                {/* LEFT HALF / CLOSED BACK COVER */}
                <div
                  onClick={(e) => {
                    if (!showLeftSlot || isInteractiveTarget(e.target)) return;
                    goToSpread(visibleSpreadIdx - 1);
                  }}
                  title={
                    showLeftSlot ? "Click page to turn back" : undefined
                  }
                  className={`relative h-full overflow-hidden transition-opacity duration-300 ${
                    !showLeftSlot
                      ? "opacity-0 pointer-events-none"
                      : allowPortrait && isSmallPortrait
                      ? "rounded-t-2xl border-2 border-b"
                      : leftDisplayIdx === BACK_COVER_IDX
                      ? "rounded-2xl border-2 border-purple-400/50 shadow-[0_24px_75px_rgba(0,0,0,0.92)] cursor-pointer"
                      : "rounded-l-2xl border-2 border-r cursor-pointer shadow-[-14px_20px_50px_rgba(0,0,0,0.85)]"
                  } p-3.5 sm:p-5 lg:p-6 ${
                    leftDisplayIdx === BACK_COVER_IDX
                      ? "bg-[#0d0719] text-slate-100"
                      : nightMode
                      ? "border-purple-500/35 border-r-purple-900/70 book-spine-left-dark text-slate-100"
                      : "border-purple-900/25 border-r-purple-200 book-spine-left text-slate-900"
                  }`}
                >
                  {showLeftSlot && (
                    <>
                      <PageBackdrop
                        src={SPREAD_META[leftDisplayIdx].leftBg}
                        nightMode={nightMode}
                        cover={leftDisplayIdx === BACK_COVER_IDX}
                      />
                      {renderSpreadLeft(leftDisplayIdx)}
                    </>
                  )}
                </div>

                {/* RIGHT HALF / CLOSED FRONT COVER */}
                <div
                  onClick={(e) => {
                    if (!showRightSlot || isInteractiveTarget(e.target)) return;
                    goToSpread(visibleSpreadIdx + 1);
                  }}
                  title={
                    showRightSlot
                      ? rightDisplayIdx === 0
                        ? "Click cover to open book"
                        : "Click page to turn forward"
                      : undefined
                  }
                  className={`relative h-full overflow-hidden transition-opacity duration-300 ${
                    !showRightSlot
                      ? "opacity-0 pointer-events-none"
                      : allowPortrait && isSmallPortrait
                      ? "rounded-b-2xl border-2 border-t-0"
                      : rightDisplayIdx === 0
                      ? "rounded-2xl border-2 border-purple-400/55 shadow-[0_24px_75px_rgba(0,0,0,0.92)] cursor-pointer"
                      : "rounded-r-2xl border-2 border-l-0 cursor-pointer shadow-[14px_20px_50px_rgba(0,0,0,0.85)]"
                  } p-3.5 sm:p-5 lg:p-6 ${
                    rightDisplayIdx === 0
                      ? "bg-[#0d0719] text-slate-100"
                      : nightMode
                      ? "border-purple-500/35 book-spine-right-dark text-slate-100"
                      : "border-purple-900/25 book-spine-right text-slate-900"
                  }`}
                >
                  {showRightSlot && (
                    <>
                      <PageBackdrop
                        src={SPREAD_META[rightDisplayIdx].rightBg}
                        nightMode={nightMode}
                        cover={rightDisplayIdx === 0}
                      />
                      {renderSpreadRight(rightDisplayIdx)}
                    </>
                  )}
                </div>

                {/* Center Spine Shadow (only when open!) */}
                {!(allowPortrait && isSmallPortrait) &&
                  showLeftSlot &&
                  showRightSlot && (
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-7 bg-gradient-to-r from-black/40 via-black/75 to-black/40 opacity-65 z-10" />
                  )}
              </div>

              {/* 3D ANIMATED TURNING PAGE LEAF (lifted in preserve-3d Z space above spread) */}
              {flip && !(allowPortrait && isSmallPortrait) && (
                <div
                  className="pointer-events-none absolute inset-0 z-30"
                  style={{
                    transform: "translateZ(6px)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <div
                    key={flip.id}
                    className={`pointer-events-none absolute top-0 bottom-0 w-1/2 ${
                      flip.dir === "next"
                        ? "left-1/2 flip-leaf-next"
                        : "left-0 flip-leaf-prev"
                    }`}
                  >
                    {/* Front face of the turning leaf (outgoing page) */}
                    <div
                      className={`flip-face-front absolute inset-0 overflow-hidden p-3.5 sm:p-5 lg:p-6 border-2 ${
                        flip.dir === "next"
                          ? flip.from === 0
                            ? "rounded-2xl"
                            : "rounded-r-2xl"
                          : flip.from === BACK_COVER_IDX
                          ? "rounded-2xl"
                          : "rounded-l-2xl"
                      } ${
                        flip.from === 0 || flip.from === BACK_COVER_IDX
                          ? "border-purple-400/50 bg-[#0d0719] text-slate-100"
                          : nightMode
                          ? "border-purple-500/35 bg-[#0e0a1a] text-slate-100"
                          : "border-purple-300 bg-[#f6f2fb] text-slate-900"
                      }`}
                    >
                      <PageBackdrop
                        src={
                          flip.dir === "next"
                            ? SPREAD_META[flip.from].rightBg
                            : SPREAD_META[flip.from].leftBg
                        }
                        nightMode={nightMode}
                        cover={flip.from === 0 || flip.from === BACK_COVER_IDX}
                      />
                      {flip.dir === "next"
                        ? renderSpreadRight(flip.from)
                        : renderSpreadLeft(flip.from)}
                      <div className="absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-black/35 pointer-events-none z-20" />
                    </div>

                    {/* Back face of the turning leaf (incoming opposite page) */}
                    <div
                      className={`flip-face-back absolute inset-0 overflow-hidden p-3.5 sm:p-5 lg:p-6 border-2 ${
                        flip.dir === "next"
                          ? flip.to === BACK_COVER_IDX
                            ? "rounded-2xl"
                            : "rounded-l-2xl"
                          : flip.to === 0
                          ? "rounded-2xl"
                          : "rounded-r-2xl"
                      } ${
                        flip.to === 0 || flip.to === BACK_COVER_IDX
                          ? "border-purple-400/50 bg-[#0d0719] text-slate-100"
                          : nightMode
                          ? "border-purple-500/35 bg-[#0e0a1a] text-slate-100"
                          : "border-purple-300 bg-[#f6f2fb] text-slate-900"
                      }`}
                    >
                      <PageBackdrop
                        src={
                          flip.dir === "next"
                            ? SPREAD_META[flip.to].leftBg
                            : SPREAD_META[flip.to].rightBg
                        }
                        nightMode={nightMode}
                        cover={flip.to === 0 || flip.to === BACK_COVER_IDX}
                      />
                      {flip.dir === "next"
                        ? renderSpreadLeft(flip.to)
                        : renderSpreadRight(flip.to)}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/35 pointer-events-none z-20" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Page-Turn Arrow Button */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx + 1)}
            disabled={visibleSpreadIdx === BACK_COVER_IDX}
            aria-label="Next page"
            className="flex shrink-0 w-8 h-12 sm:w-10 sm:h-14 items-center justify-center rounded-xl bg-[#130c24]/90 border border-purple-500/40 text-purple-200 hover:bg-purple-600 hover:text-white disabled:opacity-20 disabled:pointer-events-none transition shadow-xl cursor-pointer z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Subtle Non-Navbar Interaction Hint */}
        <div className="shrink-0 text-center pt-1.5 text-[10px] sm:text-[11px] font-forensic-hud text-purple-300/75">
          {visibleSpreadIdx === 0
            ? "Click cover, swipe, or press Next to open book"
            : visibleSpreadIdx === BACK_COVER_IDX
            ? "Closed Back Cover • Click cover or Prev to reopen"
            : `${currentMeta.label} • Click any page, swipe, or use arrows to turn`}
        </div>
      </main>
    </div>
  );
}
