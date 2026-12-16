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
  shortLabel: string;
  fullLabel: string;
  scene: StorySceneId;
}[] = [
  { id: "cover", shortLabel: "Cover", fullLabel: "Hardcover Cover", scene: "cover" },
  { id: "brief", shortLabel: "Brief", fullLabel: "Prologue • Crime Brief", scene: "brief" },
  { id: "cast", shortLabel: "Cast", fullLabel: "Characters & Cutaway", scene: "brief" },
  { id: "ch1", shortLabel: "Ch.1", fullLabel: "Chapter 01 • The Watchmaker's Son", scene: "chapter-1" },
  { id: "ch2", shortLabel: "Ch.2", fullLabel: "Chapter 02 • Ghosts of Mumbai", scene: "chapter-2" },
  { id: "ch3", shortLabel: "Ch.3", fullLabel: "Chapter 03 • 45 Seconds to Freeze", scene: "chapter-3" },
  { id: "ch4", shortLabel: "Ch.4", fullLabel: "Chapter 04 • Rain Over Old Wounds", scene: "chapter-4" },
  { id: "ch5", shortLabel: "Ch.5", fullLabel: "Chapter 05 • Midnight's Confession", scene: "chapter-5" },
  { id: "solver", shortLabel: "Cipher", fullLabel: "Appendix A • Cipher & Deduction", scene: "solver" },
  { id: "workbook", shortLabel: "Workbook", fullLabel: "Part II • Craft & Penmanship", scene: "workbook" },
];

interface FlipState {
  dir: "next" | "prev";
  from: number;
  to: number;
  id: number;
}

export default function StoryExperience({ data }: { data: StoryData }) {
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [nightMode, setNightMode] = useState(true);
  const [showSuspectClues, setShowSuspectClues] = useState(false);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [pageSfxOn, setPageSfxOn] = useState(true);
  const [activeScene, setActiveScene] = useState<StorySceneId>("cover");
  const [cipherShift, setCipherShift] = useState(0);

  // Small-device rotation prompt state
  const [isSmallPortrait, setIsSmallPortrait] = useState(false);
  const [allowPortrait, setAllowPortrait] = useState(false);

  const flipTimerRef = useRef<number | null>(null);
  const flipCounterRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const leftPageRef = useRef<HTMLDivElement>(null);
  const rightPageRef = useRef<HTMLDivElement>(null);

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
        suspenseAudio.start(SPREAD_META[spreadIdx].scene);
      } else {
        suspenseAudio.stop();
      }
      return next;
    });
  };

  const playSceneAudio = (scene: StorySceneId) => {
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
      const clamped = Math.max(0, Math.min(SPREAD_META.length - 1, targetIdx));
      if (clamped === currentSpread) return;

      const dir: "next" | "prev" = clamped > currentSpread ? "next" : "prev";
      if (pageSfxOn) {
        suspenseAudio.playPageTurn(dir);
      }

      const nextScene = SPREAD_META[clamped].scene;
      setActiveScene(nextScene);
      suspenseAudio.setScene(nextScene);

      if (flipTimerRef.current) {
        window.clearTimeout(flipTimerRef.current);
      }

      if (isSmallPortrait && allowPortrait) {
        setFlip(null);
        setSpreadIdx(clamped);
        return;
      }

      // If another flip was mid-flight, snap base to its finished page before starting the next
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
    [allowPortrait, flip, isSmallPortrait, pageSfxOn, spreadIdx]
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

  useEffect(() => {
    leftPageRef.current?.scrollTo({ top: 0 });
  }, [leftDisplayIdx]);

  useEffect(() => {
    rightPageRef.current?.scrollTo({ top: 0 });
  }, [rightDisplayIdx]);

  // Keyboard arrow navigation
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

  // Touch swipe page-turn handlers (ignoring interactive canvas/inputs)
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
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) {
        goToSpread(visibleSpreadIdx + 1);
      } else {
        goToSpread(visibleSpreadIdx - 1);
      }
    }
  };

  // Render Left Half of Spread idx (idx >= 1)
  const renderSpreadLeft = (idx: number): React.ReactNode => {
    if (idx === 0) {
      return (
        <div className="p-5 sm:p-8 flex flex-col justify-between h-full">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-600/25 border border-purple-400/45 text-purple-200 text-xs font-forensic-hud mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
              CRIME &amp; MYSTERY NOVEL • CASE FILE 007-M
            </div>
            <h1 className="font-cover-title font-bold text-3xl sm:text-4xl lg:text-5xl text-purple-50 leading-[1.08]">
              {data.meta.title}
            </h1>
            <p className="font-epigraph italic text-xl sm:text-2xl text-purple-300 mt-2">
              {data.meta.subtitle}
            </p>
            <p className="font-novel-prose text-sm text-slate-300 leading-relaxed mt-4">
              Beneath stormy Lake Geneva, a 14-ton titanium vault never opened
              and its crimson laser grid never broke—yet{" "}
              <strong className="text-white">$40 million in diamonds</strong>{" "}
              and a classified Red Drive vanished at{" "}
              <strong className="text-fuchsia-300">11:42 PM</strong>.
            </p>
            <p className="font-novel-prose text-sm text-slate-300 leading-relaxed mt-3">
              Summoned into the blackout is{" "}
              <strong className="text-white">Ayush Kumar Patel</strong>, son of
              late Ahmedabad watchmaker Ramesh Patel—backed by Rohan Deshmukh,
              Meera Iyer, and Inspector Monica Rao.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-4 border-t border-purple-500/25 mt-4">
            <button
              type="button"
              onClick={() => goToSpread(1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition shadow-lg shadow-purple-950/60 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Open Book →
            </button>
            <button
              type="button"
              onClick={() => playSceneAudio("cover")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#140e26] hover:bg-[#1d1436] border border-fuchsia-500/40 text-fuchsia-200 text-sm transition cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-fuchsia-400" />
              Storm Audio
            </button>
          </div>
        </div>
      );
    }

    if (idx === 1) {
      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-typewriter uppercase tracking-wider">
            <span className="opacity-70">Prologue • Why &amp; Facts</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playSceneAudio("brief")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                  nightMode
                    ? "bg-purple-600/25 border border-purple-400/45 text-purple-200 hover:bg-purple-600/40"
                    : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
                }`}
              >
                <Volume2 className="w-3 h-3" />
                Thunder &amp; Watch SFX
              </button>
              <span className="opacity-65">Page 01</span>
            </div>
          </div>

          {data.caseBrief.storySetup && (
            <div className="space-y-2.5">
              <h2 className="font-chapter-heading font-bold text-xl sm:text-2xl">
                Why Lake Geneva? Why Are We Here?
              </h2>
              {data.caseBrief.storySetup.map((item, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-3 ${
                    nightMode
                      ? "bg-[#150e28] border-purple-800/60"
                      : "bg-purple-50/80 border-purple-200"
                  }`}
                >
                  <div
                    className={`font-typewriter text-[11px] uppercase mb-1 ${
                      nightMode ? "text-fuchsia-300" : "text-purple-800"
                    }`}
                  >
                    0{i + 1} • {item.question}
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div>
            <h3 className="font-typewriter text-lg sm:text-xl mb-2.5">
              Four Impossible Facts
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed">
              {data.caseBrief.impossibleFacts.map((fact, i) => (
                <li
                  key={i}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${
                    nightMode
                      ? "bg-[#140e26] border-purple-900/50"
                      : "bg-white/85 border-purple-200"
                  }`}
                >
                  <span
                    className={`font-mono-dossier font-bold ${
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
        </div>
      );
    }

    if (idx === 2) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Cast &amp; Backstory</span>
            <span>Page 03</span>
          </div>
          <h2 className="font-chapter-heading font-bold text-2xl sm:text-3xl">
            Allies, Mentors &amp; Ghosts of Mumbai
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {data.supportingCast?.map((person) => (
              <div
                key={person.id}
                className={`rounded-xl border p-3.5 ${
                  nightMode
                    ? "bg-[#140e26] border-purple-900/50"
                    : "bg-white/85 border-purple-200"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <SuspectAvatar id={person.id} name={person.name} />
                  <div className="min-w-0">
                    <div className="font-chapter-heading text-base sm:text-lg font-bold leading-tight">
                      {person.name}
                    </div>
                    <div
                      className={`font-forensic-hud text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
                        nightMode ? "text-fuchsia-300" : "text-purple-700"
                      }`}
                    >
                      {person.relation}
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-85">
                  {person.backstory}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (idx >= 3 && idx <= 7) {
      const chNum = idx - 2;
      const ch = data.chapters[chNum - 1];
      const plate = CHAPTER_PLATES[chNum];
      const leftPageNum = chNum * 2 + 2;
      return (
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-forensic-hud uppercase tracking-wider opacity-80">
              <span className="text-fuchsia-400 font-bold">
                Comic Panel 0{ch.number}
              </span>
              <span>Graphic Novel Scene</span>
            </div>
            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080511]">
              <img
                src={plate.comicSrc}
                alt={`Chapter ${ch.number} comic panel: ${ch.title}`}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute inset-0 comic-halftone pointer-events-none opacity-55" />
              <div className="absolute top-2.5 left-2.5 px-3 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-sm tracking-wider -rotate-2 shadow-lg">
                {plate.comicSfx}
              </div>
              <div className="bg-[#0d081a]/95 border-t-2 border-purple-500/60 px-3 py-2 text-xs font-forensic-hud text-purple-100">
                {plate.comicCaption}
              </div>
            </div>
          </div>

          <InteractiveBookPlate
            imageSrc={plate.imageSrc}
            plateNumber={`${plate.plateTitle} • Page ${String(leftPageNum).padStart(2, "0")}`}
            caption={plate.caption}
            hotspots={plate.hotspots}
            nightMode={nightMode}
          />
        </div>
      );
    }

    if (idx === 8) {
      return (
        <CaseSolverLab
          nightMode={nightMode}
          side="left"
          cipherShift={cipherShift}
          onCipherShiftChange={setCipherShift}
        />
      );
    }

    return (
      <HandwritingPracticePad
        lessons={data.craftLessons}
        sheets={data.handwritingSheets}
        side="left"
      />
    );
  };

  // Render Right Half of Spread idx
  const renderSpreadRight = (idx: number): React.ReactNode => {
    if (idx === 0) {
      return (
        <div className="p-5 sm:p-8 flex items-center justify-center h-full bg-[#080511]/80">
          <div className="relative rounded-xl overflow-hidden comic-panel-frame max-w-xs w-full">
            <img
              src="/images/comic-cover.jpg"
              alt="Comic book cover: Ayush Kumar Patel before the Meridian Vault"
              className="w-full aspect-[3/4] object-cover"
            />
            <div className="absolute inset-0 comic-halftone pointer-events-none opacity-60" />
            <div className="absolute top-2.5 left-2.5 px-3 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-sm tracking-wider -rotate-2 shadow-lg">
              ISSUE #01 • GENEVA STORM
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 to-transparent text-center">
              <span className="font-mono-dossier text-[10px] tracking-widest text-purple-200 uppercase">
                Protagonist: Ayush Kumar Patel
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (idx === 1) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] font-typewriter uppercase tracking-wider opacity-65">
            <span>Dossier • Suspect Alibis</span>
            <span>Page 02</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-typewriter text-xl sm:text-2xl">
              Four Suspects in the Library
            </h2>
            <button
              type="button"
              onClick={() => setShowSuspectClues((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-forensic-hud border transition cursor-pointer ${
                nightMode
                  ? "bg-[#140e26] border-purple-500/40 text-purple-200 hover:border-fuchsia-400"
                  : "bg-white border-purple-300 text-purple-800 hover:border-purple-600"
              }`}
            >
              {showSuspectClues ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Hide Clues
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Forensic Clues
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.suspects.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl border p-3.5 ${
                  nightMode
                    ? "bg-[#140e26] border-purple-900/50"
                    : "bg-white/85 border-purple-200"
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <SuspectAvatar id={s.id} name={s.name} />
                  <div className="min-w-0">
                    <div className="font-chapter-heading text-lg font-bold leading-tight">
                      {s.name}
                    </div>
                    <div
                      className={`font-forensic-hud text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
                        nightMode ? "text-purple-300" : "text-purple-700"
                      }`}
                    >
                      {s.role}
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-85">{s.alibi}</p>
                {showSuspectClues && (
                  <div
                    className={`mt-2.5 pt-2 border-t text-[11px] leading-relaxed ${
                      nightMode
                        ? "border-purple-900/60 text-fuchsia-200/90"
                        : "border-purple-200 text-purple-900"
                    }`}
                  >
                    <strong className="font-typewriter uppercase text-[10px]">
                      Ayush&apos;s Note:
                    </strong>{" "}
                    {s.clue}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (idx === 2) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] font-typewriter uppercase tracking-wider opacity-65">
            <span>Crime Scene Diagrams</span>
            <span>Page 04</span>
          </div>
          <CaseVisualizations nightMode={nightMode} embedded />
        </div>
      );
    }

    if (idx >= 3 && idx <= 7) {
      const chNum = idx - 2;
      const ch = data.chapters[chNum - 1];
      const plate = CHAPTER_PLATES[chNum];
      const rightPageNum = chNum * 2 + 3;
      return (
        <article className="flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-typewriter uppercase tracking-wider mb-3">
              <span className="opacity-65">Chapter 0{ch.number}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playSceneAudio(plate.sceneId)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                    nightMode
                      ? "bg-purple-600/25 border border-purple-400/45 text-purple-200 hover:bg-purple-600/40"
                      : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
                  }`}
                >
                  <Volume2 className="w-3 h-3" />
                  {SCENE_AUDIO_LABELS[plate.sceneId]}
                </button>
                <span className="opacity-65">
                  Page {String(rightPageNum).padStart(2, "0")}
                </span>
              </div>
            </div>

            <h2 className="font-chapter-heading font-bold text-2xl sm:text-3xl mb-2">
              {ch.title}
            </h2>
            <blockquote
              className={`font-epigraph italic text-base sm:text-lg mb-4 pb-3 border-b border-current/15 ${
                nightMode ? "text-purple-300" : "text-purple-800"
              }`}
            >
              “{ch.gapQuote}”
            </blockquote>

            <div className="space-y-3.5 font-novel-prose text-[14.5px] sm:text-[16px] leading-[1.72]">
              {ch.paragraphs.map((p, i) => (
                <React.Fragment key={i}>
                  <p
                    className={
                      i === 0
                        ? `border-l-4 ${
                            nightMode
                              ? "border-purple-500/70 bg-purple-950/20"
                              : "border-purple-600/70 bg-purple-50/70"
                          } pl-3 py-1.5 rounded-r-lg first-letter:float-left first-letter:text-4xl first-letter:font-bold ${
                            nightMode
                              ? "first-letter:text-purple-400"
                              : "first-letter:text-purple-700"
                          } first-letter:pr-2.5 first-letter:leading-[0.86]`
                        : ""
                    }
                  >
                    {p}
                  </p>
                  {i === 3 && (
                    <div className="my-4 relative rounded-xl overflow-hidden comic-panel-frame bg-[#080511] not-italic">
                      <img
                        src={plate.midComicSrc}
                        alt={`Chapter ${ch.number} climax panel: ${plate.midComicCaption}`}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
                      <div className="absolute top-2 right-2 px-2.5 py-0.5 rounded bg-fuchsia-600 text-white font-comic-sfx text-xs sm:text-sm tracking-wider rotate-1 shadow-lg">
                        {plate.midComicSfx}
                      </div>
                      <div className="bg-[#0d081a]/95 border-t-2 border-purple-500/60 px-3 py-1.5 text-[11px] font-forensic-hud text-purple-100">
                        {plate.midComicCaption}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div
            className={`rounded-xl border p-3.5 ${
              nightMode
                ? "bg-purple-950/35 border-purple-500/30"
                : "bg-purple-900/[0.05] border-purple-900/20"
            }`}
          >
            <div
              className={`flex items-center gap-1.5 font-typewriter text-xs tracking-wider uppercase mb-1.5 ${
                nightMode ? "text-purple-300" : "text-purple-800"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Easy English Vocabulary Helper
            </div>
            <ul className="space-y-1 text-xs leading-relaxed">
              {ch.vocab.map((v, i) => (
                <li key={i}>
                  <strong>{v.word}:</strong> {v.meaning}
                </li>
              ))}
            </ul>
          </div>
        </article>
      );
    }

    if (idx === 8) {
      return (
        <CaseSolverLab
          nightMode={nightMode}
          side="right"
          cipherShift={cipherShift}
          onCipherShiftChange={setCipherShift}
        />
      );
    }

    return (
      <HandwritingPracticePad
        lessons={data.craftLessons}
        sheets={data.handwritingSheets}
        side="right"
      />
    );
  };

  const currentMeta = SPREAD_META[visibleSpreadIdx];
  const progressPct = Math.round(
    (visibleSpreadIdx / (SPREAD_META.length - 1)) * 100
  );

  return (
    <div className="min-h-screen h-[100dvh] flex flex-col desk-cloth-bg text-slate-100 overflow-hidden">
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
              <strong>Midnight at Meridian</strong> opens as a real 2-page 3D
              book spread. Rotate your device to landscape mode, then swipe or
              tap the page buttons to flip pages!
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

      {/* TOP BOOK RIBBON HEADER */}
      <header className="shrink-0 z-40 px-3 sm:px-6 py-2 bg-[#090613]/95 backdrop-blur-xl border-b border-purple-500/35 relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
            <button
              type="button"
              onClick={() => goToSpread(0)}
              className="font-cover-title font-bold text-xs sm:text-base tracking-wider text-purple-50 truncate cursor-pointer hover:text-purple-300 transition"
            >
              Midnight at Meridian
            </button>
            <span className="hidden md:inline-block font-forensic-hud text-[11px] text-fuchsia-300/85 border-l border-purple-900/60 pl-3 truncate">
              {currentMeta.fullLabel}
            </span>
          </div>

          {/* Quick Jump Bookmarks */}
          <nav className="hidden xl:flex items-center gap-0.5 text-[11px] font-forensic-hud font-medium">
            {SPREAD_META.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSpread(i)}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  visibleSpreadIdx === i
                    ? "bg-purple-600 text-white font-semibold"
                    : "text-slate-300 hover:text-purple-300 hover:bg-purple-950/60"
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </nav>

          {/* Audio, Page SFX, Theme & PDF Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPageSfxOn((s) => !s)}
              title={pageSfxOn ? "Mute page-flip sound" : "Enable page-flip sound"}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-forensic-hud border transition cursor-pointer ${
                pageSfxOn
                  ? "bg-[#150f29] border-purple-500/45 text-purple-200"
                  : "bg-[#120d22] border-purple-900/50 text-slate-400"
              }`}
            >
              Page SFX {pageSfxOn ? "On" : "Off"}
            </button>

            <button
              type="button"
              onClick={toggleAmbience}
              aria-pressed={ambienceOn}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-forensic-hud border transition cursor-pointer ${
                ambienceOn
                  ? "bg-purple-950/90 border-fuchsia-500/60 text-fuchsia-200"
                  : "bg-[#120d22] border-purple-900/60 text-slate-300 hover:border-purple-400/60"
              }`}
            >
              {ambienceOn ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span className="hidden sm:inline">
                    {SCENE_AUDIO_LABELS[activeScene]}
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Story Audio</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNightMode((n) => !n)}
              aria-label={
                nightMode ? "Switch to Dossier Paper" : "Switch to Noir Pages"
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-forensic-hud bg-[#120d22] border border-purple-900/60 text-purple-100 hover:border-purple-400/60 transition cursor-pointer"
            >
              {nightMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-fuchsia-300" />
                  <span className="hidden md:inline">Dossier</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-purple-400" />
                  <span className="hidden md:inline">Noir</span>
                </>
              )}
            </button>

            <a
              href="/Midnight_at_Meridian_Story_and_Workbook.pdf"
              download
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-semibold bg-purple-600 hover:bg-purple-500 text-white transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </a>
          </div>
        </div>

        {/* Progress Ribbon */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#150f28]">
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-400 to-violet-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* REAL 3D OPEN BOOK DESK STAGE */}
      <main
        className="flex-1 min-h-0 flex items-center justify-center px-2 sm:px-4 md:px-6 py-2 sm:py-3"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full max-w-7xl h-full flex items-center gap-1.5 sm:gap-3">
          {/* Desktop Left Page-Turn Arrow Button */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx - 1)}
            disabled={visibleSpreadIdx === 0}
            aria-label="Previous page"
            className="hidden sm:flex shrink-0 w-10 h-14 items-center justify-center rounded-xl bg-[#130c24]/90 border border-purple-500/40 text-purple-200 hover:bg-purple-600 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition shadow-xl cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 3D Perspective Book Container */}
          <div className="book-stage relative flex-1 h-full min-h-0">
            <div className="book-3d-shell relative w-full h-full">
              {/* Static Two-Page Spread (clipped cleanly while keeping 3D sibling unbroken) */}
              <div
                className={`relative w-full h-full rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.88)] border-2 grid ${
                  allowPortrait && isSmallPortrait
                    ? "grid-cols-1 grid-rows-2"
                    : "grid-cols-2"
                } ${
                  leftDisplayIdx === 0 && rightDisplayIdx === 0
                    ? "border-purple-500/45 bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#07050e]"
                    : nightMode
                    ? "border-purple-500/35 book-page-paper-dark text-slate-100"
                    : "border-purple-900/25 book-page-paper text-slate-900"
                }`}
              >
                {/* Left Page */}
                <div
                  ref={leftPageRef}
                  className={`page-scroll h-full overflow-y-auto p-4 sm:p-6 lg:p-8 ${
                    allowPortrait && isSmallPortrait
                      ? "border-b"
                      : "border-r"
                  } ${
                    leftDisplayIdx === 0
                      ? "border-purple-500/25 bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#07050e] text-slate-100"
                      : nightMode
                      ? "border-purple-900/60 book-spine-left-dark book-page-paper-dark text-slate-100"
                      : "border-purple-200 book-spine-left book-page-paper text-slate-900"
                  }`}
                >
                  {renderSpreadLeft(leftDisplayIdx)}
                </div>

                {/* Right Page */}
                <div
                  ref={rightPageRef}
                  className={`page-scroll h-full overflow-y-auto p-4 sm:p-6 lg:p-8 ${
                    rightDisplayIdx === 0
                      ? "bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#07050e] text-slate-100"
                      : nightMode
                      ? "book-spine-right-dark book-page-paper-dark text-slate-100"
                      : "book-spine-right book-page-paper text-slate-900"
                  }`}
                >
                  {renderSpreadRight(rightDisplayIdx)}
                </div>

                {/* Realistic Center Book Spine Crease */}
                {!(allowPortrait && isSmallPortrait) && (
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-black/35 via-black/65 to-black/35 opacity-60 z-10" />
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
                      className={`flip-face-front absolute inset-0 overflow-hidden p-4 sm:p-6 lg:p-8 border ${
                        flip.dir === "next" ? "rounded-r-2xl" : "rounded-l-2xl"
                      } ${
                        flip.from === 0
                          ? "border-purple-500/40 bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#080511] text-slate-100"
                          : nightMode
                          ? "border-purple-500/35 book-page-paper-dark text-slate-100"
                          : "border-purple-200 book-page-paper text-slate-900"
                      }`}
                    >
                      {flip.dir === "next"
                        ? renderSpreadRight(flip.from)
                        : renderSpreadLeft(flip.from)}
                      <div className="absolute inset-0 bg-gradient-to-l from-black/25 via-transparent to-black/35 pointer-events-none" />
                    </div>

                    {/* Back face of the turning leaf (incoming opposite page) */}
                    <div
                      className={`flip-face-back absolute inset-0 overflow-hidden p-4 sm:p-6 lg:p-8 border ${
                        flip.dir === "next" ? "rounded-l-2xl" : "rounded-r-2xl"
                      } ${
                        flip.to === 0
                          ? "border-purple-500/40 bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#080511] text-slate-100"
                          : nightMode
                          ? "border-purple-500/35 book-page-paper-dark text-slate-100"
                          : "border-purple-200 book-page-paper text-slate-900"
                      }`}
                    >
                      {flip.dir === "next"
                        ? renderSpreadLeft(flip.to)
                        : renderSpreadRight(flip.to)}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/35 pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Right Page-Turn Arrow Button */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx + 1)}
            disabled={visibleSpreadIdx === SPREAD_META.length - 1}
            aria-label="Next page"
            className="hidden sm:flex shrink-0 w-10 h-14 items-center justify-center rounded-xl bg-[#130c24]/90 border border-purple-500/40 text-purple-200 hover:bg-purple-600 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition shadow-xl cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* BOTTOM BOOK PAGE TURN & CHAPTER DOCK */}
      <footer className="shrink-0 z-40 px-3 sm:px-6 py-2 bg-[#090613]/95 backdrop-blur-xl border-t border-purple-500/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx - 1)}
            disabled={visibleSpreadIdx === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#160f2b] hover:bg-purple-600 border border-purple-500/40 text-xs font-forensic-hud font-semibold text-purple-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Page</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto px-1">
            {SPREAD_META.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSpread(i)}
                className={`shrink-0 px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-forensic-hud transition cursor-pointer ${
                  visibleSpreadIdx === i
                    ? "bg-purple-600 text-white font-bold"
                    : "bg-[#140e26] text-purple-200/80 hover:text-white border border-purple-900/50"
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx + 1)}
            disabled={visibleSpreadIdx === SPREAD_META.length - 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-forensic-hud font-semibold text-white disabled:opacity-30 disabled:pointer-events-none transition shadow-md shadow-purple-950/60 cursor-pointer"
          >
            <span>Next Page</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
