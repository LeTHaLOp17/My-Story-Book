"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import DeskCoffeeCup3D from "./DeskCoffeeCup3D";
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
  protagonistProfile?: {
    id: string;
    name: string;
    title: string;
    hometown: string;
    fatherName: string;
    specialty: string;
    bio: string;
    signatureGear: string[];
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

type BookPageDef =
  | { kind: "empty"; bg: string; cover?: boolean }
  | { kind: "frontCover"; bg: string; cover: true }
  | { kind: "backCover"; bg: string; cover: true }
  | { kind: "prologueSetup"; bg: string; pageNo: number }
  | { kind: "prologueFacts"; bg: string; pageNo: number }
  | { kind: "suspectPair"; bg: string; pageNo: number; start: number }
  | { kind: "protagonistDossier"; bg: string; pageNo: number }
  | { kind: "alliesList"; bg: string; pageNo: number; start: number; end: number; showStakes?: boolean }
  | { kind: "caseOverview"; bg: string; pageNo: number }
  | { kind: "caseVisuals"; bg: string; pageNo: number }
  | { kind: "chapterHeroComic"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterProse"; bg: string; pageNo: number; chIndex: number; paragraphs: string[]; isOpening: boolean }
  | { kind: "chapterPlate"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterMidComic"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterVocab"; bg: string; pageNo: number; chIndex: number }
  | { kind: "solverLeft"; bg: string; pageNo: number }
  | { kind: "solverRight"; bg: string; pageNo: number }
  | { kind: "workbookLeft"; bg: string; pageNo: number }
  | { kind: "workbookRight"; bg: string; pageNo: number };

interface BookSpreadDef {
  id: string;
  label: string;
  scene: StorySceneId;
  left: BookPageDef;
  right: BookPageDef;
}

function packParagraphChunks(paragraphs: string[], maxChars = 840): string[][] {
  const chunks: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const p of paragraphs) {
    const wouldExceed =
      current.length >= 2 || (current.length > 0 && currentLen + p.length + 24 > maxChars);
    if (wouldExceed) {
      chunks.push(current);
      current = [p];
      currentLen = p.length;
    } else {
      current.push(p);
      currentLen += p.length;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

function buildBookSpreads(data: StoryData): BookSpreadDef[] {
  const spreads: BookSpreadDef[] = [];
  let pageCounter = 1;
  const nextPageNo = () => pageCounter++;

  // 0: Closed Front Cover
  spreads.push({
    id: "front-cover",
    label: "Front Cover",
    scene: "cover",
    left: { kind: "empty", bg: "/images/comic-cover.jpg", cover: true },
    right: { kind: "frontCover", bg: "/images/comic-cover.jpg", cover: true },
  });

  // 1: Prologue (Setup & Impossible Facts)
  spreads.push({
    id: "prologue",
    label: "Prologue • Setup & Facts",
    scene: "brief",
    left: { kind: "prologueSetup", bg: "/images/plate-vault.jpg", pageNo: nextPageNo() },
    right: { kind: "prologueFacts", bg: "/images/comic-ch1-storm.jpg", pageNo: nextPageNo() },
  });

  // 2: Suspects Pair 1 & 2 (Full Cards, zero line-clamp)
  spreads.push({
    id: "suspects",
    label: "Dossier • Four Suspects",
    scene: "cast",
    left: { kind: "suspectPair", bg: "/images/suspect-ashish.jpg", pageNo: nextPageNo(), start: 0 },
    right: { kind: "suspectPair", bg: "/images/plate-library.jpg", pageNo: nextPageNo(), start: 2 },
  });

  // 3: Protagonist Ayush Kumar Patel & Inner Circle (Vijay Kumar, Rohan, Kabir)
  spreads.push({
    id: "protagonist",
    label: "Hero • Ayush Kumar Patel & Family",
    scene: "cast",
    left: { kind: "protagonistDossier", bg: "/images/comic-cover.jpg", pageNo: nextPageNo() },
    right: { kind: "alliesList", bg: "/images/comic-ch1-watch.jpg", pageNo: nextPageNo(), start: 0, end: 3 },
  });

  // 4: Geneva Task Force Allies & Case Architecture Overview
  spreads.push({
    id: "allies-overview",
    label: "Allies • Monica, Meera & Meridian Vault",
    scene: "cast",
    left: { kind: "alliesList", bg: "/images/plate-library.jpg", pageNo: nextPageNo(), start: 3, end: 5, showStakes: true },
    right: { kind: "caseOverview", bg: "/images/plate-shaft.jpg", pageNo: nextPageNo() },
  });

  // 5: Forensic Case Board Diagrams (Left: Fortress Overview, Right: Interactive Case Board)
  spreads.push({
    id: "diagrams",
    label: "Forensics • Vault Case Board",
    scene: "diagrams",
    left: { kind: "caseOverview", bg: "/images/plate-vault.jpg", pageNo: nextPageNo() },
    right: { kind: "caseVisuals", bg: "/images/plate-dock.jpg", pageNo: nextPageNo() },
  });

  // Chapters 1..5 cleanly balanced into non-scrolling Left+Right spreads (ZERO clipped/missing paragraphs!)
  data.chapters.forEach((ch, chIndex) => {
    const plate = CHAPTER_PLATES[ch.number];
    const chunks = packParagraphChunks(ch.paragraphs, 840);

    const chPages: BookPageDef[] = [];
    // Opening Art Page
    chPages.push({
      kind: "chapterHeroComic",
      bg: plate.comicSrc,
      pageNo: 0,
      chIndex,
    });

    // Insert prose chunks + Plate + MidComic + Vocab
    if (chunks.length >= 1) {
      chPages.push({
        kind: "chapterProse",
        bg: plate.imageSrc,
        pageNo: 0,
        chIndex,
        paragraphs: chunks[0],
        isOpening: true,
      });
    }

    if (chunks.length >= 2) {
      chPages.push({
        kind: "chapterProse",
        bg: plate.comicSrc,
        pageNo: 0,
        chIndex,
        paragraphs: chunks[1],
        isOpening: false,
      });
    }

    chPages.push({
      kind: "chapterPlate",
      bg: plate.imageSrc,
      pageNo: 0,
      chIndex,
    });

    const middleChunks = chunks.slice(2, Math.max(2, chunks.length - 1));
    middleChunks.forEach((paraGroup, i) => {
      chPages.push({
        kind: "chapterProse",
        bg: i % 2 === 0 ? plate.midComicSrc : plate.imageSrc,
        pageNo: 0,
        chIndex,
        paragraphs: paraGroup,
        isOpening: false,
      });
    });

    chPages.push({
      kind: "chapterMidComic",
      bg: plate.midComicSrc,
      pageNo: 0,
      chIndex,
    });

    if (chunks.length >= 3) {
      chPages.push({
        kind: "chapterProse",
        bg: plate.imageSrc,
        pageNo: 0,
        chIndex,
        paragraphs: chunks[chunks.length - 1],
        isOpening: false,
      });
    }

    // Guarantee even count for crisp Left+Right pairing by placing Vocab & Key Takeaway page on odd parity,
    // or splitting the last 2-paragraph chunk if already even so Vocab gets a clean page!
    if (chPages.length % 2 === 1) {
      chPages.push({
        kind: "chapterVocab",
        bg: plate.midComicSrc,
        pageNo: 0,
        chIndex,
      });
    } else {
      // Split any 2-paragraph tail chunk into 2 separate pages + add Vocab to keep even
      const lastProseIdx = chPages.length - 1;
      const lastPage = chPages[lastProseIdx];
      if (lastPage.kind === "chapterProse" && lastPage.paragraphs.length === 2) {
        const [firstP, secondP] = lastPage.paragraphs;
        chPages.splice(
          lastProseIdx,
          1,
          {
            kind: "chapterProse",
            bg: plate.imageSrc,
            pageNo: 0,
            chIndex,
            paragraphs: [firstP],
            isOpening: false,
          },
          {
            kind: "chapterProse",
            bg: plate.comicSrc,
            pageNo: 0,
            chIndex,
            paragraphs: [secondP],
            isOpening: false,
          },
          {
            kind: "chapterVocab",
            bg: plate.midComicSrc,
            pageNo: 0,
            chIndex,
          }
        );
      } else {
        // Attach vocab helper by adding an odd-free 2-page finish: replace last single-para + add Vocab after splitting earlier 2-para chunk
        const twoParaIdx = chPages.findIndex(
          (pg) => pg.kind === "chapterProse" && pg.paragraphs.length === 2
        );
        if (twoParaIdx >= 0) {
          const target = chPages[twoParaIdx];
          if (target.kind === "chapterProse") {
            const [pA, pB] = target.paragraphs;
            chPages.splice(
              twoParaIdx,
              1,
              {
                kind: "chapterProse",
                bg: target.bg,
                pageNo: 0,
                chIndex,
                paragraphs: [pA],
                isOpening: target.isOpening,
              },
              {
                kind: "chapterProse",
                bg: plate.comicSrc,
                pageNo: 0,
                chIndex,
                paragraphs: [pB],
                isOpening: false,
              }
            );
            chPages.push({
              kind: "chapterVocab",
              bg: plate.midComicSrc,
              pageNo: 0,
              chIndex,
            });
          }
        }
      }
    }

    for (let i = 0; i < chPages.length; i += 2) {
      const left = { ...chPages[i], pageNo: nextPageNo() } as BookPageDef;
      const right = {
        ...(chPages[i + 1] ?? { kind: "chapterVocab", bg: plate.midComicSrc, chIndex }),
        pageNo: nextPageNo(),
      } as BookPageDef;

      spreads.push({
        id: `ch${ch.number}-${i / 2 + 1}`,
        label: `Ch.0${ch.number} • ${ch.title}`,
        scene: plate.sceneId,
        left,
        right,
      });
    }
  });

  // Appendix A: Cipher Wheel & Deduction Sheet
  spreads.push({
    id: "solver",
    label: "Appendix A • Cipher & Verdict",
    scene: "solver",
    left: { kind: "solverLeft", bg: "/images/comic-ch3-cipher.jpg", pageNo: nextPageNo() },
    right: { kind: "solverRight", bg: "/images/plate-evidence.jpg", pageNo: nextPageNo() },
  });

  // Part II: Craft Lab & Penmanship Studio
  spreads.push({
    id: "workbook",
    label: "Part II • Craft & Penmanship",
    scene: "workbook",
    left: { kind: "workbookLeft", bg: "/images/plate-library.jpg", pageNo: nextPageNo() },
    right: { kind: "workbookRight", bg: "/images/comic-ch5-jasmine.jpg", pageNo: nextPageNo() },
  });

  // Closing Back Cover
  spreads.push({
    id: "back-cover",
    label: "Back Cover",
    scene: "backcover",
    left: { kind: "backCover", bg: "/images/comic-ch5-jasmine.jpg", cover: true },
    right: { kind: "empty", bg: "/images/comic-ch5-jasmine.jpg", cover: true },
  });

  return spreads;
}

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
      <div
        className={`absolute inset-0 ${
          cover
            ? "bg-[#090b12]"
            : nightMode
            ? "bg-[#10131c]"
            : "bg-[#faf7f2]"
        }`}
      />
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={`relative w-full h-full object-cover scale-105 ${
          cover
            ? "opacity-65 brightness-75 saturate-110"
            : nightMode
            ? "opacity-[0.26] saturate-[0.9] contrast-[1.08]"
            : "opacity-[0.24] sepia-[18%] contrast-[0.95] mix-blend-multiply"
        }`}
      />
      <div
        className="absolute inset-0"
        style={{
          background: cover
            ? "linear-gradient(180deg, rgba(9,11,18,0.52) 0%, rgba(15,19,31,0.68) 55%, rgba(7,9,15,0.92) 100%)"
            : nightMode
            ? "radial-gradient(ellipse at 50% 45%, rgba(16,19,28,0.62) 25%, rgba(10,13,21,0.82) 100%)"
            : "radial-gradient(ellipse at 50% 45%, rgba(250,247,242,0.58) 25%, rgba(242,235,223,0.42) 100%)",
        }}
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
  const spreads = useMemo(() => buildBookSpreads(data), [data]);
  const backCoverIdx = spreads.length - 1;

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [nightMode, setNightMode] = useState(true);
  const [showSuspectClues, setShowSuspectClues] = useState(true);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [pageSfxOn, setPageSfxOn] = useState(true);
  const [activeScene, setActiveScene] = useState<StorySceneId>("cover");
  const [cipherShift, setCipherShift] = useState(0);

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

  const visibleSpreadIdx = flip ? flip.to : spreadIdx;

  const toggleAmbience = () => {
    setAmbienceOn((prev) => {
      const next = !prev;
      if (next) {
        userMutedRef.current = false;
        suspenseAudio.start(spreads[visibleSpreadIdx].scene);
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
      const clamped = Math.max(0, Math.min(backCoverIdx, targetIdx));
      if (clamped === currentSpread) return;

      const dir: "next" | "prev" = clamped > currentSpread ? "next" : "prev";
      const isCoverTransition =
        (currentSpread === 0 && clamped >= 1) ||
        (currentSpread >= 1 && clamped === 0) ||
        clamped === backCoverIdx ||
        currentSpread === backCoverIdx;

      if (pageSfxOn) {
        if (isCoverTransition) {
          const closing =
            clamped === 0 || clamped === backCoverIdx ? "close" : "open";
          suspenseAudio.playBookCoverFlip(closing);
        } else {
          suspenseAudio.playPageTurn(dir);
        }
      }

      const nextScene = spreads[clamped].scene;
      setActiveScene(nextScene);

      if (clamped >= 1 && clamped < backCoverIdx && !userMutedRef.current) {
        if (!ambienceOn) {
          setAmbienceOn(true);
          suspenseAudio.start(nextScene);
        } else {
          suspenseAudio.setScene(nextScene);
        }
      } else if (clamped === backCoverIdx && ambienceOn) {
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
      }, 820);
    },
    [
      allowPortrait,
      ambienceOn,
      backCoverIdx,
      flip,
      isSmallPortrait,
      pageSfxOn,
      spreadIdx,
      spreads,
    ]
  );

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

  const renderPage = (page: BookPageDef): React.ReactNode => {
    if (page.kind === "empty") return null;

    if (page.kind === "frontCover") {
      return (
        <div className="relative h-full w-full flex flex-col justify-between p-5 sm:p-8 select-none">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-4 sm:w-5 bg-gradient-to-r from-black/80 via-slate-900/70 to-transparent border-r border-amber-400/20" />

          <div className="relative z-10 pl-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-purple-500/50 text-slate-100 text-[10px] sm:text-xs font-forensic-hud backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              CASE FILE 007-M • HARDCOVER EDITION
            </span>
            <span className="px-2.5 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-xs sm:text-sm tracking-wider -rotate-2 shadow-lg">
              ISSUE #01
            </span>
          </div>

          <div className="relative z-10 pl-2 my-auto text-center sm:text-left">
            <p className="font-epigraph italic text-sm sm:text-lg text-amber-300 mb-1">
              A Crime Mystery Featuring Ayush Kumar Patel
            </p>
            <h1 className="font-cover-title font-bold text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.04] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
              {data.meta.title}
            </h1>
            <p className="font-typewriter text-xs sm:text-sm tracking-widest uppercase text-slate-200 mt-2">
              {data.meta.subtitle}
            </p>
            <div className="mt-4 max-w-md mx-auto sm:mx-0 rounded-xl bg-[#0e111a]/85 backdrop-blur-md border border-slate-700/80 p-3 text-left">
              <p className="font-novel-prose text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                Beneath stormy Lake Geneva, a 14-ton titanium vault never
                opened—yet <strong className="text-white">$40M in diamonds</strong>{" "}
                and the Chimera Red Drive vanished at{" "}
                <strong className="text-amber-300">11:42 PM</strong>.
              </p>
            </div>
          </div>

          <div className="relative z-10 pl-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-700/60">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-forensic-hud font-semibold text-xs sm:text-sm shadow-xl">
              <BookOpen className="w-4 h-4" />
              <span>Click Cover to Open Book →</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playSceneAudio("cover");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-slate-200 text-xs font-forensic-hud transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-purple-400" />
              Storm SFX
            </button>
          </div>
        </div>
      );
    }

    if (page.kind === "backCover") {
      return (
        <div className="relative h-full w-full flex flex-col justify-between p-5 sm:p-8 select-none">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-5 bg-gradient-to-l from-black/80 via-slate-900/70 to-transparent border-l border-amber-400/20" />

          <div className="relative z-10 pr-2 flex items-center justify-between gap-2">
            <span className="font-mono-dossier text-[10px] sm:text-xs tracking-widest uppercase text-amber-300">
              Interpol Closed Dossier • Case 007-M
            </span>
            <span className="px-2.5 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-xs sm:text-sm tracking-wider rotate-2 shadow-lg">
              TO BE CONTINUED
            </span>
          </div>

          <div className="relative z-10 pr-2 my-auto space-y-3">
            <h2 className="font-cover-title font-bold text-2xl sm:text-4xl text-white leading-tight drop-shadow-lg">
              Picture Abhi Baaki Hai...
            </h2>
            <p className="font-epigraph italic text-base sm:text-xl text-amber-200">
              “Meet me in Mumbai, Ayush.” — Agent Rook
            </p>
            <div className="rounded-xl bg-[#0e111a]/88 backdrop-blur-md border border-slate-700/80 p-3.5 space-y-2">
              <p className="font-novel-prose text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                In one storm-swept midnight beneath Lake Geneva,{" "}
                <strong>Ayush Kumar Patel</strong> teamed up with his father{" "}
                <strong>Vijay Kumar</strong> in Ahmedabad to solve the Caliber
                440 watch riddle, cleared <strong>Kabir Verma&apos;s</strong>{" "}
                name alongside <strong>Dr. Ankita Verma</strong>, and unmasked{" "}
                <strong>Ashish Patel&apos;s</strong> deception.
              </p>
              <div className="pt-2 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-dossier text-slate-300">
                <span>Cast: Ayush • Mahek • Mayank • Monica • Rohan • Meera</span>
                <span className="px-2 py-0.5 rounded border border-purple-500/45 bg-slate-900/90 text-purple-300">
                  ISBN 007-M-GENEVA
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pr-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-700/60">
            <div className="inline-flex items-center gap-1.5 text-xs font-forensic-hud text-slate-200">
              <ChevronLeft className="w-4 h-4 text-purple-400" />
              <span>Click Cover to Reopen Book</span>
            </div>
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
      );
    }

    const pgStr = String(page.pageNo).padStart(2, "0");

    if (page.kind === "prologueSetup") {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-80">
            <span>Prologue • The Setup</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="space-y-1.5 flex-1 min-h-0 flex flex-col justify-between">
            <h2 className="font-chapter-heading font-bold text-base sm:text-xl">
              Why Lake Geneva? Why Are We Here?
            </h2>
            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] shrink-0 h-[76px] sm:h-[96px]">
              <img
                src="/images/plate-vault.jpg"
                alt="Meridian Sovereign Vault sub-level entrance"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-1 left-2.5 text-[9.5px] font-forensic-hud font-bold uppercase text-amber-300">
                120m Under Lake Geneva • Meridian Sovereign Vault
              </div>
            </div>
            {data.caseBrief.storySetup?.map((item, i) => (
              <div
                key={i}
                className={`rounded-xl border p-2 ${
                  nightMode
                    ? "bg-[#161a24]/88 border-slate-700/80"
                    : "bg-white/90 border-stone-300"
                }`}
              >
                <div
                  className={`font-typewriter text-[10px] uppercase mb-0.5 ${
                    nightMode ? "text-purple-400" : "text-purple-700"
                  }`}
                >
                  0{i + 1} • {item.question}
                </div>
                <p className="font-novel-prose text-[10.5px] sm:text-[11.5px] leading-snug opacity-95">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] font-forensic-hud opacity-70 pt-1 border-t border-current/15">
            <span>Protagonist: {data.meta.protagonist}</span>
            <span>← Close Cover</span>
          </div>
        </div>
      );
    }

    if (page.kind === "prologueFacts") {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider">
            <button
              type="button"
              onClick={() => playSceneAudio("brief")}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                nightMode
                  ? "bg-purple-600/25 border border-purple-500/45 text-purple-200 hover:bg-purple-600/40"
                  : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
              }`}
            >
              <Volume2 className="w-3 h-3" />
              Swiss Watch Ticks
            </button>
            <span className="opacity-75">Page {pgStr}</span>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] shrink-0 h-[76px] sm:h-[96px]">
              <img
                src="/images/comic-ch1-storm.jpg"
                alt="Midnight storm crossing to Meridian Vault"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-1 left-2.5 text-[9.5px] font-forensic-hud font-bold uppercase text-amber-300">
                11:42 PM • Zero-Breach Mystery
              </div>
            </div>
            <div>
              <h3 className="font-typewriter text-base sm:text-lg font-bold mb-1.5">
                Four Impossible Facts
              </h3>
              <ul className="space-y-1.5 text-[10.5px] sm:text-xs leading-snug">
                {data.caseBrief.impossibleFacts.map((fact, i) => (
                  <li
                    key={i}
                    className={`flex items-start gap-2 p-2 rounded-xl border ${
                      nightMode
                        ? "bg-[#161a24]/88 border-slate-700/80"
                        : "bg-white/92 border-stone-300"
                    }`}
                  >
                    <span
                      className={`font-mono-dossier font-bold shrink-0 ${
                        nightMode ? "text-amber-300" : "text-purple-700"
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

          <div
            className={`rounded-xl border p-2.5 sm:p-3 ${
              nightMode
                ? "bg-[#0e111a]/92 border-purple-500/40"
                : "bg-stone-900 text-stone-100 border-stone-700"
            }`}
          >
            <div className="font-mono-dossier text-[10px] uppercase tracking-wider text-amber-300 mb-0.5">
              Etched Lead Cylinder Code • 1,600.0 g Scale
            </div>
            <div className="font-mono-dossier text-xs sm:text-sm font-bold tracking-[0.2em]">
              {data.caseBrief.cipherChallenge.etchedText}
            </div>
          </div>
        </div>
      );
    }

    if (page.kind === "suspectPair") {
      const pair = data.suspects.slice(page.start, page.start + 2);
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-typewriter uppercase tracking-wider opacity-75">
                Dossier • Suspects #{page.start + 1}–{page.start + 2}
              </div>
              <h2 className="font-typewriter text-lg sm:text-xl font-bold">
                Prime Suspect Files
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowSuspectClues((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-forensic-hud border transition cursor-pointer ${
                nightMode
                  ? "bg-slate-800/90 border-purple-500/45 text-slate-100 hover:border-purple-400"
                  : "bg-white border-stone-300 text-purple-800 hover:border-purple-600"
              }`}
            >
              {showSuspectClues ? (
                <>
                  <EyeOff className="w-3 h-3 text-purple-400" />
                  Hide Notes
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3 text-purple-400" />
                  Show Notes
                </>
              )}
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2.5">
            {pair.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl border p-3 sm:p-3.5 ${
                  nightMode
                    ? "bg-[#161a24]/90 border-slate-700/80"
                    : "bg-white/92 border-stone-300"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <SuspectAvatar id={s.id} name={s.name} />
                  <div className="min-w-0">
                    <div className="font-chapter-heading text-base sm:text-lg font-bold leading-tight">
                      {s.name}
                    </div>
                    <div
                      className={`font-forensic-hud text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
                        nightMode ? "text-amber-300" : "text-purple-700"
                      }`}
                    >
                      {s.role}
                    </div>
                  </div>
                </div>
                <p className="font-novel-prose text-[11px] sm:text-xs leading-relaxed opacity-95">
                  <strong>Claimed Alibi:</strong> {s.alibi}
                </p>
                {showSuspectClues && (
                  <div
                    className={`mt-2 pt-2 border-t text-[11px] leading-relaxed ${
                      nightMode
                        ? "border-slate-700/70 text-purple-200"
                        : "border-stone-200 text-purple-900"
                    }`}
                  >
                    <strong
                      className={`font-typewriter uppercase text-[10px] ${
                        nightMode ? "text-amber-300" : "text-amber-800"
                      }`}
                    >
                      Forensic Clue:
                    </strong>{" "}
                    {s.clue}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-right text-[10px] font-typewriter opacity-70">
            Page {pgStr}
          </div>
        </div>
      );
    }

    if (page.kind === "protagonistDossier") {
      const hero = data.protagonistProfile;
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-80">
            <span className={nightMode ? "text-purple-300 font-semibold" : "text-purple-700 font-bold"}>
              Lead Investigator Dossier
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2.5">
            <div
              className={`rounded-xl border p-3 sm:p-3.5 ${
                nightMode
                  ? "bg-[#161a24]/92 border-slate-700/80"
                  : "bg-white/95 border-stone-300 shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <SuspectAvatar id="ayush" name={hero?.name ?? "Ayush Kumar Patel"} />
                <div className="min-w-0">
                  <h2 className="font-chapter-heading font-bold text-lg sm:text-xl leading-tight">
                    {hero?.name ?? "Ayush Kumar Patel"}
                  </h2>
                  <p
                    className={`font-forensic-hud text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${
                      nightMode ? "text-amber-300" : "text-amber-800"
                    }`}
                  >
                    {hero?.title ?? "Independent Case Solver"}
                  </p>
                  <p className="text-[10px] font-mono-dossier opacity-75 mt-0.5">
                    {hero?.hometown ?? "Ahmedabad & Mumbai"} • Son of{" "}
                    <strong>{hero?.fatherName ?? "Vijay Kumar"}</strong>
                  </p>
                </div>
              </div>
              <p className="font-novel-prose text-[11px] sm:text-xs leading-relaxed opacity-95">
                {hero?.bio}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {hero?.signatureGear.map((gear, gi) => (
                  <span
                    key={gi}
                    className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono-dossier border ${
                      nightMode
                        ? "bg-slate-900 border-purple-500/40 text-purple-200"
                        : "bg-purple-50 border-purple-300 text-purple-900"
                    }`}
                  >
                    {gear}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] flex items-center gap-3 p-2">
              <img
                src="/images/comic-ch1-workshop.jpg"
                alt="Master watchmaker Vijay Kumar & Ayush Kumar Patel at their Ahmedabad bench"
                className="w-24 sm:w-28 h-16 sm:h-20 rounded-lg object-cover shrink-0 border border-slate-600"
              />
              <div className="text-[10.5px] sm:text-xs font-forensic-hud text-slate-200 leading-snug">
                <div className="text-amber-300 font-bold uppercase text-[9.5px] mb-0.5">
                  Vijay Kumar&apos;s Rule
                </div>
                “People panic and tell lies. Mechanical gears only tell the
                truth.”
              </div>
            </div>
          </div>

          <div className="text-[10px] font-typewriter opacity-65">
            Specialty: {hero?.specialty ?? "Mechanical Timing & Ciphers"}
          </div>
        </div>
      );
    }

    if (page.kind === "alliesList") {
      const group = data.supportingCast?.slice(page.start, page.end) ?? [];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Mumbai &amp; Geneva Backstory</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2">
            <h2 className="font-chapter-heading font-bold text-lg sm:text-xl">
              {page.start === 0
                ? "Family, Partners & Ghosts"
                : "Interpol & Audit Allies"}
            </h2>
            {group.map((person) => (
              <div
                key={person.id}
                className={`rounded-xl border p-2.5 sm:p-3 flex items-start gap-3 ${
                  nightMode
                    ? "bg-[#161a24]/90 border-slate-700/80"
                    : "bg-white/92 border-stone-300"
                }`}
              >
                <SuspectAvatar id={person.id} name={person.name} />
                <div className="min-w-0">
                  <div className="font-chapter-heading text-sm sm:text-base font-bold leading-tight">
                    {person.name}
                  </div>
                  <div
                    className={`font-forensic-hud text-[9.5px] font-semibold uppercase tracking-wider mt-0.5 ${
                      nightMode ? "text-amber-300" : "text-purple-700"
                    }`}
                  >
                    {person.relation}
                  </div>
                  <p className="font-novel-prose text-[11px] sm:text-xs leading-snug opacity-90 mt-1">
                    {person.backstory}
                  </p>
                </div>
              </div>
            ))}
            {page.showStakes && (
              <div className="space-y-2">
                <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] h-24 sm:h-28">
                  <img
                    src="/images/comic-ch4-chase.jpg"
                    alt="Lake Geneva storm pursuit"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-1.5 left-2.5 right-2.5 text-[10px] font-forensic-hud text-slate-100 flex items-center justify-between">
                    <span className="text-amber-300 font-bold uppercase">Geneva Midnight Pursuit</span>
                    <span className="opacity-80">Case File 007-M</span>
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-2.5 text-[11px] leading-snug ${
                    nightMode
                      ? "bg-purple-950/35 border-purple-500/40 text-slate-200"
                      : "bg-purple-50 border-purple-300 text-stone-800"
                  }`}
                >
                  <strong className={nightMode ? "text-purple-300" : "text-purple-800"}>
                    Why Midnight Matters:
                  </strong>{" "}
                  Three years after Kabir Verma was framed in Mumbai by Vikram
                  Malhotra, Box 09 opens for the first time tonight—bringing
                  allies and traitors under one stormy roof.
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (page.kind === "caseOverview") {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Forensic Architecture</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-3">
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-forensic-hud uppercase ${
                nightMode ? "text-amber-300" : "text-amber-800"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Meridian Fortress Overview
            </div>
            <h2 className="font-cipher-tech font-bold text-2xl sm:text-3xl uppercase">
              How Can A Sealed Vault Be Emptied?
            </h2>
            <p className="font-novel-prose text-xs sm:text-sm leading-relaxed opacity-90">
              Carved 120 meters beneath freezing Lake Geneva, solid granite stops
              all tunnels, and twenty crimson sensors guard every millimeter of
              the doorway. Study Ayush&apos;s interactive blueprints on the
              opposite page before Chapter One begins.
            </p>
            <div
              className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                nightMode
                  ? "bg-[#161a24]/90 border-slate-700/80"
                  : "bg-white/95 border-stone-300 shadow-sm"
              }`}
            >
              <div
                className={`font-typewriter text-[11px] uppercase ${
                  nightMode ? "text-purple-400" : "text-purple-700"
                }`}
              >
                Key Clues to Watch For
              </div>
              <p>• <strong>1,600.0 g Precision Scale:</strong> Exact counterweight swap inside Box 09.</p>
              <p>• <strong>68°C Espresso &amp; Date Wheel:</strong> Disproves Ashish&apos;s timeline to the minute.</p>
              <p>• <strong>Geneva Courtyard Fountain:</strong> Municipal water log exposes fake video feed.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playSceneAudio("diagrams")}
            className={`self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-forensic-hud font-semibold transition cursor-pointer ${
              nightMode
                ? "bg-purple-600/25 border border-purple-500/45 text-purple-200 hover:bg-purple-600/45"
                : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Vault Sonar Scan Audio
          </button>
        </div>
      );
    }

    if (page.kind === "caseVisuals") {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Case Diagrams Console</span>
            <span>Page {pgStr}</span>
          </div>
          <div className="flex-1 min-h-0 flex flex-col justify-center">
            <CaseVisualizations nightMode={nightMode} embedded />
          </div>
        </div>
      );
    }

    if (page.kind === "chapterHeroComic") {
      const ch = data.chapters[page.chIndex];
      const plate = CHAPTER_PLATES[ch.number];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider">
            <span className={nightMode ? "text-amber-300 font-semibold" : "text-amber-800 font-bold"}>
              Chapter 0{ch.number}
            </span>
            <button
              type="button"
              onClick={() => playSceneAudio(plate.sceneId)}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-forensic-hud font-semibold transition cursor-pointer ${
                nightMode
                  ? "bg-purple-600/25 border border-purple-500/45 text-purple-200 hover:bg-purple-600/45"
                  : "bg-purple-100 border border-purple-300 text-purple-800 hover:bg-purple-200"
              }`}
            >
              <Volume2 className="w-3 h-3" />
              {SCENE_AUDIO_LABELS[plate.sceneId]}
            </button>
            <span className="opacity-75">Page {pgStr}</span>
          </div>

          <div>
            <h2 className="font-chapter-heading font-bold text-2xl sm:text-3xl leading-tight">
              {ch.title}
            </h2>
            <blockquote
              className={`font-epigraph italic text-sm sm:text-base mt-1 ${
                nightMode ? "text-amber-200/90" : "text-purple-800"
              }`}
            >
              “{ch.gapQuote}”
            </blockquote>
          </div>

          <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] flex flex-col">
            <img
              src={plate.comicSrc}
              alt={`Chapter ${ch.number} graphic panel: ${ch.title}`}
              className="w-full flex-1 min-h-0 object-cover"
            />
            <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
            <div className="absolute top-2.5 left-2.5 px-3 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-xs sm:text-sm tracking-wider -rotate-2 shadow-lg">
              {plate.comicSfx}
            </div>
            <div className="shrink-0 bg-[#0d1018]/95 border-t border-slate-700 px-3 py-2 text-xs font-forensic-hud text-slate-100">
              {plate.comicCaption}
            </div>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterProse") {
      const ch = data.chapters[page.chIndex];
      const plate = CHAPTER_PLATES[ch.number];
      const galleryPool = [
        plate.imageSrc,
        plate.midComicSrc,
        ch.number === 1
          ? "/images/comic-ch1-workshop.jpg"
          : ch.number === 3
          ? "/images/comic-ch3-dive.jpg"
          : ch.number === 4
          ? "/images/comic-ch4-chase.jpg"
          : ch.number === 5
          ? "/images/comic-ch1-watch.jpg"
          : plate.comicSrc,
        "/images/suspect-ashish.jpg",
      ];
      const featuredImg = galleryPool[page.pageNo % galleryPool.length];
      const featuredTag =
        page.pageNo % 2 === 0
          ? `${plate.plateTitle} • Evidence Frame`
          : `Ch.0${ch.number} • Scene Visual`;

      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>
              Chapter 0{ch.number} • {ch.title}
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-hidden">
            {/* Generous Framed Scene Illustration scaled by viewport height */}
            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] shrink-0 h-[clamp(76px,22dvh,195px)]">
              <img
                src={featuredImg}
                alt={featuredTag}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 comic-halftone pointer-events-none opacity-35" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-1.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-forensic-hud text-slate-100">
                <span className="font-bold text-amber-300 uppercase tracking-wider truncate">
                  {featuredTag}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-purple-600/90 text-[9px] text-white font-semibold shrink-0">
                  Case Exhibit
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center space-y-2 font-novel-prose text-[11.5px] sm:text-[13px] lg:text-[14px] leading-[1.52] sm:leading-[1.64]">
              {page.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={
                    page.isOpening && i === 0
                      ? `border-l-4 ${
                          nightMode
                            ? "border-purple-500 bg-slate-800/45"
                            : "border-purple-700 bg-white/75"
                        } pl-2.5 py-1.5 rounded-r-lg first-letter:float-left first-letter:text-2xl sm:first-letter:text-3xl first-letter:font-bold ${
                          nightMode
                            ? "first-letter:text-purple-400"
                            : "first-letter:text-purple-700"
                        } first-letter:pr-2 first-letter:leading-[0.86]`
                      : ""
                  }
                >
                  {p}
                </p>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-typewriter opacity-60 pt-1 border-t border-current/10">
            <span>Midnight at Meridian</span>
            <span>Click page to turn</span>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterPlate") {
      const ch = data.chapters[page.chIndex];
      const plate = CHAPTER_PLATES[ch.number];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Forensic Scene Plate</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <InteractiveBookPlate
              imageSrc={plate.imageSrc}
              plateNumber={plate.plateTitle}
              caption={plate.caption}
              hotspots={plate.hotspots}
              nightMode={nightMode}
              compact
            />
          </div>

          <p className="font-epigraph italic text-xs sm:text-sm opacity-85 text-center">
            {plate.caption}
          </p>
        </div>
      );
    }

    if (page.kind === "chapterMidComic") {
      const ch = data.chapters[page.chIndex];
      const plate = CHAPTER_PLATES[ch.number];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-forensic-hud uppercase tracking-wider opacity-85">
            <span className={nightMode ? "text-amber-300 font-bold" : "text-amber-800 font-bold"}>
              Chapter 0{ch.number} • Climax Scene
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] flex flex-col">
            <img
              src={plate.midComicSrc}
              alt={`Chapter ${ch.number} climax panel: ${plate.midComicCaption}`}
              className="w-full flex-1 min-h-0 object-cover"
            />
            <div className="absolute inset-0 comic-halftone pointer-events-none opacity-45" />
            <div className="absolute top-2.5 left-2.5 px-3 py-0.5 rounded bg-purple-600 text-white font-comic-sfx text-xs sm:text-sm tracking-wider -rotate-2 shadow-lg">
              {plate.midComicSfx}
            </div>
            <div className="shrink-0 bg-[#0d1018]/95 border-t border-slate-700 px-3 py-2 text-xs font-forensic-hud text-slate-100">
              {plate.midComicCaption}
            </div>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterVocab") {
      const ch = data.chapters[page.chIndex];
      const plate = CHAPTER_PLATES[ch.number];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>Chapter 0{ch.number} • Case Notes</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
            {/* Framed Scene Recap Artwork */}
            <div className="relative rounded-xl overflow-hidden comic-panel-frame bg-[#080a10] shrink-0 h-[clamp(72px,18dvh,165px)]">
              <img
                src={ch.number === 4 ? "/images/comic-ch4-chase.jpg" : plate.imageSrc}
                alt={`Chapter ${ch.number} key scene`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-1.5 left-2.5 right-2.5 text-[10px] sm:text-[11px] font-epigraph italic text-amber-200 truncate">
                “{ch.gapQuote}”
              </div>
            </div>

            <div
              className={`rounded-2xl border p-2.5 sm:p-3.5 ${
                nightMode
                  ? "bg-[#161a24]/92 border-slate-700/80"
                  : "bg-white/95 border-stone-300"
              }`}
            >
              <div
                className={`flex items-center gap-1.5 font-forensic-hud text-[11px] font-bold uppercase tracking-wider mb-2 ${
                  nightMode ? "text-purple-400" : "text-purple-700"
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${nightMode ? "text-amber-400" : "text-amber-700"}`} />
                Easy English Vocabulary Helper
              </div>
              <ul className="space-y-1.5 text-[11px] sm:text-xs leading-snug">
                {ch.vocab.map((v, i) => (
                  <li
                    key={i}
                    className={`p-2 rounded-xl border ${
                      nightMode
                        ? "bg-slate-900/80 border-slate-700/70"
                        : "bg-stone-50 border-stone-200"
                    }`}
                  >
                    <strong className={nightMode ? "text-amber-300" : "text-purple-800"}>
                      {v.word}:
                    </strong>{" "}
                    {v.meaning}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="text-right text-[10px] font-typewriter opacity-60">
            End of Chapter 0{ch.number}
          </div>
        </div>
      );
    }

    if (page.kind === "solverLeft") {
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

    if (page.kind === "solverRight") {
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

    if (page.kind === "workbookLeft") {
      return (
        <div className="relative z-10 h-full">
          <HandwritingPracticePad
            lessons={data.craftLessons}
            sheets={data.handwritingSheets}
            side="left"
            nightMode={nightMode}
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
          nightMode={nightMode}
        />
      </div>
    );
  };

  const currentSpread = spreads[visibleSpreadIdx];
  const leftSpread = spreads[leftDisplayIdx];
  const rightSpread = spreads[rightDisplayIdx];
  const progressPct = Math.round((visibleSpreadIdx / backCoverIdx) * 100);

  const shellOffsetClass =
    allowPortrait && isSmallPortrait
      ? "translate-x-0"
      : visibleSpreadIdx === 0
      ? "-translate-x-1/4"
      : visibleSpreadIdx === backCoverIdx
      ? "translate-x-1/4"
      : "translate-x-0";

  const showLeftSlot = leftSpread.left.kind !== "empty";
  const showRightSlot = rightSpread.right.kind !== "empty";

  return (
    <div
      className={`h-[100dvh] w-full flex flex-col overflow-hidden transition-colors duration-300 ${
        nightMode ? "desk-cloth-bg text-slate-100" : "desk-light-bg text-stone-900"
      }`}
    >
      {/* SMALL-DEVICE PORTRAIT ROTATE GATE */}
      {isSmallPortrait && !allowPortrait && (
        <div className="fixed inset-0 z-[100] bg-[#090b10]/97 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xs w-full rounded-2xl border border-slate-700 bg-[#121622] p-7 shadow-2xl">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/45 flex items-center justify-center mb-5">
              <Smartphone className="w-8 h-8 text-purple-300 animate-pulse -rotate-90" />
            </div>
            <div className="inline-flex items-center gap-1.5 font-typewriter text-xs text-amber-300 uppercase tracking-wider mb-2">
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
              Rotate Device First
            </div>
            <h2 className="font-cover-title font-bold text-xl text-white mb-2">
              Turn Your Phone Sideways
            </h2>
            <p className="font-novel-prose text-xs text-slate-300 leading-relaxed mb-5">
              <strong>Midnight at Meridian</strong> opens as a real hardcover 3D
              book. Rotate to landscape mode, then tap any page, swipe, or use
              the arrows to read!
            </p>
            <button
              type="button"
              onClick={() => setAllowPortrait(true)}
              className="w-full py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/50 text-purple-200 text-xs font-forensic-hud font-semibold transition cursor-pointer"
            >
              Continue in Portrait Anyway
            </button>
          </div>
        </div>
      )}

      {/* SLIM UTILITY TOP BAR (NO BUTTON NAVBAR) */}
      <header
        className={`shrink-0 z-40 px-3 sm:px-6 py-1.5 backdrop-blur-lg border-b relative transition-colors duration-300 ${
          nightMode
            ? "bg-[#0c0f17]/92 border-slate-800 text-slate-100"
            : "bg-[#f8f5ee]/92 border-stone-300 text-stone-900"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className={`w-4 h-4 shrink-0 ${nightMode ? "text-purple-400" : "text-purple-700"}`} />
            <span className="font-cover-title font-bold text-xs sm:text-sm tracking-wider truncate">
              Midnight at Meridian
            </span>
            <span
              className={`hidden sm:inline-block font-forensic-hud text-[11px] border-l pl-2.5 truncate ${
                nightMode
                  ? "text-amber-300/90 border-slate-700"
                  : "text-purple-700 border-stone-300 font-medium"
              }`}
            >
              {currentSpread.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPageSfxOn((s) => !s)}
              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-forensic-hud border transition cursor-pointer ${
                pageSfxOn
                  ? nightMode
                    ? "bg-slate-800/90 border-slate-600 text-slate-200"
                    : "bg-white border-stone-300 text-stone-800"
                  : nightMode
                  ? "bg-slate-900 border-slate-800 text-slate-500"
                  : "bg-stone-200 border-stone-300 text-stone-400"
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
                  ? nightMode
                    ? "bg-slate-800 border-purple-500/60 text-purple-200"
                    : "bg-purple-100 border-purple-400 text-purple-900 font-semibold"
                  : nightMode
                  ? "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                  : "bg-white border-stone-300 text-stone-700 hover:border-stone-500"
              }`}
            >
              {ambienceOn ? (
                <>
                  <Volume2 className={`w-3 h-3 ${nightMode ? "text-purple-400" : "text-purple-700"}`} />
                  <span className="hidden sm:inline">
                    {SCENE_AUDIO_LABELS[activeScene]}
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3 h-3 opacity-70" />
                  <span className="hidden sm:inline">Audio Off</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNightMode((n) => !n)}
              aria-label={
                nightMode ? "Switch to Dossier Light Mode" : "Switch to Noir Dark Mode"
              }
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-forensic-hud border transition cursor-pointer ${
                nightMode
                  ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                  : "bg-white border-stone-300 text-stone-800 hover:border-purple-500 shadow-xs"
              }`}
            >
              {nightMode ? (
                <>
                  <Sun className="w-3 h-3 text-amber-300" />
                  <span className="hidden md:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-purple-700" />
                  <span className="hidden md:inline">Dark Mode</span>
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

        {/* Hairline Progress Ribbon */}
        <div className={`absolute bottom-0 left-0 right-0 h-[2px] ${nightMode ? "bg-slate-900" : "bg-stone-300"}`}>
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-purple-400 to-amber-500 transition-all duration-500"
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
          {/* Left Page-Turn Arrow */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx - 1)}
            disabled={visibleSpreadIdx === 0}
            aria-label="Previous page"
            className={`flex shrink-0 w-8 h-12 sm:w-10 sm:h-14 items-center justify-center rounded-xl border transition shadow-lg cursor-pointer z-30 disabled:opacity-20 disabled:pointer-events-none ${
              nightMode
                ? "bg-slate-900/90 border-slate-700 text-slate-200 hover:bg-purple-600 hover:border-purple-500 hover:text-white"
                : "bg-white/95 border-stone-300 text-stone-800 hover:bg-purple-600 hover:border-purple-600 hover:text-white"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 3D Perspective Book Container */}
          <div className="book-stage relative flex-1 h-full min-h-0">
            <div
              className={`book-3d-shell relative w-full h-full transition-transform duration-[820ms] ease-[cubic-bezier(0.45,0.05,0.25,1)] ${shellOffsetClass}`}
            >
              <div
                className={`relative w-full h-full grid ${
                  allowPortrait && isSmallPortrait
                    ? showLeftSlot && showRightSlot
                      ? "grid-cols-1 grid-rows-2"
                      : "grid-cols-1 grid-rows-1"
                    : "grid-cols-2"
                }`}
              >
                {/* LEFT HALF / CLOSED BACK COVER */}
                <div
                  onClick={(e) => {
                    if (!showLeftSlot || isInteractiveTarget(e.target)) return;
                    goToSpread(visibleSpreadIdx - 1);
                  }}
                  title={showLeftSlot ? "Click page to turn back" : undefined}
                  className={`relative h-full overflow-hidden transition-opacity duration-300 ${
                    !showLeftSlot
                      ? allowPortrait && isSmallPortrait
                        ? "hidden"
                        : "opacity-0 pointer-events-none"
                      : allowPortrait && isSmallPortrait
                      ? "rounded-t-2xl border-2 border-b"
                      : leftSpread.left.kind === "backCover"
                      ? "rounded-2xl border-2 border-slate-600/80 shadow-[0_24px_75px_rgba(0,0,0,0.92)] cursor-pointer"
                      : nightMode
                      ? "rounded-l-2xl border-2 border-r cursor-pointer book-edge-left-dark"
                      : "rounded-l-2xl border-2 border-r cursor-pointer book-edge-left"
                  } p-3.5 sm:p-5 lg:p-6 ${
                    leftSpread.left.kind === "backCover"
                      ? "bg-[#0e111a] text-slate-100"
                      : nightMode
                      ? "border-slate-700/75 border-r-slate-800 book-spine-left-dark text-slate-100"
                      : "border-stone-300 border-r-stone-300 book-spine-left text-stone-900"
                  }`}
                >
                  {showLeftSlot && (
                    <>
                      <PageBackdrop
                        src={leftSpread.left.bg}
                        nightMode={nightMode}
                        cover={leftSpread.left.kind === "backCover"}
                      />
                      {renderPage(leftSpread.left)}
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
                      ? rightSpread.right.kind === "frontCover"
                        ? "Click cover to open book"
                        : "Click page to turn forward"
                      : undefined
                  }
                  className={`relative h-full overflow-hidden transition-opacity duration-300 ${
                    !showRightSlot
                      ? allowPortrait && isSmallPortrait
                        ? "hidden"
                        : "opacity-0 pointer-events-none"
                      : allowPortrait && isSmallPortrait
                      ? "rounded-b-2xl border-2 border-t-0"
                      : rightSpread.right.kind === "frontCover"
                      ? "rounded-2xl border-2 border-slate-600/80 shadow-[0_24px_75px_rgba(0,0,0,0.92)] cursor-pointer"
                      : nightMode
                      ? "rounded-r-2xl border-2 border-l-0 cursor-pointer book-edge-right-dark"
                      : "rounded-r-2xl border-2 border-l-0 cursor-pointer book-edge-right"
                  } p-3.5 sm:p-5 lg:p-6 ${
                    rightSpread.right.kind === "frontCover"
                      ? "bg-[#0e111a] text-slate-100"
                      : nightMode
                      ? "border-slate-700/75 book-spine-right-dark text-slate-100"
                      : "border-stone-300 book-spine-right text-stone-900"
                  }`}
                >
                  {showRightSlot && (
                    <>
                      <PageBackdrop
                        src={rightSpread.right.bg}
                        nightMode={nightMode}
                        cover={rightSpread.right.kind === "frontCover"}
                      />
                      {renderPage(rightSpread.right)}
                    </>
                  )}
                </div>

                {/* Center Spine Crease (only when open) */}
                {!(allowPortrait && isSmallPortrait) &&
                  showLeftSlot &&
                  showRightSlot && (
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/45 via-black/80 to-black/45 opacity-70 z-10" />
                  )}
              </div>

              {/* 3D ANIMATED TURNING PAGE LEAF */}
              {flip && !(allowPortrait && isSmallPortrait) && (
                <div
                  className="pointer-events-none absolute inset-0 z-30"
                  style={{
                    transform: "translateZ(8px)",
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
                    {(() => {
                      const frontPage =
                        flip.dir === "next"
                          ? spreads[flip.from].right
                          : spreads[flip.from].left;
                      const isFrontCoverFace =
                        frontPage.kind === "frontCover" ||
                        frontPage.kind === "backCover";
                      return (
                        <div
                          className={`flip-face-front absolute inset-0 overflow-hidden p-3.5 sm:p-5 lg:p-6 border-2 ${
                            flip.dir === "next"
                              ? flip.from === 0
                                ? "rounded-2xl"
                                : "rounded-r-2xl"
                              : flip.from === backCoverIdx
                              ? "rounded-2xl"
                              : "rounded-l-2xl"
                          } ${
                            isFrontCoverFace
                              ? "border-slate-600/80 bg-[#0e111a] text-slate-100"
                              : nightMode
                              ? "border-slate-700/80 bg-[#11141d] text-slate-100"
                              : "border-stone-300 bg-[#faf7f2] text-stone-900"
                          }`}
                        >
                          <PageBackdrop
                            src={frontPage.bg}
                            nightMode={nightMode}
                            cover={isFrontCoverFace}
                          />
                          {renderPage(frontPage)}
                          <div className="flip-dynamic-shade absolute inset-0 bg-gradient-to-l from-black/30 via-transparent to-black/45 pointer-events-none z-20" />
                        </div>
                      );
                    })()}

                    {/* Back face of the turning leaf (incoming opposite page) */}
                    {(() => {
                      const backPage =
                        flip.dir === "next"
                          ? spreads[flip.to].left
                          : spreads[flip.to].right;
                      const isBackCoverFace =
                        backPage.kind === "frontCover" ||
                        backPage.kind === "backCover";
                      return (
                        <div
                          className={`flip-face-back absolute inset-0 overflow-hidden p-3.5 sm:p-5 lg:p-6 border-2 ${
                            flip.dir === "next"
                              ? flip.to === backCoverIdx
                                ? "rounded-2xl"
                                : "rounded-l-2xl"
                              : flip.to === 0
                              ? "rounded-2xl"
                              : "rounded-r-2xl"
                          } ${
                            isBackCoverFace
                              ? "border-slate-600/80 bg-[#0e111a] text-slate-100"
                              : nightMode
                              ? "border-slate-700/80 bg-[#11141d] text-slate-100"
                              : "border-stone-300 bg-[#faf7f2] text-stone-900"
                          }`}
                        >
                          <PageBackdrop
                            src={backPage.bg}
                            nightMode={nightMode}
                            cover={isBackCoverFace}
                          />
                          {renderPage(backPage)}
                          <div className="flip-dynamic-shade absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/45 pointer-events-none z-20" />
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Page-Turn Arrow */}
          <button
            type="button"
            onClick={() => goToSpread(visibleSpreadIdx + 1)}
            disabled={visibleSpreadIdx === backCoverIdx}
            aria-label="Next page"
            className={`flex shrink-0 w-8 h-12 sm:w-10 sm:h-14 items-center justify-center rounded-xl border transition shadow-lg cursor-pointer z-20 disabled:opacity-20 disabled:pointer-events-none ${
              nightMode
                ? "bg-slate-900/90 border-slate-700 text-slate-200 hover:bg-purple-600 hover:border-purple-500 hover:text-white"
                : "bg-white/95 border-stone-300 text-stone-800 hover:bg-purple-600 hover:border-purple-600 hover:text-white"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Subtle Desk Interaction Status */}
        <div
          className={`shrink-0 text-center pt-1.5 text-[10px] sm:text-[11px] font-forensic-hud ${
            nightMode ? "text-amber-100/75" : "text-stone-100/90 drop-shadow"
          }`}
        >
          {visibleSpreadIdx === 0
            ? "Click cover, swipe, or press Next to open book"
            : visibleSpreadIdx === backCoverIdx
            ? "Closed Back Cover • Click cover or Prev to reopen"
            : `${currentSpread.label} • Spread ${visibleSpreadIdx} of ${
                backCoverIdx - 1
              } • Click page, swipe, or use arrows`}
        </div>
      </main>

      {/* 3D Porcelain 68°C Espresso Coffee Cup Resting on Wood Desk */}
      <DeskCoffeeCup3D nightMode={nightMode} />
    </div>
  );
}
