"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BookOpen,
  Compass,
  Download,
  Eye,
  EyeOff,
  Moon,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import ScrollGap from "./ScrollGap";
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

gsap.registerPlugin(ScrollTrigger);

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
    midComicCaption: "Ayush inspects the cracked Swiss watch, thermometer & cloudy glass stone",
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
    midComicCaption: "Ayush traps Chief Mayank Patel with white ceiling powder in his boot tread",
    sceneId: "chapter-2",
    plateTitle: "Plate II • The Mansion Library",
    caption: "Four suspects wait beside the fireplace while Camera 4 betrays a dry fountain.",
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
    comicCaption: "CRYO TRAP • Blast doors slam as Ayush rips the thermal sensor wire",
    midComicSrc: "/images/comic-ch3-cipher.jpg",
    midComicSfx: "D → A UNLOCKED!",
    midComicCaption: "Frost coats the glass as Ayush cracks GENEVA DOCK FOUR in seconds",
    sceneId: "chapter-3",
    plateTitle: "Plate III • 18cm Cryo Shaft",
    caption: "No human could fit inside 18 centimeters—so Rook sent a silent machine.",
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
    midComicCaption: "Inside the waterproof capsule: the crimson Red Drive & Mahek's warning note",
    sceneId: "chapter-4",
    plateTitle: "Plate IV • Geneva Dock Four",
    caption: "Where the underground lake cooling outflow pipe meets the midnight rain.",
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
    comicCaption: "1:15 AM • Four clues shatter Ashish's lie—Mahek leaves one jasmine",
    midComicSrc: "/images/comic-ch5-jasmine.jpg",
    midComicSfx: "PICTURE ABHI BAAKI HAI!",
    midComicCaption: "Cruiser three stands empty—only a single white jasmine flower remains",
    sceneId: "chapter-5",
    plateTitle: "Plate V • Evidence on Mahogany",
    caption: "Two separate crimes solved by coffee heat and a half-turned watch date.",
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

export default function StoryExperience({ data }: { data: StoryData }) {
  const [nightMode, setNightMode] = useState(true);
  const [showSuspectClues, setShowSuspectClues] = useState(false);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [activeScene, setActiveScene] = useState<StorySceneId>("cover");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapterLabel, setActiveChapterLabel] = useState("Hardcover Cover");
  const mainRef = useRef<HTMLDivElement>(null);

  const toggleAmbience = () => {
    setAmbienceOn((prev) => {
      const next = !prev;
      if (next) {
        suspenseAudio.start(activeScene);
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

  useEffect(() => {
    const unsub = suspenseAudio.subscribeScene((scene) => {
      setActiveScene(scene);
    });
    return () => {
      unsub();
      suspenseAudio.stop();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = docHeight > 0 ? window.scrollY / docHeight : 0;
      setScrollProgress(Math.min(1, Math.max(0, p)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // GSAP ScrollTrigger page-spread entrance animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      const spreads = gsap.utils.toArray<HTMLElement>(".book-spread");
      spreads.forEach((spread) => {
        gsap.fromTo(
          spread,
          { opacity: 0.25, y: 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: spread,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );

        const label = spread.dataset.bookLabel;
        const scene = spread.dataset.sceneId as StorySceneId | undefined;
        if (label || scene) {
          ScrollTrigger.create({
            trigger: spread,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => {
              if (label) setActiveChapterLabel(label);
              if (scene) suspenseAudio.setScene(scene);
            },
            onEnterBack: () => {
              if (label) setActiveChapterLabel(label);
              if (scene) suspenseAudio.setScene(scene);
            },
          });
        }
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={mainRef} className="min-h-screen desk-cloth-bg text-slate-100">
      {/* Sticky Book Ribbon Bookmark Header */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 md:px-8 py-2.5 bg-[#090613]/92 backdrop-blur-xl border-b border-purple-500/35">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="font-serif-display text-base sm:text-lg tracking-wide text-purple-50 truncate">
              Midnight at Meridian
            </span>
            <span className="hidden sm:inline-block shrink-0 px-2 py-0.5 rounded bg-purple-600/20 border border-purple-500/40 font-mono-dossier text-[10px] text-purple-200 uppercase">
              Working Title
            </span>
            <span className="hidden md:inline-block font-mono-dossier text-[11px] text-fuchsia-300/85 border-l border-purple-900/60 pl-3 truncate">
              {activeChapterLabel}
            </span>
          </div>

          {/* Chapter Quick Bookmark Links */}
          <nav className="hidden lg:flex items-center gap-1 text-[11px] font-mono-dossier">
            <a
              href="#brief"
              className="px-2.5 py-1 rounded-md text-slate-300 hover:text-purple-300 hover:bg-purple-950/60 transition"
            >
              Brief
            </a>
            {data.chapters.map((ch) => (
              <a
                key={ch.number}
                href={`#chapter-${ch.number}`}
                className="px-2.5 py-1 rounded-md text-slate-300 hover:text-purple-300 hover:bg-purple-950/60 transition"
              >
                Ch.{ch.number}
              </a>
            ))}
            <a
              href="#solver"
              className="px-2.5 py-1 rounded-md text-slate-300 hover:text-purple-300 hover:bg-purple-950/60 transition"
            >
              Cipher
            </a>
            <a
              href="#workbook"
              className="px-2.5 py-1 rounded-md text-slate-300 hover:text-purple-300 hover:bg-purple-950/60 transition"
            >
              Workbook
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleAmbience}
              aria-pressed={ambienceOn}
              aria-label={ambienceOn ? "Disable suspense audio" : "Enable suspense audio"}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-mono-dossier border transition cursor-pointer ${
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
              aria-label={nightMode ? "Switch to Dossier Paper" : "Switch to Noir Pages"}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-mono-dossier bg-[#120d22] border border-purple-900/60 text-purple-100 hover:border-purple-400/60 transition cursor-pointer"
            >
              {nightMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-fuchsia-300" />
                  <span className="hidden sm:inline">Dossier Paper</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-purple-400" />
                  <span className="hidden sm:inline">Noir Pages</span>
                </>
              )}
            </button>

            <a
              href="/Midnight_at_Meridian_Story_and_Workbook.pdf"
              download
              aria-label="Download PDF Workbook"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition shadow-lg shadow-purple-950/60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
              <span className="hidden md:inline">Workbook</span>
            </a>
          </div>
        </div>

        {/* Reading Progress Ribbon */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#150f28]">
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-400 to-violet-500"
            style={{ width: `${Math.round(scrollProgress * 100)}%` }}
          />
        </div>

        {/* Compact Mobile Bookmark Bar */}
        <nav className="lg:hidden max-w-6xl mx-auto mt-2 pt-2 border-t border-purple-900/50 flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono-dossier pb-0.5">
          <a
            href="#brief"
            className="shrink-0 px-2.5 py-1 rounded-md text-purple-100 hover:text-fuchsia-300 bg-[#140e26] border border-purple-900/60"
          >
            Brief
          </a>
          {data.chapters.map((ch) => (
            <a
              key={ch.number}
              href={`#chapter-${ch.number}`}
              className="shrink-0 px-2.5 py-1 rounded-md text-purple-100 hover:text-fuchsia-300 bg-[#140e26] border border-purple-900/60"
            >
              Ch.{ch.number}
            </a>
          ))}
          <a
            href="#solver"
            className="shrink-0 px-2.5 py-1 rounded-md text-purple-100 hover:text-fuchsia-300 bg-[#140e26] border border-purple-900/60"
          >
            Cipher
          </a>
          <a
            href="#workbook"
            className="shrink-0 px-2.5 py-1 rounded-md text-purple-100 hover:text-fuchsia-300 bg-[#140e26] border border-purple-900/60"
          >
            Workbook
          </a>
        </nav>
      </header>

      <main className="pt-24 sm:pt-28 lg:pt-20 pb-12">
        {/* HARDCOVER BOOK COVER HERO */}
        <section
          data-book-label="Hardcover Edition"
          data-scene-id="cover"
          className="book-spread max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8 md:py-14"
        >
          <div className="relative rounded-2xl overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.85)] border border-purple-500/40 bg-gradient-to-br from-[#1b102d] via-[#0e0a1a] to-[#07050e] grid grid-cols-1 md:grid-cols-12">
            {/* Violet-embossed spine edge */}
            <div className="hidden md:block md:col-span-1 bg-gradient-to-r from-[#07050e] via-[#21133a] to-[#0c0817] border-r border-purple-500/35 relative">
              <div className="h-full flex items-center justify-center">
                <span className="-rotate-90 whitespace-nowrap font-mono-dossier text-[10px] tracking-[0.35em] text-purple-300/80 uppercase">
                  CASE FILE 007-M • CLASSIFIED CRIME DOSSIER
                </span>
              </div>
            </div>

            {/* Cover Copy */}
            <div className="md:col-span-6 p-5 sm:p-8 md:p-11 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-600/25 border border-purple-400/45 text-purple-200 text-[10px] sm:text-[11px] font-mono-dossier mb-4 sm:mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
                  CRIME &amp; MYSTERY NOVEL • CASE FILE 007-M
                </div>

                <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl text-purple-50 leading-[1.03]">
                  {data.meta.title}
                </h1>
                <p className="font-serif-display italic text-xl text-purple-300 mt-3">
                  {data.meta.subtitle}
                </p>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-5">
                  Beneath the stormy waters of Lake Geneva, a 14-ton titanium
                  vault never opened and its crimson laser grid never broke—yet{" "}
                  <strong className="text-white">$40 million in diamonds</strong>{" "}
                  and a classified Red Drive vanished at{" "}
                  <strong className="text-fuchsia-300">11:42 PM</strong>.
                </p>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-3.5">
                  Summoned into the blackout is{" "}
                  <strong className="text-white">Ayush Kumar Patel</strong>, son
                  of late Ahmedabad watchmaker Ramesh Patel. Haunted by the
                  framing of his childhood friend Kabir Verma three years ago in
                  Mumbai—and backed on encrypted comms by tech partner Rohan
                  Deshmukh, auditor Meera Iyer, and Inspector Monica Rao—Ayush
                  must face four suspects, survive a freezing vault trap, and
                  confront his former ally Mahek Kapoor before midnight strikes
                  twice.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
                  <div className="px-3 py-2 rounded-lg bg-[#120c22] border border-purple-500/35">
                    <div className="font-mono-dossier text-[10px] uppercase tracking-wider text-purple-300">
                      Protagonist
                    </div>
                    <div className="text-xs font-semibold text-purple-50 mt-0.5">
                      Ayush Kumar Patel
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-[#120c22] border border-purple-900/50">
                    <div className="font-mono-dossier text-[10px] uppercase tracking-wider text-fuchsia-300">
                      Setting &amp; Scope
                    </div>
                    <div className="text-xs font-semibold text-purple-50 mt-0.5">
                      Lake Geneva • 5 Chapters
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-purple-500/25">
                <a
                  href="#brief"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition shadow-lg shadow-purple-950/60"
                >
                  <BookOpen className="w-4 h-4" />
                  Start Reading
                </a>
                <a
                  href="#chapter-1"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#140e26] hover:bg-[#1d1436] border border-purple-700/60 text-purple-100 text-sm transition"
                >
                  <Compass className="w-4 h-4 text-fuchsia-300" />
                  Chapter 1
                </a>
                <button
                  type="button"
                  onClick={() => playSceneAudio("cover")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#140e26] hover:bg-[#1d1436] border border-fuchsia-500/40 text-fuchsia-200 text-sm transition cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-fuchsia-400" />
                  Hear Storm Audio
                </button>
              </div>
            </div>

            {/* Cover Frontispiece Comic Graphic-Novel Illustration */}
            <div className="md:col-span-5 p-6 sm:p-8 flex items-center justify-center bg-[#080511]/85">
              <div className="relative rounded-xl overflow-hidden comic-panel-frame max-w-xs w-full">
                <img
                  src="/images/comic-cover.jpg"
                  alt="Comic book cover: Ayush Kumar Patel before the Meridian Vault"
                  className="w-full aspect-[3/4] object-cover"
                />
                <div className="absolute inset-0 comic-halftone pointer-events-none opacity-60" />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-purple-600 text-white font-mono-dossier text-[10px] font-bold tracking-wider -rotate-2 shadow-lg">
                  ISSUE #01 • GENEVA STORM
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 to-transparent text-center">
                  <span className="font-mono-dossier text-[10px] tracking-widest text-purple-200 uppercase">
                    Protagonist: Ayush Kumar Patel
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRE-READING CASE BRIEF SPREAD (OPEN BOOK) */}
        <section
          id="brief"
          data-book-label="Prologue • Case Brief"
          data-scene-id="brief"
          className="scroll-mt-28 lg:scroll-mt-20 book-spread max-w-6xl mx-auto px-3 sm:px-6 my-8 sm:my-12 space-y-6"
        >
          {/* Why We Are Here & Why This Vault Banner */}
          {data.caseBrief.storySetup && data.caseBrief.storySetup.length > 0 && (
            <div
              className={`rounded-2xl border p-5 sm:p-8 shadow-xl ${
                nightMode
                  ? "border-purple-500/35 bg-[#120b24]/95 text-slate-100"
                  : "border-purple-900/20 bg-white/90 text-slate-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <div
                    className={`font-mono-dossier text-[11px] uppercase tracking-widest mb-1 ${
                      nightMode ? "text-fuchsia-300" : "text-purple-700"
                    }`}
                  >
                    Story Premise • Before Midnight
                  </div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl">
                    Why Lake Geneva? Why This Vault? Why Are We Here?
                  </h2>
                </div>
                <span className="font-mono-dossier text-[11px] opacity-65 uppercase">
                  Background Dossier
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.caseBrief.storySetup.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-4 ${
                      nightMode
                        ? "bg-[#1a1133] border-purple-800/60"
                        : "bg-purple-50/75 border-purple-200"
                    }`}
                  >
                    <div
                      className={`font-mono-dossier text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
                        nightMode ? "text-purple-300" : "text-purple-800"
                      }`}
                    >
                      0{idx + 1} • {item.question}
                    </div>
                    <p className="text-xs sm:text-[13px] leading-relaxed opacity-90">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div
            className={`grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border ${
              nightMode
                ? "border-purple-500/30 book-page-paper-dark text-slate-100"
                : "border-purple-900/20 book-page-paper text-slate-900"
            }`}
          >
            {/* Left Page: The Impossible Crime Facts */}
            <div
              className={`p-5 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r ${
                nightMode
                  ? "border-purple-900/50 book-spine-left-dark"
                  : "border-purple-200 book-spine-left"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-dossier uppercase tracking-widest mb-4">
                <span className="opacity-65">Prologue • Crime Scene Brief</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playSceneAudio("brief")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition cursor-pointer ${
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
              <h2 className="font-serif-display text-2xl sm:text-4xl mb-4">
                Four Impossible Facts
              </h2>
              <p className="text-sm opacity-80 mb-5 leading-relaxed">
                Before turning to Chapter 1, join{" "}
                <strong>Ayush Kumar Patel</strong> at{" "}
                <strong>{data.caseBrief.location}</strong> (
                {data.caseBrief.timeOfCrime}). Every forensic clue needed to
                solve the crime is hidden inside these chapters.
              </p>

              <ul className="space-y-3 text-sm leading-relaxed">
                {data.caseBrief.impossibleFacts.map((fact, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border ${
                      nightMode
                        ? "bg-[#140e26] border-purple-900/50"
                        : "bg-white/85 border-purple-200"
                    }`}
                  >
                    <span
                      className={`font-mono-dossier text-xs font-bold mt-0.5 ${
                        nightMode ? "text-purple-300" : "text-purple-700"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Page: The Four Suspects */}
            <div
              className={`p-5 sm:p-8 lg:p-10 ${
                nightMode ? "book-spine-right-dark" : "book-spine-right"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-dossier uppercase tracking-widest opacity-65 mb-4">
                <span>Dossier • Suspect Alibis</span>
                <span>Page 02</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <h2 className="font-serif-display text-2xl sm:text-4xl">
                  Four Suspects in the Library
                </h2>
                <button
                  type="button"
                  onClick={() => setShowSuspectClues((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono-dossier border transition cursor-pointer ${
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
                      Forensic Clues (Spoiler)
                    </>
                  )}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {data.suspects.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-4 ${
                      nightMode
                        ? "bg-[#140e26] border-purple-900/50"
                        : "bg-white/85 border-purple-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2.5">
                      <SuspectAvatar id={s.id} name={s.name} />
                      <div className="min-w-0">
                        <div className="font-serif-display text-xl font-bold leading-tight">
                          {s.name}
                        </div>
                        <div
                          className={`font-mono-dossier text-[10px] tracking-wider uppercase mt-0.5 ${
                            nightMode ? "text-purple-300" : "text-purple-700"
                          }`}
                        >
                          {s.role}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed opacity-85">
                      {s.alibi}
                    </p>
                    {showSuspectClues && (
                      <div
                        className={`mt-3 pt-2.5 border-t text-[11px] leading-relaxed ${
                          nightMode
                            ? "border-purple-900/60 text-fuchsia-200/90"
                            : "border-purple-200 text-purple-900"
                        }`}
                      >
                        <strong className="font-mono-dossier uppercase text-[10px]">
                          Ayush&apos;s Note:
                        </strong>{" "}
                        {s.clue}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SUPPORTING CHARACTERS & PERSONAL BACKSTORY DOSSIER */}
        {data.supportingCast && data.supportingCast.length > 0 && (
          <section
            data-book-label="Prologue • Cast & Backstory"
            data-scene-id="brief"
            className="book-spread max-w-6xl mx-auto px-3 sm:px-6 my-8 sm:my-10"
          >
            <div
              className={`rounded-2xl overflow-hidden shadow-2xl border p-5 sm:p-8 lg:p-10 ${
                nightMode
                  ? "border-purple-500/30 book-page-paper-dark text-slate-100"
                  : "border-purple-900/20 book-page-paper text-slate-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <div
                    className={`font-mono-dossier text-[11px] uppercase tracking-widest mb-1 ${
                      nightMode ? "text-purple-300" : "text-purple-700"
                    }`}
                  >
                    Characters &amp; Backstory • Ahmedabad to Mumbai to Geneva
                  </div>
                  <h2 className="font-serif-display text-2xl sm:text-4xl">
                    Allies, Mentors &amp; Ghosts of the Past
                  </h2>
                </div>
                <span className="font-mono-dossier text-[11px] opacity-65 uppercase">
                  Page 02B
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.supportingCast.map((person) => (
                  <div
                    key={person.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between ${
                      nightMode
                        ? "bg-[#140e26] border-purple-900/50"
                        : "bg-white/85 border-purple-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <SuspectAvatar id={person.id} name={person.name} />
                      <div className="min-w-0">
                        <div className="font-serif-display text-lg font-bold leading-tight">
                          {person.name}
                        </div>
                        <div
                          className={`font-mono-dossier text-[10px] tracking-wider uppercase mt-0.5 ${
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
          </section>
        )}

        {/* INTERACTIVE CRIME VISUALIZATIONS (CUTAWAY, TIMELINE & FORENSIC CHARTS) */}
        <CaseVisualizations nightMode={nightMode} />

        {/* CHAPTERS 1–5 AS ILLUSTRATED TWO-PAGE COMIC & BOOK SPREADS WITH SCROLL GAPS */}
        {data.chapters.map((ch) => {
          const plate = CHAPTER_PLATES[ch.number];
          const leftPageNum = ch.number * 2 + 1;
          const rightPageNum = ch.number * 2 + 2;

          return (
            <React.Fragment key={ch.number}>
              {/* Dramatic Parallax Scroll Gap Between Chapters */}
              <ScrollGap
                index={`Chapter 0${ch.number}`}
                chapterTitle={ch.title}
                quote={ch.gapQuote}
                imageSrc={plate.comicSrc}
              />

              {/* Two-Page Open Book & Comic Spread */}
              <section
                id={`chapter-${ch.number}`}
                data-book-label={`Chapter 0${ch.number} • ${ch.title}`}
                data-scene-id={plate.sceneId}
                className="scroll-mt-28 lg:scroll-mt-20 book-spread max-w-6xl mx-auto px-3 sm:px-6 my-6 sm:my-10"
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-2xl border ${
                    nightMode
                      ? "border-purple-500/30 book-page-paper-dark text-slate-100"
                      : "border-purple-900/20 book-page-paper text-slate-900"
                  }`}
                >
                  {/* LEFT PAGE: Graphic-Novel Action Comic Panel + Interactive Forensic Clue Plate */}
                  <div
                    className={`lg:col-span-5 p-5 sm:p-8 lg:p-9 border-b lg:border-b-0 lg:border-r flex flex-col gap-6 ${
                      nightMode
                        ? "border-purple-900/50 book-spine-left-dark"
                        : "border-purple-200 book-spine-left"
                    }`}
                  >
                    {/* Comic Visualization Panel */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono-dossier uppercase tracking-wider opacity-80">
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
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-purple-600 text-white font-mono-dossier text-[10px] font-bold tracking-wider -rotate-2 shadow-lg">
                          {plate.comicSfx}
                        </div>
                        <div className="bg-[#0d081a]/95 border-t-2 border-purple-500/60 px-3 py-2 text-[11px] font-mono-dossier text-purple-100">
                          {plate.comicCaption}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Forensic Plate with 1-2-3 Clue Markers */}
                    <InteractiveBookPlate
                      imageSrc={plate.imageSrc}
                      plateNumber={`${plate.plateTitle} • Page ${String(
                        leftPageNum
                      ).padStart(2, "0")}`}
                      caption={plate.caption}
                      hotspots={plate.hotspots}
                      nightMode={nightMode}
                    />
                  </div>

                  {/* RIGHT PAGE: Typeset Literary Text + Drop Cap + Vocab Helper */}
                  <article
                    className={`lg:col-span-7 p-5 sm:p-8 lg:p-11 flex flex-col justify-between ${
                      nightMode ? "book-spine-right-dark" : "book-spine-right"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-dossier uppercase tracking-widest mb-4">
                        <span className="opacity-65">Chapter 0{ch.number}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playSceneAudio(plate.sceneId)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold transition cursor-pointer ${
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

                      <h2 className="font-serif-display text-2xl sm:text-4xl mb-5 sm:mb-6 pb-3 border-b border-current/15">
                        {ch.title}
                      </h2>

                      <div className="space-y-4 font-serif-display text-base sm:text-[17.5px] lg:text-[18.5px] leading-[1.7] tracking-[0.005em]">
                        {ch.paragraphs.map((p, idx) => (
                          <React.Fragment key={idx}>
                            <p
                              className={
                                idx === 0
                                  ? `border-l-4 ${
                                      nightMode
                                        ? "border-purple-500/70 bg-purple-950/20"
                                        : "border-purple-600/70 bg-purple-50/70"
                                    } pl-3.5 py-2 rounded-r-lg first-letter:float-left first-letter:text-4xl sm:first-letter:text-5xl first-letter:font-bold ${
                                      nightMode
                                        ? "first-letter:text-purple-400"
                                        : "first-letter:text-purple-700"
                                    } first-letter:pr-2.5 sm:first-letter:pr-3 first-letter:leading-[0.86]`
                                  : ""
                              }
                            >
                              {p}
                            </p>
                            {idx === 3 && (
                              <div className="my-5 relative rounded-xl overflow-hidden comic-panel-frame bg-[#080511] not-italic">
                                <img
                                  src={plate.midComicSrc}
                                  alt={`Chapter ${ch.number} climax panel: ${plate.midComicCaption}`}
                                  className="w-full aspect-video object-cover"
                                />
                                <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
                                <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded bg-fuchsia-600 text-white font-mono-dossier text-[10px] font-bold tracking-wider rotate-1 shadow-lg">
                                  {plate.midComicSfx}
                                </div>
                                <div className="bg-[#0d081a]/95 border-t-2 border-purple-500/60 px-3.5 py-2 text-[11px] font-mono-dossier text-purple-100">
                                  {plate.midComicCaption}
                                </div>
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Vocabulary Margin Note */}
                    <div
                      className={`mt-8 rounded-xl border p-4 ${
                        nightMode
                          ? "bg-purple-950/35 border-purple-500/30"
                          : "bg-purple-900/[0.05] border-purple-900/20"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 font-mono-dossier text-[10px] font-bold tracking-widest uppercase mb-2 ${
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
                </div>
              </section>
            </React.Fragment>
          );
        })}

        {/* INTERACTIVE CIPHER & CASE SOLVER APPENDIX */}
        <ScrollGap
          index="Appendix A"
          chapterTitle="The Three-Ring Cipher"
          quote="Turn the Ring Three Steps East. Read the Mirror of the Hour."
          imageSrc="/images/plate-evidence.jpg"
        />

        <div
          data-book-label="Appendix A • Cipher Solver"
          data-scene-id="solver"
          className="book-spread"
        >
          <CaseSolverLab nightMode={nightMode} />
        </div>

        {/* LITERATURE CRAFT & HANDWRITING WORKBOOK */}
        <div
          data-book-label="Part II • Craft & Handwriting"
          data-scene-id="workbook"
          className="book-spread"
        >
          <HandwritingPracticePad
            lessons={data.craftLessons}
            sheets={data.handwritingSheets}
          />
        </div>

        {/* BOOK COLOPHON / FOOTER */}
        <footer className="max-w-5xl mx-auto px-6 pt-8 pb-6 text-center text-xs text-slate-400 font-mono-dossier">
          <div className="border-t border-purple-900/40 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span>MIDNIGHT AT MERIDIAN (WORKING TITLE) • CRIME &amp; MYSTERY EDITION</span>
            <a
              href="/Midnight_at_Meridian_Story_and_Workbook.pdf"
              download
              className="text-purple-300 hover:underline inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download 15-Page Printable PDF Workbook
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
