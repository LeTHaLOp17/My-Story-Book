"use client";

import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Clock,
  Library,
  Monitor,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import type { BookCatalogEntry } from "@/types/book";
import BookInspectModal from "./BookInspectModal";
import { suspenseAudio } from "@/lib/suspenseAudio";
import { useThemePreference } from "@/lib/useThemePreference";

interface BookshelfViewProps {
  books: BookCatalogEntry[];
}

interface CompanionBookSpec {
  id: string;
  title: string;
  code: string;
  widthPx: number;
  heightPct: number;
  baseColor: string;
  accentColor: string;
  foilColor: string;
  leanDeg?: number;
  hideOnMobile?: boolean;
  hideOnTablet?: boolean;
}

const TOP_SHELF_LEFT: CompanionBookSpec[] = [
  {
    id: "t1",
    title: "Geneva Atlas",
    code: "I",
    widthPx: 34,
    heightPct: 88,
    baseColor: "#23324d",
    accentColor: "#172133",
    foilColor: "#e2c275",
  },
  {
    id: "t2",
    title: "Cipher Compendium",
    code: "II",
    widthPx: 40,
    heightPct: 92,
    baseColor: "#4a1f2d",
    accentColor: "#2e111b",
    foilColor: "#f3d58d",
  },
  {
    id: "t3",
    title: "Alpine Rail Logs",
    code: "III",
    widthPx: 28,
    heightPct: 81,
    baseColor: "#1f3a34",
    accentColor: "#122420",
    foilColor: "#d6b872",
  },
  {
    id: "t4",
    title: "Vault Blueprints",
    code: "IV",
    widthPx: 36,
    heightPct: 86,
    baseColor: "#33294a",
    accentColor: "#201930",
    foilColor: "#e8cf8e",
  },
  {
    id: "t5",
    title: "Watchmaker Notes",
    code: "V",
    widthPx: 26,
    heightPct: 77,
    baseColor: "#4d3321",
    accentColor: "#301e13",
    foilColor: "#e6c67e",
    hideOnMobile: true,
  },
];

const TOP_SHELF_RIGHT: CompanionBookSpec[] = [
  {
    id: "tr1",
    title: "Noir Anthology",
    code: "IX",
    widthPx: 34,
    heightPct: 84,
    baseColor: "#2a2d3a",
    accentColor: "#171922",
    foilColor: "#cbd5e1",
  },
  {
    id: "tr2",
    title: "Forensic Ledger",
    code: "X",
    widthPx: 38,
    heightPct: 90,
    baseColor: "#1d3847",
    accentColor: "#11232d",
    foilColor: "#e5c678",
  },
  {
    id: "tr3",
    title: "The Red Seal",
    code: "XI",
    widthPx: 30,
    heightPct: 80,
    baseColor: "#542228",
    accentColor: "#331216",
    foilColor: "#f0d38a",
    leanDeg: 9,
    hideOnMobile: true,
  },
];

const MID_SHELF_LEFT: CompanionBookSpec[] = [
  {
    id: "ml1",
    title: "Case Archive",
    code: "A1",
    widthPx: 34,
    heightPct: 85,
    baseColor: "#1e2e46",
    accentColor: "#121d2d",
    foilColor: "#d9bd79",
  },
  {
    id: "ml2",
    title: "Golconda Diamonds",
    code: "A2",
    widthPx: 38,
    heightPct: 90,
    baseColor: "#4b2333",
    accentColor: "#2f1420",
    foilColor: "#f2d694",
  },
  {
    id: "ml3",
    title: "Signal Codes",
    code: "A3",
    widthPx: 29,
    heightPct: 80,
    baseColor: "#263c33",
    accentColor: "#16261f",
    foilColor: "#dfc27e",
    hideOnMobile: true,
  },
  {
    id: "ml4",
    title: "Lake Meridian",
    code: "A4",
    widthPx: 32,
    heightPct: 84,
    baseColor: "#35264c",
    accentColor: "#211731",
    foilColor: "#ead093",
    hideOnTablet: true,
  },
];

const MID_SHELF_RIGHT: CompanionBookSpec[] = [
  {
    id: "mr1",
    title: "Night Express",
    code: "B1",
    widthPx: 34,
    heightPct: 86,
    baseColor: "#2d2642",
    accentColor: "#1b1629",
    foilColor: "#e6cb88",
  },
  {
    id: "mr2",
    title: "Swiss Cryptography",
    code: "B2",
    widthPx: 38,
    heightPct: 91,
    baseColor: "#3f261f",
    accentColor: "#261611",
    foilColor: "#e9ca81",
  },
  {
    id: "mr3",
    title: "Courier Logs",
    code: "B3",
    widthPx: 28,
    heightPct: 79,
    baseColor: "#1e3a42",
    accentColor: "#112429",
    foilColor: "#d3e4ec",
    hideOnMobile: true,
  },
  {
    id: "mr4",
    title: "Shadow Protocol",
    code: "B4",
    widthPx: 34,
    heightPct: 83,
    baseColor: "#461e2c",
    accentColor: "#2b101a",
    foilColor: "#f0d38c",
    leanDeg: 8,
    hideOnTablet: true,
  },
];

const BOTTOM_SHELF_RIGHT: CompanionBookSpec[] = [
  {
    id: "br1",
    title: "Craft of Suspense",
    code: "C1",
    widthPx: 36,
    heightPct: 88,
    baseColor: "#243447",
    accentColor: "#16212e",
    foilColor: "#e6c982",
  },
  {
    id: "br2",
    title: "Ink & Clues",
    code: "C2",
    widthPx: 30,
    heightPct: 82,
    baseColor: "#4c2d20",
    accentColor: "#301b12",
    foilColor: "#eccf8a",
  },
  {
    id: "br3",
    title: "Dossier Folio",
    code: "C3",
    widthPx: 40,
    heightPct: 91,
    baseColor: "#292240",
    accentColor: "#181326",
    foilColor: "#e4c47a",
  },
  {
    id: "br4",
    title: "Evidence Index",
    code: "C4",
    widthPx: 28,
    heightPct: 78,
    baseColor: "#1f3830",
    accentColor: "#13241e",
    foilColor: "#d9bf7e",
    hideOnMobile: true,
  },
  {
    id: "br5",
    title: "Field Notes",
    code: "C5",
    widthPx: 32,
    heightPct: 84,
    baseColor: "#3b232a",
    accentColor: "#241419",
    foilColor: "#ebd08e",
    hideOnTablet: true,
  },
];

function CompanionBook({ book }: { book: CompanionBookSpec }) {
  const responsiveVisibility = book.hideOnTablet
    ? "hidden md:flex"
    : book.hideOnMobile
      ? "hidden sm:flex"
      : "flex";

  const minWidthPx = Math.max(18, Math.round(book.widthPx * 0.62));
  const fluidVw = (book.widthPx / 9.2).toFixed(2);

  return (
    <div
      aria-hidden="true"
      className={`${responsiveVisibility} relative shrink-0 flex-col items-center justify-between rounded-t-[3px] rounded-b-[1px] border-x border-t border-black/45 shadow-[2px_0_6px_rgba(0,0,0,0.45)] select-none overflow-hidden`}
      style={{
        width: `clamp(${minWidthPx}px, ${fluidVw}vw, ${book.widthPx}px)`,
        height: `${book.heightPct}%`,
        transform: book.leanDeg ? `rotate(${book.leanDeg}deg)` : undefined,
        transformOrigin: "bottom left",
        marginLeft: book.leanDeg ? "4px" : undefined,
        background: `linear-gradient(90deg, ${book.accentColor} 0%, ${book.baseColor} 28%, ${book.baseColor} 70%, ${book.accentColor} 100%)`,
      }}
    >
      {/* Top Paper Edge Cap */}
      <div
        className="w-full h-[3px] shrink-0 border-b border-black/30"
        style={{
          background:
            "linear-gradient(90deg, #cfc5b1 0%, #ede4d2 50%, #c4b79f 100%)",
        }}
      />

      {/* Subtle Cylindrical Spine Lighting Overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.12) 24%, rgba(255,255,255,0.03) 55%, rgba(0,0,0,0.38) 100%)",
        }}
      />

      {/* Top Raised Spine Bands & Volume Number */}
      <div className="relative z-10 w-full px-1 pt-1.5 flex flex-col items-center gap-1">
        <span
          className="w-full h-[2px] rounded-full opacity-80"
          style={{ backgroundColor: book.foilColor }}
        />
        <span
          className="font-mono-dossier text-[7px] font-bold tracking-wider opacity-85"
          style={{ color: book.foilColor }}
        >
          {book.code}
        </span>
      </div>

      {/* Vertical Embossed Spine Title */}
      <div
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center font-cover-title font-semibold text-[5.5px] sm:text-[7px] tracking-[0.07em] uppercase whitespace-nowrap opacity-90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)] overflow-hidden"
        style={{
          writingMode: "vertical-rl",
          color: book.foilColor,
        }}
      >
        {book.title}
      </div>

      {/* Bottom Raised Spine Bands */}
      <div className="relative z-10 w-full px-1 pb-2 flex flex-col items-center gap-[3px]">
        <span
          className="w-full h-[1.5px] rounded-full opacity-65"
          style={{ backgroundColor: book.foilColor }}
        />
        <span
          className="w-full h-[2px] rounded-full opacity-85"
          style={{ backgroundColor: book.foilColor }}
        />
      </div>
    </div>
  );
}

function BrassBookend({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={`shrink-0 flex items-end ${
        side === "left" ? "flex-row" : "flex-row-reverse"
      }`}
    >
      <div className="w-2 sm:w-2.5 h-16 sm:h-20 md:h-24 rounded-t-sm bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 border border-amber-950/60 shadow-md" />
      <div className="w-3.5 sm:w-5 h-1.5 bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 border-t border-amber-200/50" />
    </div>
  );
}

function HorizontalBookStack() {
  const stacked = [
    {
      title: "MERIDIAN • VOL. II",
      bg: "linear-gradient(180deg, #3b1d52 0%, #241033 100%)",
      foil: "#f3d58d",
      width: "w-28 sm:w-36 md:w-44",
    },
    {
      title: "GENEVA CASE FILES",
      bg: "linear-gradient(180deg, #1f334a 0%, #122030 100%)",
      foil: "#e2c785",
      width: "w-28 sm:w-40 md:w-48",
    },
    {
      title: "CRIMINOLOGY & CIPHERS",
      bg: "linear-gradient(180deg, #4b2329 0%, #2e1418 100%)",
      foil: "#f0d38c",
      width: "w-32 sm:w-44 md:w-52",
    },
  ];

  return (
    <div aria-hidden="true" className="flex flex-col items-start justify-end shrink-0">
      {stacked.map((item) => (
        <div
          key={item.title}
          className={`${item.width} h-5 sm:h-6 md:h-7 rounded-r-sm rounded-l-[2px] border border-black/50 shadow-[0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-between px-1.5 sm:px-2.5 relative overflow-hidden`}
          style={{ background: item.bg }}
        >
          {/* Right Page Edge Notch */}
          <span
            className="absolute inset-y-[2px] right-0 w-2.5 sm:w-3 border-l border-stone-500/40"
            style={{
              background:
                "repeating-linear-gradient(180deg, #ece3d0 0px, #ece3d0 2px, #c9baa0 2px, #c9baa0 3px)",
            }}
          />
          <span
            className="w-1 h-3 sm:h-4 rounded-full opacity-80 shrink-0"
            style={{ backgroundColor: item.foil }}
          />
          <span
            className="font-cover-title text-[6.5px] sm:text-[8.5px] md:text-[9px] font-semibold tracking-[0.08em] sm:tracking-[0.12em] truncate pl-1.5 sm:pl-2 pr-3 sm:pr-4"
            style={{ color: item.foil }}
          >
            {item.title}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BookshelfView({ books }: BookshelfViewProps) {
  const router = useRouter();
  const [selectedBook, setSelectedBook] = useState<BookCatalogEntry | null>(
    null
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [placingBook, setPlacingBook] = useState(false);
  const navTimerRef = useRef<number | null>(null);

  const {
    preference: themePref,
    isDark: nightMode,
    clockLabel,
    cycleThemePreference,
  } = useThemePreference();

  useEffect(() => {
    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleInspectBook = (book: BookCatalogEntry) => {
    suspenseAudio.playPageTurn("next");
    setPlacingBook(false);
    setSelectedBook(book);
  };

  const handleSelectUseBook = () => {
    if (!selectedBook || placingBook) return;
    setPlacingBook(true);
    suspenseAudio.playBookCoverFlip("open");
    const slug = selectedBook.slug;
    navTimerRef.current = window.setTimeout(() => {
      router.push(`/books/${slug}`);
    }, 660);
  };

  const handleCancelReturn = () => {
    suspenseAudio.playBookCoverFlip("close");
    setSelectedBook(null);
    setPlacingBook(false);
  };

  const primaryBook = books[0];

  const woodBgUrl = nightMode
    ? "/images/desk-wood-dark.jpg"
    : "/images/desk-wood-light.jpg";

  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col justify-between relative overflow-x-hidden transition-colors duration-500 ${
        nightMode
          ? "bg-[#0b0d16] text-slate-100"
          : "bg-[#ebe4d7] text-stone-900"
      }`}
    >
      {/* Subtle Ambient Study Wall Lighting (No Gaming Room) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-opacity duration-500"
        style={{
          background: nightMode
            ? "radial-gradient(ellipse at 50% 18%, rgba(251, 191, 36, 0.12) 0%, rgba(139, 92, 246, 0.09) 38%, rgba(6, 8, 15, 0.92) 85%)"
            : "radial-gradient(ellipse at 50% 18%, rgba(255, 250, 235, 0.78) 0%, rgba(226, 214, 192, 0.45) 55%, rgba(190, 174, 148, 0.65) 100%)",
        }}
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 flex items-center justify-between gap-2">
        <div
          className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] sm:text-xs font-forensic-hud shadow-md min-w-0 ${
            nightMode
              ? "bg-slate-950/80 border-amber-400/35 text-slate-100"
              : "bg-white/80 border-stone-400/60 text-stone-900"
          }`}
        >
          <Library
            className={`w-3.5 h-3.5 shrink-0 ${
              nightMode ? "text-amber-300" : "text-amber-700"
            }`}
          />
          <span className="font-cover-title font-bold tracking-wider truncate">
            <span className="sm:hidden">Library Shelf</span>
            <span className="hidden sm:inline">Reading Studio • Library Shelf</span>
          </span>
        </div>

        <button
          type="button"
          onClick={cycleThemePreference}
          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full backdrop-blur-md border text-[10.5px] sm:text-[11px] font-forensic-hud transition cursor-pointer shadow-sm ${
            nightMode
              ? "bg-slate-950/80 hover:bg-slate-900 border-slate-700 text-slate-200"
              : "bg-white/85 hover:bg-white border-stone-400/60 text-stone-800"
          }`}
          title="Cycle theme: Time-Auto, Device OS, Dark, or Light"
        >
          {themePref === "auto" ? (
            <>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Auto ({clockLabel})</span>
            </>
          ) : themePref === "device" ? (
            <>
              <Monitor className="w-3.5 h-3.5 text-purple-400" />
              <span>Device ({nightMode ? "Dark" : "Light"})</span>
            </>
          ) : nightMode ? (
            <>
              <Moon className="w-3.5 h-3.5 text-purple-300" />
              <span>Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              <span>Light</span>
            </>
          )}
        </button>
      </header>

      {/* MAIN CENTERPIECE: DEDICATED SOLID-WOOD BOOKSHELF */}
      <main
        className={`relative z-10 flex-1 flex flex-col items-center justify-center px-2.5 sm:px-6 py-2 sm:py-3 transition-all duration-500 ${
          selectedBook && !placingBook
            ? "blur-[6px] scale-[0.99]"
            : "blur-0 scale-100"
        }`}
      >
        <div className="w-full max-w-4xl mx-auto">
          {/* Brass Library Picture Lamp Above Cornice */}
          <div aria-hidden="true" className="flex flex-col items-center -mb-1">
            <div className="w-24 sm:w-40 h-2 sm:h-2.5 rounded-t-full bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 border border-amber-950/60 shadow-[0_6px_26px_rgba(251,191,36,0.55)]" />
            <div className="w-36 sm:w-64 h-2.5 sm:h-3 bg-gradient-to-b from-amber-300/35 to-transparent blur-sm" />
          </div>

          {/* Top Crown Cornice */}
          <div
            className={`h-3.5 sm:h-5 mx-[-2px] sm:mx-[-4px] rounded-t-md border-b shadow-lg ${
              nightMode
                ? "border-amber-950/70"
                : "border-amber-950/35"
            }`}
            style={{
              backgroundImage: `linear-gradient(180deg, ${
                nightMode
                  ? "rgba(42,24,14,0.72), rgba(20,10,6,0.9)"
                  : "rgba(255,244,225,0.22), rgba(90,54,28,0.45)"
              }), url("${woodBgUrl}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Bookcase Carcass Body */}
          <div
            className={`relative rounded-b-sm border-x-[8px] sm:border-x-[12px] md:border-x-[16px] shadow-[0_32px_70px_rgba(0,0,0,0.65)] ${
              nightMode ? "border-[#2a170e]" : "border-[#6e4526]"
            }`}
            style={{
              backgroundColor: nightMode ? "#120c09" : "#3a2518",
            }}
          >
            {/* SHELF 1 (TOP BAY): Curated Archive Hardcovers */}
            <section
              aria-label="Top Library Shelf"
              className="relative"
            >
              <div
                className="relative h-28 sm:h-36 md:h-40 px-2.5 sm:px-5 md:px-6 flex items-end justify-between gap-2 overflow-hidden"
                style={{
                  background: nightMode
                    ? "linear-gradient(180deg, #0b0706 0%, #19110d 100%)"
                    : "linear-gradient(180deg, #2b1a12 0%, #442b1d 100%)",
                  boxShadow: "inset 0 18px 26px rgba(0,0,0,0.72)",
                }}
              >
                {/* Left upright book row + brass bookend */}
                <div className="h-full flex items-end gap-[2px] sm:gap-[3px]">
                  {TOP_SHELF_LEFT.map((b) => (
                    <CompanionBook key={b.id} book={b} />
                  ))}
                  <BrassBookend side="right" />
                </div>

                {/* Right upright book row */}
                <div className="h-full flex items-end gap-[2px] sm:gap-[3px]">
                  <BrassBookend side="left" />
                  {TOP_SHELF_RIGHT.map((b) => (
                    <CompanionBook key={b.id} book={b} />
                  ))}
                </div>
              </div>

              {/* Thick Solid Wood Shelf Plank */}
              <div
                className="h-3.5 sm:h-4 md:h-5 w-full border-t border-amber-200/20 border-b border-black/60 shadow-[0_8px_16px_rgba(0,0,0,0.65)]"
                style={{
                  backgroundImage: `linear-gradient(180deg, ${
                    nightMode
                      ? "rgba(70,40,24,0.45) 0%, rgba(28,15,9,0.85) 100%"
                      : "rgba(255,242,218,0.22) 0%, rgba(92,52,24,0.45) 100%"
                  }), url("${woodBgUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            </section>

            {/* SHELF 2 (FEATURED EYE-LEVEL BAY): INTERACTIVE HARDCOVER BOOKS */}
            <section
              aria-label="Featured Story Shelf"
              className="relative"
            >
              <div
                className="relative h-36 sm:h-44 md:h-48 px-2.5 sm:px-5 md:px-6 flex items-end justify-between gap-1.5 sm:gap-4"
                style={{
                  perspective: "1200px",
                  background: nightMode
                    ? "radial-gradient(ellipse at 50% 25%, rgba(251,191,36,0.14) 0%, rgba(139,92,246,0.08) 45%, #120c09 100%)"
                    : "radial-gradient(ellipse at 50% 25%, rgba(255,245,214,0.25) 0%, #3d261a 100%)",
                  boxShadow: "inset 0 18px 28px rgba(0,0,0,0.72)",
                }}
              >
                {/* Left Flanking Volumes */}
                <div className="h-[88%] flex items-end gap-[2px] sm:gap-[3px]">
                  {MID_SHELF_LEFT.map((b) => (
                    <CompanionBook key={b.id} book={b} />
                  ))}
                  <BrassBookend side="right" />
                </div>

                {/* CENTER FEATURED CATALOG BOOKS (PROPERLY PLACED ON SHELF FLOOR) */}
                <div
                  className="h-full flex items-end justify-center gap-2 sm:gap-3 px-0.5 sm:px-1"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {books.map((book) => {
                    const isPickedUp = selectedBook?.slug === book.slug;
                    const isHovered = hoveredSlug === book.slug;

                    if (isPickedUp) {
                      return (
                        <div
                          key={book.slug}
                          aria-hidden="true"
                          className="w-10 sm:w-12 md:w-14 h-[78%] rounded-t-[3px] border border-dashed border-amber-300/35 bg-black/25 flex items-center justify-center"
                        >
                          <span className="font-mono-dossier text-[7px] sm:text-[8px] text-amber-200/50 uppercase tracking-widest [writing-mode:vertical-rl]">
                            Reading
                          </span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={book.slug}
                        type="button"
                        onClick={() => handleInspectBook(book)}
                        onMouseEnter={() => setHoveredSlug(book.slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                        aria-label={`Inspect ${book.title} hardcover book`}
                        className="group relative w-10 sm:w-12 md:w-14 h-[78%] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-t-[3px]"
                        style={{
                          transformStyle: "preserve-3d",
                          transformOrigin: "bottom center",
                          transform: isHovered
                            ? "translateZ(26px) translateY(-4px) rotateY(-18deg)"
                            : "translateZ(2px)",
                          transition:
                            "transform 320ms cubic-bezier(0.22,1,0.36,1)",
                        }}
                      >
                        {/* Floating Callout Pill */}
                        <span
                          className={`pointer-events-none absolute -top-6 sm:-top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 sm:px-2.5 py-0.5 rounded-full text-[8.5px] sm:text-[9.5px] font-forensic-hud font-semibold shadow-xl transition-all duration-200 ${
                            isHovered
                              ? "bg-amber-400 text-slate-950 scale-105"
                              : "bg-slate-950/90 border border-amber-300/65 text-amber-200"
                          }`}
                        >
                          {book.volumeNumber} • Pull Book
                        </span>

                        {/* 3D Side Front Cover Peek */}
                        <div
                          aria-hidden="true"
                          className={`absolute inset-y-[1px] right-0 w-24 origin-right bg-[#150c26] border border-amber-400/40 overflow-hidden shadow-xl transition-opacity duration-200 ${
                            isHovered ? "opacity-100" : "opacity-0"
                          }`}
                          style={{
                            transform: "rotateY(90deg)",
                            backfaceVisibility: "hidden",
                          }}
                        >
                          <img
                            src={book.coverImage}
                            alt=""
                            className="w-full h-full object-cover opacity-90"
                          />
                        </div>

                        {/* Top Cream Stacked Paper Edges */}
                        <div
                          aria-hidden="true"
                          className={`absolute top-[2px] inset-x-[4px] h-20 origin-top border border-stone-400/50 transition-opacity duration-200 ${
                            isHovered ? "opacity-100" : "opacity-0"
                          }`}
                          style={{
                            transform: "rotateX(-90deg)",
                            backfaceVisibility: "hidden",
                            background:
                              "repeating-linear-gradient(90deg, #ede4d1 0px, #ede4d1 2px, #cbbca2 2px, #cbbca2 4px)",
                          }}
                        />

                        {/* Main Hardcover Spine */}
                        <div
                          className="relative w-full h-full rounded-t-[4px] rounded-b-[1px] border border-amber-300/80 shadow-[0_6px_18px_rgba(0,0,0,0.85),0_0_24px_rgba(168,85,247,0.35)] flex flex-col items-center justify-between py-2 sm:py-2.5 px-0.5 sm:px-1 overflow-hidden"
                          style={{
                            background:
                              "linear-gradient(90deg, #1d0b36 0%, #4e1f85 28%, #672aa8 50%, #431873 76%, #18082b 100%)",
                          }}
                        >
                          {/* Top Gold Spine Bands */}
                          <div className="w-full space-y-0.5 shrink-0">
                            <div className="h-[2px] sm:h-[2.5px] w-full bg-amber-300 rounded-full shadow-xs" />
                            <div className="text-center font-mono-dossier font-bold text-[6.5px] sm:text-[7.5px] leading-none text-amber-200 tracking-wider">
                              01
                            </div>
                          </div>

                          {/* Embossed Title */}
                          <div
                            className="flex-1 min-h-0 flex items-center justify-center font-cover-title font-bold text-[6.5px] sm:text-[8px] md:text-[8.5px] tracking-[0.07em] text-amber-100 uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap overflow-hidden"
                            style={{ writingMode: "vertical-rl" }}
                          >
                            {book.title}
                          </div>

                          {/* Bottom Author Stamp & Bands */}
                          <div className="w-full space-y-0.5 sm:space-y-1 shrink-0">
                            <div className="text-center font-mono-dossier text-[5px] sm:text-[6px] leading-none tracking-widest text-purple-200">
                              AYUSH
                            </div>
                            <div className="h-[2px] sm:h-[2.5px] w-full bg-amber-300 rounded-full shadow-xs" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Flanking Volumes */}
                <div className="h-[88%] flex items-end gap-[2px] sm:gap-[3px]">
                  <BrassBookend side="left" />
                  {MID_SHELF_RIGHT.map((b) => (
                    <CompanionBook key={b.id} book={b} />
                  ))}
                </div>
              </div>

              {/* Thick Solid Wood Shelf Plank */}
              <div
                className="h-3.5 sm:h-4 md:h-5 w-full border-t border-amber-200/20 border-b border-black/60 shadow-[0_8px_16px_rgba(0,0,0,0.65)]"
                style={{
                  backgroundImage: `linear-gradient(180deg, ${
                    nightMode
                      ? "rgba(70,40,24,0.45) 0%, rgba(28,15,9,0.85) 100%"
                      : "rgba(255,242,218,0.22) 0%, rgba(92,52,24,0.45) 100%"
                  }), url("${woodBgUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            </section>

            {/* SHELF 3 (LOWER BAY): Horizontal Hardcover Stack + Reference Volumes */}
            <section
              aria-label="Lower Reference Shelf"
              className="relative"
            >
              <div
                className="relative h-28 sm:h-36 md:h-40 px-2.5 sm:px-5 md:px-6 flex items-end justify-between gap-2 overflow-hidden"
                style={{
                  background: nightMode
                    ? "linear-gradient(180deg, #0b0706 0%, #19110d 100%)"
                    : "linear-gradient(180deg, #2b1a12 0%, #442b1d 100%)",
                  boxShadow: "inset 0 18px 26px rgba(0,0,0,0.72)",
                }}
              >
                {/* Flat Horizontal Stack Resting Flush on Shelf */}
                <HorizontalBookStack />

                {/* Right Upright Row with Brass Bookend */}
                <div className="h-full flex items-end gap-[2px] sm:gap-[3px]">
                  <BrassBookend side="left" />
                  {BOTTOM_SHELF_RIGHT.map((b) => (
                    <CompanionBook key={b.id} book={b} />
                  ))}
                </div>
              </div>

              {/* Bottom Base Shelf Plank */}
              <div
                className="h-4 sm:h-5 md:h-6 w-full border-t border-amber-200/20 border-b border-black/70"
                style={{
                  backgroundImage: `linear-gradient(180deg, ${
                    nightMode
                      ? "rgba(70,40,24,0.45) 0%, rgba(20,10,6,0.95) 100%"
                      : "rgba(255,242,218,0.22) 0%, rgba(75,42,18,0.55) 100%"
                  }), url("${woodBgUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            </section>
          </div>

          {/* Bookcase Base Plinth */}
          <div
            className={`h-3 sm:h-4 md:h-5 mx-2 rounded-b-md shadow-[0_18px_36px_rgba(0,0,0,0.65)] ${
              nightMode ? "bg-[#1a0f0a]" : "bg-[#4f311c]"
            }`}
          />
        </div>

        {/* Clean Featured Book Summary Strip Below Shelf */}
        {primaryBook && (
          <div
            className={`mt-3 sm:mt-4 w-full max-w-2xl rounded-2xl border backdrop-blur-md px-3.5 sm:px-4 py-2 sm:py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 shadow-lg ${
              nightMode
                ? "bg-slate-950/75 border-purple-500/30 text-slate-200"
                : "bg-white/80 border-stone-300 text-stone-800"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto text-center sm:text-left justify-center sm:justify-start">
              <div className="hidden sm:flex w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/40 items-center justify-center shrink-0">
                <Sparkles
                  className={`w-4 h-4 ${
                    nightMode ? "text-amber-300" : "text-purple-700"
                  }`}
                />
              </div>
              <div className="min-w-0">
                <div className="font-cover-title font-bold text-sm truncate">
                  {primaryBook.title}
                </div>
                <div
                  className={`text-[11px] font-forensic-hud leading-snug ${
                    nightMode ? "text-slate-400" : "text-stone-600"
                  }`}
                >
                  <span className="hidden sm:inline">{primaryBook.subtitle} • </span>
                  Tap book on shelf to inspect
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleInspectBook(primaryBook)}
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-forensic-hud font-semibold text-xs shadow-md transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Pull &amp; Read</span>
            </button>
          </div>
        )}
      </main>

      {/* FLOATING 3D BOOK INSPECTION MODAL */}
      {selectedBook && (
        <BookInspectModal
          book={selectedBook}
          placing={placingBook}
          onSelectUse={handleSelectUseBook}
          onCancelReturn={handleCancelReturn}
        />
      )}
    </div>
  );
}
