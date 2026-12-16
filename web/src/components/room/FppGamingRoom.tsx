"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Compass,
  Headphones,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import type { BookCatalogEntry } from "@/types/book";
import BookInspectModal from "./BookInspectModal";
import { suspenseAudio } from "@/lib/suspenseAudio";

interface FppGamingRoomProps {
  books: BookCatalogEntry[];
}

export default function FppGamingRoom({ books }: FppGamingRoomProps) {
  const router = useRouter();
  const [selectedBook, setSelectedBook] = useState<BookCatalogEntry | null>(
    null
  );
  const [placingBook, setPlacingBook] = useState(false);
  const [nightRoom, setNightRoom] = useState(true);
  const [look, setLook] = useState({ yaw: 0, pitch: 0 });
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(
    null
  );
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (selectedBook || dragRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setLook({
        yaw: Math.max(-10, Math.min(10, -nx * 7.5)),
        pitch: Math.max(-4.5, Math.min(4.5, ny * 3.5)),
      });
    },
    [selectedBook]
  );

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (selectedBook) return;
    const t = e.touches[0];
    dragRef.current = { x: t.clientX, y: t.clientY, yaw: look.yaw, pitch: look.pitch };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragRef.current || selectedBook) return;
    const t = e.touches[0];
    const dx = t.clientX - dragRef.current.x;
    const dy = t.clientY - dragRef.current.y;
    setLook({
      yaw: Math.max(-12, Math.min(12, dragRef.current.yaw + dx * 0.06)),
      pitch: Math.max(-5, Math.min(5, dragRef.current.pitch - dy * 0.03)),
    });
  };

  const handleTouchEnd = () => {
    dragRef.current = null;
  };

  const handleInspectBook = (book: BookCatalogEntry) => {
    suspenseAudio.playPageTurn("next");
    setPlacingBook(false);
    setSelectedBook(book);
  };

  const handleSelectUseBook = () => {
    if (!selectedBook || placingBook) return;
    setPlacingBook(true);
    suspenseAudio.playBookCoverFlip("open");
    const targetSlug = selectedBook.slug;
    navTimerRef.current = window.setTimeout(() => {
      router.push(`/books/${targetSlug}`);
    }, 680);
  };

  const handleCancelReturn = () => {
    suspenseAudio.playBookCoverFlip("close");
    setSelectedBook(null);
    setPlacingBook(false);
  };

  const primaryBook = books[0];

  return (
    <div
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`relative h-[100dvh] w-full overflow-hidden select-none transition-colors duration-500 ${
        nightRoom
          ? "bg-[#06070d] text-slate-100"
          : "bg-[#221d1a] text-stone-100"
      }`}
    >
      {/* FPP CAMERA RIG & ARCHITECTURAL ROOM STAGE */}
      <div
        className={`relative w-full h-full transition-all duration-500 ${
          selectedBook && !placingBook ? "blur-[6px] scale-[1.02]" : "blur-0 scale-100"
        }`}
        style={{ perspective: "1200px", perspectiveOrigin: "50% 45%" }}
      >
        <div
          className="relative w-full h-full flex justify-center transition-transform duration-200 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${look.pitch.toFixed(2)}deg) rotateY(${look.yaw.toFixed(
              2
            )}deg) translate3d(${(look.yaw * 10).toFixed(1)}px, 0px, 0px)`,
          }}
        >
          {/* BACK ROOM WALL & COVE LED LIGHTING */}
          <div
            className="absolute inset-x-[-6%] top-[-4%] bottom-[21%] overflow-hidden"
            style={{
              background: nightRoom
                ? "radial-gradient(ellipse at 25% 22%, rgba(139,92,246,0.22), transparent 52%), radial-gradient(ellipse at 78% 28%, rgba(245,158,11,0.14), transparent 48%), linear-gradient(180deg, #0b0d17 0%, #111524 62%, #0a0c14 100%)"
                : "radial-gradient(ellipse at 28% 20%, rgba(168,85,247,0.14), transparent 50%), radial-gradient(ellipse at 76% 24%, rgba(251,191,36,0.22), transparent 52%), linear-gradient(180deg, #3b312b 0%, #2d241f 68%, #1e1815 100%)",
            }}
          >
            {/* Ceiling Cove Light Strip */}
            <div
              className={`absolute top-5 inset-x-10 h-1.5 rounded-full blur-[2px] ${
                nightRoom
                  ? "bg-gradient-to-r from-cyan-400/55 via-purple-500/75 to-amber-400/50"
                  : "bg-gradient-to-r from-amber-200/70 via-purple-300/45 to-amber-200/80"
              }`}
            />

            {/* Acoustic Foam Hexagon Tiles Behind Gaming Zone */}
            <div className="hidden sm:grid absolute top-[12%] left-[8%] grid-cols-5 gap-1.5 opacity-30 pointer-events-none">
              {Array.from({ length: 15 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-7 h-7 rounded-lg rotate-45 border border-purple-400/30 bg-[#171b2e]"
                />
              ))}
            </div>

            {/* Wall-Mounted Glowing Meridian Poster Above Reading Corner */}
            <div className="hidden md:flex flex-col justify-between absolute top-[13%] right-[10%] w-28 h-36 rounded-lg border-2 border-amber-500/35 bg-[#121622] p-2 shadow-xl opacity-90">
              <div className="h-20 rounded bg-gradient-to-br from-purple-900/70 via-slate-900 to-amber-900/40 border border-purple-500/30 flex items-center justify-center text-[8px] font-cover-title text-amber-200 tracking-wider text-center px-1">
                GENEVA • ARCHIVE
              </div>
              <div className="text-[7px] font-mono-dossier text-slate-400 uppercase tracking-widest text-center">
                Case Study 01
              </div>
            </div>

            {/* Baseboard Molding Separating Wall & Hardwood Floor */}
            <div className="absolute bottom-0 inset-x-0 h-3 bg-[#090a10] border-t border-white/10" />
          </div>

          {/* FPP PERSPECTIVE HARDWOOD FLOOR */}
          <div
            className="absolute inset-x-[-10%] bottom-[-6%] h-[29%] origin-bottom"
            style={{
              background: nightRoom
                ? "repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 84px), linear-gradient(180deg, #0d1018 0%, #151218 45%, #09070d 100%)"
                : "repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 84px), linear-gradient(180deg, #332419 0%, #271b13 50%, #17100b 100%)",
              transform: "perspective(520px) rotateX(48deg)",
            }}
          >
            {/* Under-desk floor mat & warm lamp floor glow */}
            <div className="hidden md:block absolute top-[18%] left-[12%] w-[32%] h-[58%] rounded-2xl border border-purple-500/20 bg-purple-950/20" />
            <div className="hidden md:block absolute top-[22%] right-[10%] w-[26%] h-[52%] rounded-full bg-amber-500/10 blur-xl" />
          </div>

          {/* ============================================================== */}
          {/* FURNITURE LAYOUT LAYER: 3 SEPARATE, PROPERLY PLACED FPP ZONES  */}
          {/* ============================================================== */}
          <div className="relative z-10 w-full min-w-[780px] sm:min-w-0 h-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 pt-14 pb-8 flex items-end justify-between gap-3 sm:gap-5">
            {/* ZONE 1 (LEFT): GAMING PC RIG & BLACK CARBON DESK */}
            <section
              aria-label="Gaming PC Workstation"
              className="flex flex-col items-center w-[34%] shrink-0 mb-[7dvh]"
              style={{ transform: "rotateY(9deg)" }}
            >
              {/* Equipment Seated On Black Carbon Gaming Desk */}
              <div className="relative w-full flex items-end justify-center gap-2 px-2">
                {/* Secondary Vertical Terminal Screen */}
                <div className="w-[22%] h-28 lg:h-32 rounded-lg border-2 border-slate-700 bg-[#080c16] p-1.5 shadow-[0_0_24px_rgba(34,211,238,0.2)] flex flex-col justify-between">
                  <div className="text-[6.5px] font-mono-dossier text-cyan-300 tracking-wider">
                    SYS://AUDIO
                  </div>
                  <div className="flex items-end gap-0.5 h-12 px-0.5">
                    {[42, 75, 58, 92, 65, 84, 50, 72].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-purple-600 to-cyan-400 opacity-85"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="text-[6px] font-mono-dossier text-slate-400">
                    144Hz SYNC
                  </div>
                </div>

                {/* Main Curved 27" Gaming Monitor */}
                <div className="flex-1 flex flex-col items-center">
                  <div className="w-full h-28 lg:h-36 rounded-xl border-[3px] border-slate-700 bg-[#070b14] p-2 shadow-[0_0_38px_rgba(147,51,234,0.34)] relative overflow-hidden flex flex-col justify-between">
                    <div
                      className="absolute inset-0 opacity-30"
                      style={{
                        background:
                          "radial-gradient(circle at 60% 35%, rgba(168,85,247,0.6), transparent 65%)",
                      }}
                    />
                    <div className="relative z-10 flex items-center justify-between text-[7px] font-mono-dossier text-purple-300">
                      <span>MERIDIAN OS v4.2</span>
                      <span className="text-emerald-400">● ONLINE</span>
                    </div>
                    <div className="relative z-10 my-auto flex items-center justify-center gap-2">
                      <Monitor className="w-5 h-5 text-cyan-300 opacity-80" />
                      <div className="text-[9px] lg:text-[10px] font-cipher-tech font-bold tracking-widest text-white uppercase">
                        GAMING RIG READY
                      </div>
                    </div>
                    <div className="relative z-10 h-1 rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500" />
                  </div>
                  {/* Monitor neck */}
                  <div className="w-3 h-4 bg-slate-800" />
                  <div className="w-16 h-1.5 rounded-t bg-slate-700" />
                </div>

                {/* Tempered-Glass RGB Gaming PC Tower */}
                <div className="w-[24%] h-32 lg:h-40 rounded-xl border-2 border-slate-600/80 bg-[#0b0e17] p-1.5 shadow-[0_0_30px_rgba(147,51,234,0.3)] flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-[6px] font-mono-dossier text-slate-400">
                      RTX RIG
                    </span>
                  </div>
                  {/* 3 Spinning RGB Case Fans */}
                  <div className="space-y-1 mx-auto">
                    {[0, 1, 2].map((fan) => (
                      <div
                        key={fan}
                        className="w-7 h-7 lg:w-8 lg:h-8 rounded-full border-2 border-purple-400/75 bg-slate-900 flex items-center justify-center shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                      >
                        <div className="animate-pc-fan w-4 h-4 rounded-full border border-dashed border-cyan-300/85" />
                      </div>
                    ))}
                  </div>
                  <div className="h-1 rounded bg-gradient-to-r from-purple-500 to-cyan-400" />
                </div>
              </div>

              {/* Gaming Peripherals Row: Headset, Keyboard, Mouse Pad */}
              <div className="w-full px-5 flex items-end justify-between -mt-1 z-10">
                <div className="flex items-center gap-1 px-2 py-1 rounded-t-md bg-[#111521] border border-slate-700/80 text-purple-300">
                  <Headphones className="w-3.5 h-3.5" />
                  <span className="text-[7px] font-mono-dossier">RGB</span>
                </div>
                <div className="w-[46%] h-2.5 rounded-t bg-gradient-to-r from-slate-800 via-purple-900/80 to-slate-800 border-t border-cyan-400/50 shadow-[0_-2px_10px_rgba(168,85,247,0.4)]" />
                <div className="w-5 h-2.5 rounded-t-full bg-slate-800 border-t border-purple-400/70" />
              </div>

              {/* Matte Black Carbon Gaming Desk Surface + Under-Glow + Steel Legs */}
              <div className="w-full h-3.5 rounded-md bg-gradient-to-b from-[#232735] to-[#11131b] border-t border-slate-600 shadow-[0_6px_24px_rgba(147,51,234,0.4)]" />
              <div className="w-[86%] flex justify-between relative">
                <div className="w-2.5 h-24 lg:h-28 bg-[#0e1118] border-x border-slate-800" />
                {/* Sleek Foreground Gaming Chair Backrest silhouette */}
                <div className="w-24 lg:w-28 h-24 -mt-4 rounded-t-3xl bg-gradient-to-b from-[#1a1528] via-[#100e17] to-[#08090e] border-2 border-purple-500/40 shadow-2xl flex flex-col items-center pt-3">
                  <div className="w-8 h-3 rounded-full bg-purple-600/40 border border-purple-400/50" />
                  <div className="mt-2 w-1 h-12 rounded-full bg-purple-500/35" />
                </div>
                <div className="w-2.5 h-24 lg:h-28 bg-[#0e1118] border-x border-slate-800" />
              </div>
            </section>

            {/* ZONE 2 (CENTER): DARK WALNUT BOOKSHELF WITH HERO HARDCOVER BOOK */}
            <section
              aria-label="Room Bookshelf"
              className="w-full max-w-[330px] sm:max-w-[360px] md:w-[32%] lg:w-[30%] mx-auto flex flex-col mb-[6dvh]"
            >
              {/* Crown Shelf Cornice */}
              <div className="w-full h-3 rounded-t-lg bg-gradient-to-b from-[#4a3224] to-[#2d1d14] border-t border-amber-300/20 shadow-lg" />

              {/* Bookshelf Interior Box */}
              <div className="w-full border-x-[6px] border-[#2d1d14] bg-[#140e0b] px-2.5 sm:px-3 pt-2 pb-1 space-y-2.5 shadow-[0_24px_65px_rgba(0,0,0,0.92)]">
                {/* SHELF TIER 1: Room Decor & Collectibles (Non-Books) */}
                <div className="relative h-14 sm:h-16 bg-gradient-to-b from-[#1e1510] to-[#120c09] border-b-[5px] border-[#432c1f] px-2 pb-1 flex items-end justify-between">
                  <div className="flex items-end gap-1.5">
                    <div className="w-6 h-8 rounded-t-md bg-emerald-950/90 border border-emerald-500/30 flex items-center justify-center text-[8px] text-emerald-300">
                      🌿
                    </div>
                    <div className="w-10 h-6 rounded-sm bg-slate-800 border border-slate-600 flex items-center justify-center text-[7px] font-mono-dossier text-slate-300">
                      CAMERA
                    </div>
                  </div>
                  <div className="text-[8px] font-mono-dossier uppercase tracking-widest text-amber-200/50">
                    Study Collection
                  </div>
                </div>

                {/* SHELF TIER 2 (HERO SHELF): REAL BOOKS — CURRENTLY ONLY BOOK 01 */}
                <div className="relative min-h-[155px] sm:min-h-[178px] bg-gradient-to-b from-[#251a14] via-[#19110d] to-[#110b08] border-b-[6px] border-[#4f3526] px-2.5 pb-1.5 flex items-end justify-between gap-2.5 overflow-visible">
                  {/* Warm recessed LED shelf downlight */}
                  <div className="pointer-events-none absolute top-0 inset-x-3 h-10 bg-gradient-to-b from-amber-300/18 to-transparent" />

                  {/* CLICKABLE HERO BOOK 01: MIDNIGHT AT MERIDIAN */}
                  {primaryBook && (
                    <button
                      type="button"
                      onClick={() => handleInspectBook(primaryBook)}
                      className="group relative flex items-end cursor-pointer focus:outline-none z-10 transition-transform duration-300 hover:-translate-y-2"
                      aria-label={`Inspect ${primaryBook.title} on shelf`}
                    >
                      {/* Floating Callout Pill on Hover / Idle */}
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-forensic-hud font-semibold shadow-lg group-hover:bg-amber-400 group-hover:text-slate-950 transition">
                        Click Book Cover
                      </span>

                      {/* 3D Book Spine */}
                      <div
                        className="w-4 sm:w-5 h-32 sm:h-36 rounded-l-sm border-y border-l border-amber-400/45 flex flex-col items-center justify-between py-2 shadow-xl"
                        style={{ background: primaryBook.spineBg }}
                      >
                        <span className="text-[7px] font-mono-dossier font-bold text-amber-300">
                          01
                        </span>
                        <span
                          className="text-[7px] font-cover-title tracking-wider text-purple-100 uppercase"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          MERIDIAN
                        </span>
                        <span className="w-2 h-2 rounded-full bg-purple-400" />
                      </div>

                      {/* Visible Angled Front Cover Thumbnail */}
                      <div className="relative w-24 sm:w-28 aspect-[3/4] rounded-r-md overflow-hidden border border-amber-400/50 shadow-[8px_12px_28px_rgba(0,0,0,0.9),0_0_24px_rgba(168,85,247,0.45)] group-hover:shadow-[8px_14px_34px_rgba(251,191,36,0.5)] transition">
                        <img
                          src={primaryBook.coverImage}
                          alt={primaryBook.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
                        <div className="absolute bottom-1.5 inset-x-1.5 text-left">
                          <div className="text-[7px] font-mono-dossier text-amber-300 uppercase">
                            {primaryBook.volumeNumber}
                          </div>
                          <div className="text-[10px] font-cover-title font-bold text-white leading-tight">
                            {primaryBook.title}
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  {/* Upcoming Reserved Shelf Slots (Shows Future Expansion Cleanly) */}
                  <div className="flex items-end gap-1.5 pb-0.5 opacity-55">
                    {["VOL 02", "VOL 03"].map((slot) => (
                      <div
                        key={slot}
                        className="w-7 sm:w-8 h-28 sm:h-32 rounded-sm border border-dashed border-amber-200/25 bg-[#120d0a]/70 flex flex-col items-center justify-center px-0.5 text-center"
                      >
                        <span
                          className="text-[7.5px] font-mono-dossier tracking-wider text-amber-100/60"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          {slot} • SOON
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SHELF TIER 3: Closed Leather Folders & Hardware */}
                <div className="relative h-14 sm:h-16 bg-gradient-to-b from-[#1c140f] to-[#110c09] border-b-[5px] border-[#432c1f] px-2.5 pb-1 flex items-end justify-between">
                  <div className="flex items-end gap-1">
                    <div className="w-12 h-3 rounded-sm bg-[#2c2536] border border-purple-400/25" />
                    <div className="w-10 h-3 rounded-sm bg-[#2a1f1a] border border-amber-400/20" />
                  </div>
                  <div className="text-[7.5px] font-typewriter text-amber-200/50">
                    Case Archives
                  </div>
                </div>
              </div>

              {/* Bookshelf Plinth Base */}
              <div className="w-full h-4 rounded-b-sm bg-[#24160f] border-t border-black/50 shadow-2xl" />
            </section>

            {/* ZONE 3 (RIGHT): SEPARATE WOOD READING TABLE WITH 68°C COFFEE */}
            <section
              aria-label="Separate Reading Table with Coffee"
              className="flex flex-col items-center w-[31%] lg:w-[30%] shrink-0 mb-[5dvh]"
              style={{ transform: "rotateY(-10deg)" }}
            >
              {/* Items Seated On Separate Wood Table */}
              <div className="relative w-full flex items-end justify-between px-4 -mb-2 z-10">
                {/* Warm Brass Banker/Reading Lamp */}
                <div className="flex flex-col items-center">
                  <div className="w-10 h-4 rounded-t-full bg-gradient-to-b from-amber-300 to-amber-600 shadow-[0_8px_24px_rgba(251,191,36,0.55)]" />
                  <div className="w-1.5 h-16 bg-amber-700/90" />
                  <div className="w-8 h-2 rounded-t bg-amber-800 border-t border-amber-300/40" />
                </div>

                {/* Reserved Glowing Spot Where Selected Book Is Placed */}
                <div
                  onClick={() => primaryBook && handleInspectBook(primaryBook)}
                  className="mb-1 px-2.5 py-2 rounded-lg border border-dashed border-amber-300/40 bg-black/35 backdrop-blur-xs text-center cursor-pointer hover:border-purple-400 transition"
                >
                  <BookOpen className="w-4 h-4 mx-auto text-amber-300/80 mb-0.5" />
                  <div className="text-[7.5px] font-mono-dossier uppercase tracking-wider text-amber-100/80">
                    Reading Spot
                  </div>
                </div>

                {/* Steaming Top-View Espresso Cup (Consistent With Book Table!) */}
                <div className="relative flex flex-col items-center mb-0.5">
                  <div className="flex gap-1 -mb-1">
                    <span className="coffee-steam-wisp w-1.5 h-4 rounded-full bg-white/30 blur-[1px]" />
                    <span
                      className="coffee-steam-wisp w-1.5 h-5 rounded-full bg-white/25 blur-[1px]"
                      style={{ animationDelay: "0.7s" }}
                    />
                  </div>
                  <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full p-1 bg-[#1b1410] border border-amber-400/35 shadow-xl relative">
                    <img
                      src="/images/coffee-topview.jpg"
                      alt="68 degree Celsius porcelain espresso on wood table"
                      className="w-full h-full rounded-full object-cover"
                    />
                    <span className="absolute -bottom-1 -right-1 px-1 py-0.2 rounded bg-slate-950/90 border border-amber-400/50 text-[7px] font-mono-dossier text-amber-300">
                      68°C
                    </span>
                  </div>
                </div>
              </div>

              {/* Separate Solid-Wood Reading Tabletop (Uses Same Wood Texture!) */}
              <div
                className="w-full h-14 lg:h-16 rounded-t-xl rounded-b-md border-2 border-[#5c3e2c] shadow-[0_22px_55px_rgba(0,0,0,0.92)] relative overflow-hidden"
                style={{
                  backgroundImage: nightRoom
                    ? "url('/images/desk-wood-dark.jpg')"
                    : "url('/images/desk-wood-light.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  transform: "perspective(350px) rotateX(18deg)",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-amber-400/10 to-black/30" />
              </div>
              <div className="w-[82%] flex justify-between">
                <div className="w-3 h-20 lg:h-24 bg-[#231710] border-x border-black/40" />
                <div className="w-3 h-20 lg:h-24 bg-[#231710] border-x border-black/40" />
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* MINIMAL FPP CORNER HUD OVERLAY */}
      <header className="fixed top-3 inset-x-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-purple-500/40 text-xs font-forensic-hud text-slate-100 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-cover-title font-bold tracking-wider">
            Reading Studio &amp; Gaming Room
          </span>
          <span className="hidden sm:inline text-[10px] font-mono-dossier text-amber-300 border-l border-slate-700 pl-2">
            FPP View
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLook({ yaw: 0, pitch: 0 })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 hover:bg-slate-900 backdrop-blur-md border border-slate-700 text-[10px] sm:text-[11px] font-forensic-hud text-slate-200 transition cursor-pointer"
            title="Center FPP camera"
          >
            <RotateCcw className="w-3 h-3 text-purple-400" />
            <span className="hidden sm:inline">Center View</span>
          </button>

          <button
            type="button"
            onClick={() => setNightRoom((r) => !r)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 hover:bg-slate-900 backdrop-blur-md border border-slate-700 text-[10px] sm:text-[11px] font-forensic-hud text-slate-200 transition cursor-pointer"
          >
            {nightRoom ? (
              <>
                <Sun className="w-3 h-3 text-amber-300" />
                <span className="hidden sm:inline">Day Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3 h-3 text-purple-300" />
                <span className="hidden sm:inline">Neon Night</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Subtle First-Person Center Reticle */}
      {!selectedBook && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/35 ring-2 ring-purple-400/25 z-20"
        />
      )}

      {/* Subtle Bottom FPP Prompt */}
      {!selectedBook && (
        <div className="pointer-events-none fixed bottom-2.5 inset-x-4 z-20 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-slate-800 text-[10px] sm:text-[11px] font-forensic-hud text-slate-300">
            Move pointer to look around room • Click{" "}
            <strong className="text-amber-300">Midnight at Meridian</strong> on
            the bookshelf to inspect &amp; place on reading table
          </span>
        </div>
      )}

      {/* FLOATING COVER MODAL WITH BLURRED BACKGROUND + 2 BUTTONS (USE vs NOT NOW) */}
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
