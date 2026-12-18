"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Library,
  Monitor,
  Moon,
  RotateCcw,
  RotateCw,
  Smartphone,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useThemePreference } from "@/lib/useThemePreference";
import InteractiveBookPlate from "./InteractiveBookPlate";
import CaseSolverLab from "./CaseSolverLab";
import DeskCoffeeCup3D from "./DeskCoffeeCup3D";
import {
  SCENE_AUDIO_LABELS,
  suspenseAudio,
  type StorySceneId,
} from "@/lib/suspenseAudio";
import type { ChapterPlateConfig, StoryData } from "@/types/book";
import { MIDNIGHT_CHAPTER_PLATES } from "@/data/books/midnight-at-meridian/plates";

export type { ChapterPlateConfig, StoryData };

type BookPageDef =
  | { kind: "empty"; bg: string; cover?: boolean }
  | { kind: "frontCover"; bg: string; cover: true }
  | { kind: "backCover"; bg: string; cover: true }
  | { kind: "titleEpigraph"; bg: string; pageNo: number }
  | { kind: "prologueColdOpen"; bg: string; pageNo: number }
  | { kind: "chapterHeroComic"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterProse"; bg: string; pageNo: number; chIndex: number; paragraphs: string[]; isOpening: boolean }
  | { kind: "chapterPlate"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterMidComic"; bg: string; pageNo: number; chIndex: number }
  | { kind: "chapterActionComic"; bg: string; pageNo: number; chIndex: number; src: string; sfx: string; caption: string; heading: string }
  | { kind: "chapterClosing"; bg: string; pageNo: number; chIndex: number }
  | { kind: "solverLeft"; bg: string; pageNo: number }
  | { kind: "solverRight"; bg: string; pageNo: number };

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

function buildBookSpreads(
  data: StoryData,
  platesMap: Record<number, ChapterPlateConfig>,
  coverImage: string,
  backCoverImage: string
): BookSpreadDef[] {
  const spreads: BookSpreadDef[] = [];
  let pageCounter = 1;
  const nextPageNo = () => pageCounter++;

  // 0: Closed Front Cover
  spreads.push({
    id: "front-cover",
    label: "Front Cover",
    scene: "cover",
    left: { kind: "empty", bg: coverImage, cover: true },
    right: { kind: "frontCover", bg: coverImage, cover: true },
  });

  // 1: Half-Title Epigraph & Cold-Open Prologue (zero character spoilers)
  spreads.push({
    id: "prologue",
    label: "Prologue • 11:42 PM",
    scene: "brief",
    left: { kind: "titleEpigraph", bg: "/images/plate-vault.jpg", pageNo: nextPageNo() },
    right: { kind: "prologueColdOpen", bg: "/images/comic-ch1-storm.jpg", pageNo: nextPageNo() },
  });

  // Chapters 1..5 cleanly balanced into uncropped 16:9 comics, 3:4 plates & pure literary prose spreads
  data.chapters.forEach((ch, chIndex) => {
    const plate = platesMap[ch.number];
    const chunks = packParagraphChunks(ch.paragraphs, 1080);

    const chPages: BookPageDef[] = [];
    // Opening Art Page (uncropped 16:9 graphic panel)
    chPages.push({
      kind: "chapterHeroComic",
      bg: plate.comicSrc,
      pageNo: 0,
      chIndex,
    });

    // Insert prose chunks + Plate + MidComic + Action Scene (Ch.3 Dive!) + Vocab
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

    if (ch.number === 3) {
      chPages.push({
        kind: "chapterActionComic",
        bg: "/images/comic-ch3-dive.jpg",
        pageNo: 0,
        chIndex,
        src: "/images/comic-ch3-dive.jpg",
        sfx: "SUB-LEVEL • BLAST DOORS",
        caption:
          "Four-ton titanium doors slam down as liquid nitrogen floods the corridor.",
        heading: "Underground Vault Trap",
      });
    }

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

    // Guarantee even count for crisp Left+Right pairing by placing a clean chapter closing epigraph on odd parity
    if (chPages.length % 2 === 1) {
      chPages.push({
        kind: "chapterClosing",
        bg: plate.midComicSrc,
        pageNo: 0,
        chIndex,
      });
    } else {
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
            kind: "chapterClosing",
            bg: plate.midComicSrc,
            pageNo: 0,
            chIndex,
          }
        );
      } else {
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
              kind: "chapterClosing",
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
        ...(chPages[i + 1] ?? { kind: "chapterClosing", bg: plate.midComicSrc, chIndex }),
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
    label: "Appendix • The Geneva Cipher",
    scene: "solver",
    left: { kind: "solverLeft", bg: "/images/comic-ch3-cipher.jpg", pageNo: nextPageNo() },
    right: { kind: "solverRight", bg: "/images/plate-evidence.jpg", pageNo: nextPageNo() },
  });

  // Closing Back Cover
  spreads.push({
    id: "back-cover",
    label: "Back Cover",
    scene: "backcover",
    left: { kind: "backCover", bg: backCoverImage, cover: true },
    right: { kind: "empty", bg: backCoverImage, cover: true },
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

interface StoryExperienceProps {
  data: StoryData;
  plates?: Record<number, ChapterPlateConfig>;
  coverImage?: string;
  backCoverImage?: string;
  shelfHref?: string;
}

export default function StoryExperience({
  data,
  plates = MIDNIGHT_CHAPTER_PLATES,
  coverImage = "/images/comic-cover.jpg",
  backCoverImage = "/images/comic-ch5-jasmine.jpg",
  shelfHref = "/",
}: StoryExperienceProps) {
  const spreads = useMemo(
    () => buildBookSpreads(data, plates, coverImage, backCoverImage),
    [data, plates, coverImage, backCoverImage]
  );
  const backCoverIdx = spreads.length - 1;

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const {
    preference: themePref,
    isDark: nightMode,
    clockLabel,
    cycleThemePreference,
  } = useThemePreference();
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-amber-400/40 text-amber-200 text-[10px] sm:text-xs font-mono-dossier tracking-wider uppercase backdrop-blur-sm">
              CASE FILE 007-M • HARDCOVER EDITION
            </span>
            <span className="px-2.5 py-0.5 rounded border border-purple-400/45 bg-slate-950/80 text-purple-200 font-mono-dossier text-[10px] tracking-widest uppercase">
              NOIR FICTION
            </span>
          </div>

          <div className="relative z-10 pl-2 my-auto text-center sm:text-left">
            <p className="font-epigraph italic text-sm sm:text-lg text-amber-300 mb-1">
              Geneva • Mumbai
            </p>
            <h1 className="font-cover-title font-bold text-[clamp(1.65rem,3.3vw,3.3rem)] text-white leading-[1.06] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
              {data.meta.title}
            </h1>
            <p className="font-typewriter text-xs sm:text-sm tracking-widest uppercase text-slate-200 mt-2">
              {data.meta.subtitle}
            </p>
            <div className="mt-4 max-w-md mx-auto sm:mx-0 rounded-xl bg-[#0e111a]/82 backdrop-blur-md border border-slate-700/80 p-3.5 text-left">
              <p className="font-epigraph italic text-xs sm:text-sm text-slate-200 leading-relaxed">
                “One hundred and twenty meters beneath black alpine water, a
                titanium vault stayed sealed—yet blood still stained the marble
                outside.”
              </p>
            </div>
          </div>

          <div className="relative z-10 pl-2 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-700/60">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-forensic-hud font-semibold text-xs sm:text-sm shadow-xl">
              <BookOpen className="w-4 h-4" />
              <span>Open Novel →</span>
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
              Storm Ambience
            </button>
          </div>
        </div>
      );
    }

    if (page.kind === "backCover") {
      return (
        <div className="relative h-full w-full flex flex-col justify-between p-5 sm:p-7 select-none">
          {/* Hardcover Cloth Double-Foil Trim & Right Spine Groove */}
          <div className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-xl border border-amber-400/25 shadow-[inset_0_0_24px_rgba(147,51,234,0.18)]" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-5 sm:w-6 bg-gradient-to-l from-black/85 via-slate-900/75 to-transparent border-l border-amber-400/25" />

          <div className="relative z-10 pr-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/85 border border-purple-500/50 text-amber-300 font-mono-dossier text-[9.5px] sm:text-[11px] tracking-widest uppercase">
              <Sparkles className="w-3 h-3 text-purple-400" />
              Hardcover Edition • Book I
            </span>
            <span className="px-2.5 py-0.5 rounded border border-amber-400/40 bg-slate-950/85 text-amber-200 font-mono-dossier text-[10px] tracking-widest uppercase">
              CRIME • SUSPENSE
            </span>
          </div>

          <div className="relative z-10 pr-3 my-auto space-y-2.5 sm:space-y-3">
            <div>
              <div className="font-typewriter text-[10px] sm:text-xs uppercase tracking-[0.2em] text-purple-300 mb-0.5">
                Back Cover Synopsis
              </div>
              <h2 className="font-cover-title font-bold text-2xl sm:text-3xl lg:text-4xl text-white leading-tight drop-shadow-lg">
                Steel Never Rehearses
              </h2>
              <p className="font-epigraph italic text-sm sm:text-lg text-amber-200 mt-0.5">
                “My charter flies to Mumbai at noon. Do not keep your partner waiting.”
              </p>
            </div>

            <div className="rounded-xl bg-[#0d1019]/90 backdrop-blur-md border border-slate-700/85 p-3 sm:p-3.5 space-y-2 shadow-xl">
              <p className="font-novel-prose text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                Beneath stormy Lake Geneva, an investigator raised at an
                Ahmedabad watch bench and a royal envoy trained in art forensics
                walk into a locked granite bunker where a courier lies dead and
                forty million in Golconda diamonds have vanished without breaking
                a single beam. When the truth unravels, the trail points far
                past Switzerland—straight back to Mumbai.
              </p>
              <div className="pt-2 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-[9.5px] sm:text-[10px] font-mono-dossier text-slate-300">
                <span>Meridian Crime Press • Geneva / Mumbai</span>
                <span className="px-2 py-0.5 rounded border border-amber-400/40 bg-purple-950/70 text-amber-200">
                  SUSPENSE • DRAMA • MYSTERY
                </span>
              </div>
            </div>

            {/* Publisher Barcode & Collectors Spine Stamp */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white/95 text-slate-900 px-3 py-2 border border-stone-300 shadow-md">
              <div className="min-w-0">
                <div className="font-mono-dossier text-[9px] font-bold uppercase tracking-wider text-purple-900">
                  First Hardcover Printing
                </div>
                <div className="font-mono-dossier text-[9.5px] font-bold tracking-widest text-slate-800">
                  ISBN 978-0-07-MERIDIAN-1
                </div>
              </div>
              <div className="flex items-end gap-[1.5px] h-7 shrink-0" aria-hidden="true">
                {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2, 1].map(
                  (w, bi) => (
                    <span
                      key={bi}
                      className="bg-slate-900 inline-block h-full"
                      style={{ width: `${w * 1.3}px` }}
                    />
                  )
                )}
              </div>
            </div>
          </div>

          <div className="relative z-10 pr-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-700/60">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSpread(backCoverIdx - 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-slate-100 text-xs font-forensic-hud transition cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-purple-400" />
              Reopen Inside
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSceneAudio("backcover");
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-slate-200 text-xs font-forensic-hud transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                Outro Audio
              </button>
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
    }

    const pgStr = String(page.pageNo).padStart(2, "0");

    if (page.kind === "titleEpigraph") {
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>{data.meta.subtitle}</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-center space-y-5 px-1 sm:px-3">
            <div className="space-y-1.5">
              <div className="font-mono-dossier text-[10px] uppercase tracking-[0.22em] opacity-65">
                A Crime &amp; Suspense Novel
              </div>
              <h2 className="font-cover-title font-bold text-2xl sm:text-3xl tracking-wide">
                {data.meta.title}
              </h2>
            </div>

            <blockquote
              className={`border-l-2 pl-4 py-1 font-epigraph italic text-sm sm:text-base leading-relaxed ${
                nightMode
                  ? "border-amber-400/60 text-slate-200"
                  : "border-purple-700/60 text-stone-800"
              }`}
            >
              “Every locked room keeps two secrets: the one sealed behind steel,
              and the one standing beside you when the lights go out.”
            </blockquote>

            <div className="pt-2 border-t border-current/15 space-y-1.5">
              <div className="font-mono-dossier text-[10px] uppercase tracking-[0.18em] opacity-65 mb-2">
                Chapters
              </div>
              {data.chapters.map((ch) => (
                <div
                  key={ch.number}
                  className="flex items-baseline justify-between gap-2 text-xs sm:text-[13px] font-novel-prose"
                >
                  <span className="truncate">
                    <span className="font-mono-dossier text-[10px] opacity-65 mr-2">
                      0{ch.number}
                    </span>
                    {ch.title}
                  </span>
                  <span className="flex-1 border-b border-dotted border-current/20" />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-typewriter opacity-65 pt-1 border-t border-current/15">
            <span>Geneva • Ahmedabad • Mumbai</span>
            <span>← Close Cover</span>
          </div>
        </div>
      );
    }

    if (page.kind === "prologueColdOpen") {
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
              Vault Ambience
            </button>
            <span className="opacity-75">Page {pgStr}</span>
          </div>

          <div
            className="flex-1 min-h-0 overflow-y-auto page-scroll pr-1 flex flex-col space-y-3.5 font-novel-prose text-[12.5px] sm:text-[14px] lg:text-[15px] leading-[1.68]"
            style={{ justifyContent: "safe center" }}
          >
            <div>
              <div className="font-mono-dossier text-[10px] uppercase tracking-[0.2em] opacity-65 mb-1">
                Prologue • 11:42 PM
              </div>
              <h3 className="font-chapter-heading text-xl sm:text-2xl font-bold">
                Beneath Black Water
              </h3>
            </div>

            <p>
              One hundred and twenty meters under Lake Geneva, winter storms do
              not rattle the granite. Inside the Meridian Sovereign Vault, the
              only sound is the low electrical hum of cryogenic cooling pipes
              and the faint sweep of twenty crimson laser beams guarding an
              unbroken doorway.
            </p>
            <p>
              At 11:42 PM—while chandeliers shimmered upstairs over charity
              champagne—no alarm tripped on the main titanium seal. Yet down in
              the service corridor, a single suppressed gunshot echoed sharply
              against wet marble, and a precision scale beneath Safe Box 09
              registered a sudden weight shift before settling back to exactly{" "}
              <span className="font-mono-dossier text-[12px]">1,600.0 g</span>.
            </p>
            <p>
              By the time the outer steel shutters dropped, someone had left
              behind warm espresso, a handful of cut glass, a silent body, and
              twelve letters scratched deep into cold lead.
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-typewriter opacity-65 pt-1 border-t border-current/15">
            <span>Turn page for Chapter One</span>
            <span>→</span>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterHeroComic") {
      const ch = data.chapters[page.chIndex];
      const plate = plates[ch.number];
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

          <div className="my-auto space-y-2">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700/80 shadow-xl bg-[#080a10]">
              <img
                src={plate.comicSrc}
                alt={`Chapter ${ch.number} scene: ${ch.title}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/40 text-amber-200 font-mono-dossier text-[10px] tracking-widest uppercase shadow-md backdrop-blur-sm">
                {plate.comicSfx}
              </div>
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-forensic-hud ${
                nightMode
                  ? "bg-[#161a24]/92 border-slate-700 text-slate-100"
                  : "bg-white/95 border-stone-300 text-stone-800"
              }`}
            >
              {plate.comicCaption}
            </div>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterActionComic") {
      const ch = data.chapters[page.chIndex];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-forensic-hud uppercase tracking-wider opacity-85">
            <span className={nightMode ? "text-amber-300 font-bold" : "text-amber-800 font-bold"}>
              Chapter 0{ch.number} • {page.heading}
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div className="my-auto space-y-2">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700/80 shadow-xl bg-[#080a10]">
              <img
                src={page.src}
                alt={page.caption}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/40 text-amber-200 font-mono-dossier text-[10px] tracking-widest uppercase shadow-md backdrop-blur-sm">
                {page.sfx}
              </div>
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-forensic-hud ${
                nightMode
                  ? "bg-[#161a24]/92 border-slate-700 text-slate-100"
                  : "bg-white/95 border-stone-300 text-stone-800"
              }`}
            >
              {page.caption}
            </div>
          </div>

          <div className="text-right text-[10px] font-typewriter opacity-60">
            Midnight at Meridian
          </div>
        </div>
      );
    }

    if (page.kind === "chapterProse") {
      const ch = data.chapters[page.chIndex];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>
              Chapter 0{ch.number} • {ch.title}
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div
            className="flex-1 min-h-0 overflow-y-auto page-scroll pr-1 flex flex-col space-y-3 sm:space-y-4 font-novel-prose text-[12.5px] sm:text-[14px] lg:text-[15.5px] leading-[1.64] sm:leading-[1.78]"
            style={{ justifyContent: "safe center" }}
          >
            {page.paragraphs.map((p, i) => (
              <p
                key={i}
                className={
                  page.isOpening && i === 0
                    ? `border-l-4 ${
                        nightMode
                          ? "border-purple-500 bg-slate-800/45"
                          : "border-purple-700 bg-white/80"
                      } pl-3 py-2 rounded-r-lg first-letter:float-left first-letter:text-3xl sm:first-letter:text-4xl first-letter:font-bold ${
                        nightMode
                          ? "first-letter:text-purple-400"
                          : "first-letter:text-purple-700"
                      } first-letter:pr-2.5 first-letter:leading-[0.86]`
                    : ""
                }
              >
                {p}
              </p>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] font-typewriter opacity-60 pt-1 border-t border-current/10">
            <span>Case File 007-M</span>
            <span>Click page to turn</span>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterPlate") {
      const ch = data.chapters[page.chIndex];
      const plate = plates[ch.number];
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
      const plate = plates[ch.number];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-forensic-hud uppercase tracking-wider opacity-85">
            <span className={nightMode ? "text-amber-300 font-bold" : "text-amber-800 font-bold"}>
              Chapter 0{ch.number} • Climax Scene
            </span>
            <span>Page {pgStr}</span>
          </div>

          <div className="my-auto space-y-2">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700/80 shadow-xl bg-[#080a10]">
              <img
                src={plate.midComicSrc}
                alt={`Chapter ${ch.number} scene: ${plate.midComicCaption}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/40 text-amber-200 font-mono-dossier text-[10px] tracking-widest uppercase shadow-md backdrop-blur-sm">
                {plate.midComicSfx}
              </div>
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-forensic-hud ${
                nightMode
                  ? "bg-[#161a24]/92 border-slate-700 text-slate-100"
                  : "bg-white/95 border-stone-300 text-stone-800"
              }`}
            >
              {plate.midComicCaption}
            </div>
          </div>
        </div>
      );
    }

    if (page.kind === "chapterClosing") {
      const ch = data.chapters[page.chIndex];
      return (
        <div className="relative z-10 h-full flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-typewriter uppercase tracking-wider opacity-75">
            <span>End of Chapter 0{ch.number}</span>
            <span>Page {pgStr}</span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center px-3 sm:px-6 space-y-4">
            <div className="w-14 h-[1px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
            <div className="font-mono-dossier text-[10px] uppercase tracking-[0.22em] opacity-65">
              Chapter 0{ch.number} • {ch.title}
            </div>
            <blockquote
              className={`font-epigraph italic text-base sm:text-xl leading-relaxed max-w-md ${
                nightMode ? "text-slate-200" : "text-stone-800"
              }`}
            >
              “{ch.gapQuote}”
            </blockquote>
            <div className="w-14 h-[1px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
          </div>

          <div className="flex items-center justify-between text-[10px] font-typewriter opacity-60 pt-1 border-t border-current/10">
            <span>Case File 007-M</span>
            <span>{ch.number < data.chapters.length ? `Chapter 0${ch.number + 1} Next →` : "Appendix Next →"}</span>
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
            <Link
              href={shelfHref}
              onClick={() => suspenseAudio.stop()}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-forensic-hud font-semibold border transition shrink-0 ${
                nightMode
                  ? "bg-purple-600/25 border-purple-500/50 text-purple-200 hover:bg-purple-600/45"
                  : "bg-purple-100 border-purple-300 text-purple-900 hover:bg-purple-200"
              }`}
              title="Return to Library Bookshelf"
            >
              <Library className="w-3 h-3" />
              <span className="hidden xs:inline">Shelf</span>
            </Link>
            <BookOpen className={`w-4 h-4 shrink-0 ${nightMode ? "text-purple-400" : "text-purple-700"}`} />
            <span className="font-cover-title font-bold text-xs sm:text-sm tracking-wider truncate">
              {data.meta.title}
            </span>
            <select
              aria-label="Jump to book spread"
              value={visibleSpreadIdx}
              onChange={(e) => goToSpread(Number(e.target.value))}
              className={`max-w-[155px] sm:max-w-[240px] font-forensic-hud text-[11px] border-l pl-2.5 pr-1 py-0.5 bg-transparent truncate cursor-pointer focus:outline-none ${
                nightMode
                  ? "text-amber-300/95 border-slate-700"
                  : "text-purple-800 border-stone-300 font-semibold"
              }`}
            >
              {spreads.map((sp, sIdx) => (
                <option
                  key={sp.id}
                  value={sIdx}
                  className={
                    nightMode
                      ? "bg-[#0e111a] text-slate-100"
                      : "bg-white text-stone-900"
                  }
                >
                  {sIdx === 0
                    ? "Front Cover"
                    : sIdx === backCoverIdx
                    ? "Back Cover (Closing)"
                    : `${sIdx}. ${sp.label}`}
                </option>
              ))}
            </select>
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
              onClick={cycleThemePreference}
              title="Cycle theme: Time-Auto, Device OS, Dark, or Light"
              aria-label="Cycle theme mode: Time Auto, Device, Dark, or Light"
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-forensic-hud border transition cursor-pointer ${
                nightMode
                  ? "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                  : "bg-white border-stone-300 text-stone-800 hover:border-purple-500 shadow-xs"
              }`}
            >
              {themePref === "auto" ? (
                <>
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span className="hidden md:inline">Auto ({clockLabel})</span>
                </>
              ) : themePref === "device" ? (
                <>
                  <Monitor className="w-3 h-3 text-cyan-400" />
                  <span className="hidden md:inline">Device</span>
                </>
              ) : nightMode ? (
                <>
                  <Moon className="w-3 h-3 text-purple-300" />
                  <span className="hidden md:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3 h-3 text-amber-500" />
                  <span className="hidden md:inline">Light</span>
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
