"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Compass,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
} from "lucide-react";
import type { BookCatalogEntry } from "@/types/book";
import BookInspectModal from "./BookInspectModal";
import { drawArchitecturalRoom2D, ROOM_SLOTS } from "./roomBackdrop2D";
import { suspenseAudio } from "@/lib/suspenseAudio";
import { useThemePreference } from "@/lib/useThemePreference";

interface FppGamingRoomProps {
  books: BookCatalogEntry[];
}

export default function FppGamingRoom({ books }: FppGamingRoomProps) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedBook, setSelectedBook] = useState<BookCatalogEntry | null>(
    null
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [placingBook, setPlacingBook] = useState(false);

  const {
    preference: themePref,
    isDark: nightRoom,
    clockLabel,
    cycleThemePreference,
  } = useThemePreference();

  const [gyroActive, setGyroActive] = useState(false);
  const [gyroSupported, setGyroSupported] = useState(false);

  // Smooth FPP look state: yawPx (-1..1 horizontal pan), pitchDeg (-5..5 tilt)
  const [look, setLook] = useState({ yaw: 0, pitch: 0 });
  const lookTargetRef = useRef({ yaw: 0, pitch: 0 });
  const lookCurRef = useRef({ yaw: 0, pitch: 0 });
  const selectedRef = useRef<BookCatalogEntry | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const gyroBaseRef = useRef<{ alpha: number; beta: number; gamma: number } | null>(
    null
  );
  const dragRef = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);
  const woodImgsRef = useRef<{
    dark: HTMLImageElement | null;
    light: HTMLImageElement | null;
  }>({ dark: null, light: null });

  useEffect(() => {
    selectedRef.current = selectedBook;
  }, [selectedBook]);

  // Preload wood table photo textures & redraw 2D architectural room when theme switches
  useEffect(() => {
    const redraw = () => {
      if (!canvasRef.current) return;
      const woodImg = nightRoom
        ? woodImgsRef.current.dark
        : woodImgsRef.current.light;
      drawArchitecturalRoom2D(canvasRef.current, nightRoom, woodImg);
    };

    if (!woodImgsRef.current.dark) {
      const dImg = new Image();
      dImg.src = "/images/desk-wood-dark.jpg";
      dImg.onload = () => {
        woodImgsRef.current.dark = dImg;
        redraw();
      };
    }
    if (!woodImgsRef.current.light) {
      const lImg = new Image();
      lImg.src = "/images/desk-wood-light.jpg";
      lImg.onload = () => {
        woodImgsRef.current.light = lImg;
        redraw();
      };
    }

    redraw();
  }, [nightRoom]);

  // Smooth damped animation frame for FPP head rotation & mobile pan
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const c = lookCurRef.current;
      const t = lookTargetRef.current;
      const dy = t.yaw - c.yaw;
      const dp = t.pitch - c.pitch;
      if (Math.abs(dy) > 0.0005 || Math.abs(dp) > 0.0005) {
        c.yaw += dy * 0.1;
        c.pitch += dp * 0.1;
        setLook({ yaw: c.yaw, pitch: c.pitch });
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const coarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    const hasOri = "DeviceOrientationEvent" in window;
    setGyroSupported(hasOri && (coarse || window.innerWidth < 1024));
  }, []);

  useEffect(() => {
    if (!gyroActive) {
      gyroBaseRef.current = null;
      return;
    }

    const wrapDelta = (cur: number, base: number) =>
      ((cur - base + 540) % 360) - 180;

    const onOrientation = (ev: DeviceOrientationEvent) => {
      if (selectedRef.current) return;
      if (ev.alpha === null && ev.beta === null && ev.gamma === null) return;
      const a = ev.alpha ?? 0;
      const b = ev.beta ?? 0;
      const g = ev.gamma ?? 0;

      if (!gyroBaseRef.current) {
        gyroBaseRef.current = { alpha: a, beta: b, gamma: g };
        return;
      }

      const isLandscape = window.innerWidth > window.innerHeight;
      const dYaw = wrapDelta(a, gyroBaseRef.current.alpha);
      const dPitch = isLandscape
        ? wrapDelta(g, gyroBaseRef.current.gamma)
        : wrapDelta(b, gyroBaseRef.current.beta);

      lookTargetRef.current = {
        yaw: Math.max(-1, Math.min(1, dYaw / 26)),
        pitch: Math.max(-1, Math.min(1, dPitch / 28)),
      };
    };

    window.addEventListener("deviceorientation", onOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", onOrientation, true);
    };
  }, [gyroActive]);

  const toggleGyroLook = async () => {
    if (gyroActive) {
      setGyroActive(false);
      return;
    }
    try {
      const devOri = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof devOri?.requestPermission === "function") {
        const res = await devOri.requestPermission();
        if (res !== "granted") return;
      }
      gyroBaseRef.current = null;
      setGyroActive(true);
    } catch {
      // Blocked or unsupported without HTTPS
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedBook) return;
    if ((e.target as HTMLElement)?.closest("button")) return;
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: lookTargetRef.current.yaw,
      pitch: lookTargetRef.current.pitch,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedBook) return;
    if (dragRef.current && e.buttons === 1) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      lookTargetRef.current = {
        yaw: Math.max(-1, Math.min(1, dragRef.current.yaw + dx / 220)),
        pitch: Math.max(-1, Math.min(1, dragRef.current.pitch + dy / 220)),
      };
      return;
    }
    if (e.pointerType === "mouse") {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      lookTargetRef.current = {
        yaw: Math.max(-1, Math.min(1, -nx)),
        pitch: Math.max(-1, Math.min(1, -ny)),
      };
    }
  };

  const handlePointerUp = () => {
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

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative h-[100dvh] w-full overflow-hidden flex items-center justify-center select-none transition-colors duration-500 ${
        nightRoom ? "bg-[#07080f] text-slate-100" : "bg-[#2b221c] text-stone-100"
      }`}
    >
      {/* FPP PERSPECTIVE VIEWPORT: 2D ROOM CANVAS + REAL 3D INTERACTIVE ELEMENTS */}
      <div
        className={`relative flex items-center justify-center transition-all duration-500 ${
          selectedBook && !placingBook
            ? "blur-[7px] scale-[1.02]"
            : "blur-0 scale-100"
        }`}
        style={{ perspective: "1300px" }}
      >
        {/* Exact 16:9 Stage guaranteeing aligned 2D background + 3D placed objects across all screens */}
        <div
          className="relative w-[max(100vw,177.78dvh)] h-[max(100dvh,56.25vw)] shrink-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `translate3d(${(look.yaw * 18).toFixed(2)}%, ${(
              look.pitch * 3
            ).toFixed(2)}%, 0px) rotateY(${(look.yaw * 7).toFixed(
              2
            )}deg) rotateX(${(look.pitch * 3).toFixed(2)}deg)`,
          }}
        >
          {/* 1. HIGH-RES 2D ARCHITECTURAL GAMING & READING STUDIO CANVAS */}
          <canvas
            ref={canvasRef}
            className="w-full h-full block pointer-events-none"
          />

          {/* 2. REAL 3D ELEMENT A: SPINNING PC CASE RGB FANS INSIDE 2D TOWER */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute flex flex-col justify-around items-center"
            style={{
              left: `${ROOM_SLOTS.pcFansSlot.leftPct}%`,
              top: `${ROOM_SLOTS.pcFansSlot.topPct}%`,
              width: `${ROOM_SLOTS.pcFansSlot.widthPct}%`,
              height: `${ROOM_SLOTS.pcFansSlot.heightPct}%`,
              transformStyle: "preserve-3d",
              transform: "translateZ(14px) rotateY(10deg)",
            }}
          >
            {[0, 1, 2].map((f) => (
              <div
                key={f}
                className="w-[46%] aspect-square rounded-full border-2 border-purple-400/80 bg-slate-950/60 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.65)]"
              >
                <div
                  className="animate-pc-fan w-[68%] h-[68%] rounded-full border-2 border-dashed border-cyan-300/85"
                  style={{ animationDuration: f % 2 === 0 ? "1.4s" : "1.9s" }}
                />
              </div>
            ))}
          </div>

          {/* 3. REAL 3D ELEMENT B: BOUND HARDCOVER BOOK SPINE ON CENTER OAK SHELF */}
          {primaryBook && selectedBook?.slug !== primaryBook.slug && (
            <button
              type="button"
              onClick={() => handleInspectBook(primaryBook)}
              onMouseEnter={() => setHoveredSlug(primaryBook.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              aria-label={`Inspect ${primaryBook.title} book spine on shelf`}
              className="group absolute -translate-x-1/2 cursor-pointer focus:outline-none"
              style={{
                left: `${ROOM_SLOTS.bookSlot.leftPct}%`,
                bottom: `${ROOM_SLOTS.bookSlot.bottomPct}%`,
                width: `${ROOM_SLOTS.bookSlot.widthPct}%`,
                height: `${ROOM_SLOTS.bookSlot.heightPct}%`,
                transformStyle: "preserve-3d",
                transform:
                  hoveredSlug === primaryBook.slug
                    ? "translateZ(42px) translateY(-6px) rotateY(-22deg)"
                    : "translateZ(18px) rotateY(-6deg)",
                transition: "transform 320ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              {/* Floating Label Cue on Hover */}
              <span
                className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-forensic-hud font-semibold shadow-xl transition-opacity ${
                  hoveredSlug === primaryBook.slug
                    ? "opacity-100 bg-amber-400 text-slate-950"
                    : "opacity-85 bg-slate-950/90 border border-amber-400/50 text-amber-200"
                }`}
              >
                {primaryBook.title} • Click Binding
              </span>

              {/* 3D Book Container (Spine Front + Top Cream Paper Edges + Cloth Side Boards) */}
              <div
                className="relative w-full h-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Right Side Cloth Cover Board */}
                <div
                  className="absolute inset-y-0 right-0 w-[180%] origin-right bg-[#24103e] border border-amber-400/35 overflow-hidden"
                  style={{ transform: "rotateY(90deg)" }}
                >
                  <img
                    src={primaryBook.coverImage}
                    alt=""
                    className="w-full h-full object-cover opacity-80"
                  />
                </div>

                {/* Top Cream Recessed Paper Block */}
                <div
                  className="absolute top-[2%] inset-x-[8%] h-[170%] origin-top border border-stone-400/40"
                  style={{
                    transform: "rotateX(-90deg)",
                    background:
                      "repeating-linear-gradient(90deg, #ede4d1 0px, #ede4d1 2px, #cbbca2 2px, #cbbca2 4px)",
                  }}
                />

                {/* OUTWARD-FACING HARDCOVER SPINE / BINDING (ONLY SPINE VISIBLE ON SHELF!) */}
                <div
                  className="relative w-full h-full rounded-[3px] border border-amber-300/60 shadow-[0_14px_26px_rgba(0,0,0,0.85),0_0_24px_rgba(168,85,247,0.45)] flex flex-col items-center justify-between py-2.5 px-1 overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(90deg, #1d0c33 0%, #4b1d7f 35%, #5b2599 50%, #421770 72%, #19092b 100%)",
                  }}
                >
                  {/* Raised Top Gold Binding Bands */}
                  <div className="w-full space-y-1">
                    <div className="h-[3px] w-full bg-gradient-to-r from-amber-600 via-amber-200 to-amber-700 rounded-full" />
                    <div className="h-[1.5px] w-[80%] mx-auto bg-amber-300/75" />
                    <div className="text-center font-mono-dossier font-bold text-[8px] sm:text-[9px] text-amber-200 tracking-tighter">
                      {primaryBook.volumeNumber}
                    </div>
                  </div>

                  {/* Bold Embossed Spine Title Facing Reader */}
                  <div
                    className="my-auto font-cover-title font-bold text-[10px] sm:text-[12px] tracking-[0.14em] text-amber-100 uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap"
                    style={{ writingMode: "vertical-rl" }}
                  >
                    {primaryBook.title}
                  </div>

                  {/* Raised Bottom Gold Binding Bands */}
                  <div className="w-full space-y-1">
                    <div className="text-center font-mono-dossier text-[6.5px] text-purple-200 uppercase">
                      PATEL
                    </div>
                    <div className="h-[1.5px] w-[80%] mx-auto bg-amber-300/75" />
                    <div className="h-[3px] w-full bg-gradient-to-r from-amber-600 via-amber-200 to-amber-700 rounded-full" />
                  </div>
                </div>
              </div>
            </button>
          )}

          {/* 4. REAL 3D ELEMENT C: TOP-ANGLED STEAMING 68°C COFFEE CUP ON READING WOOD DESK */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${ROOM_SLOTS.coffeeSlot.leftPct}%`,
              top: `${ROOM_SLOTS.coffeeSlot.topPct}%`,
              width: `${ROOM_SLOTS.coffeeSlot.sizePct}%`,
              transformStyle: "preserve-3d",
              transform: "translateZ(26px)",
            }}
          >
            {/* Delicate Animated Steam Rising Above Coffee Cup */}
            <div className="flex justify-center gap-1.5 -mb-1.5">
              <span className="coffee-steam-wisp w-1.5 h-4 rounded-full bg-white/35 blur-[1.5px]" />
              <span
                className="coffee-steam-wisp w-1.5 h-5 rounded-full bg-white/30 blur-[1.5px]"
                style={{ animationDelay: "0.75s" }}
              />
            </div>

            {/* 3D Porcelain Cup Rim & Top-Down Espresso Surface on Saucer */}
            <div
              className="relative aspect-square rounded-full bg-[#e8e2d7] p-[11%] border border-stone-400/50 shadow-[0_12px_24px_rgba(0,0,0,0.8)]"
              style={{ transform: "rotateX(48deg)" }}
            >
              <div className="relative w-full h-full rounded-full bg-[#f7f4ee] p-[8%] border border-stone-300 shadow-inner">
                <img
                  src="/images/coffee-topview.jpg"
                  alt="Steaming 68 degree espresso cup on reading wood desk"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MINIMAL FPP TOP HUD BAR */}
      <header className="fixed top-3 inset-x-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-purple-500/40 text-xs font-forensic-hud text-slate-100 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-cover-title font-bold tracking-wider">
            Reading Study &amp; Gaming Room
          </span>
          <span className="hidden sm:inline text-[10px] font-mono-dossier text-amber-300 border-l border-slate-700 pl-2">
            2D Room + 3D Interactive
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {gyroSupported && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void toggleGyroLook();
              }}
              aria-pressed={gyroActive}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[10px] sm:text-[11px] font-forensic-hud transition cursor-pointer ${
                gyroActive
                  ? "bg-purple-600/85 border-purple-400 text-white shadow-lg"
                  : "bg-slate-950/75 hover:bg-slate-900 border-slate-700 text-slate-200"
              }`}
              title="Use phone gyroscope to pan around the room"
            >
              <Smartphone className="w-3 h-3 text-amber-300" />
              <span>{gyroActive ? "Gyro On" : "Gyro"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              gyroBaseRef.current = null;
              lookTargetRef.current = { yaw: 0, pitch: 0 };
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 hover:bg-slate-900 backdrop-blur-md border border-slate-700 text-[10px] sm:text-[11px] font-forensic-hud text-slate-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-purple-400" />
            <span className="hidden sm:inline">Center Look</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              cycleThemePreference();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/75 hover:bg-slate-900 backdrop-blur-md border border-slate-700 text-[10px] sm:text-[11px] font-forensic-hud text-slate-200 transition cursor-pointer"
            title="Cycle theme: Time-Auto, Device OS, Dark, or Light"
          >
            {themePref === "auto" ? (
              <>
                <Clock className="w-3 h-3 text-amber-300" />
                <span>Auto ({clockLabel})</span>
              </>
            ) : themePref === "device" ? (
              <>
                <Monitor className="w-3 h-3 text-cyan-300" />
                <span>Device ({nightRoom ? "Dark" : "Light"})</span>
              </>
            ) : nightRoom ? (
              <>
                <Moon className="w-3 h-3 text-purple-300" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3 h-3 text-amber-300" />
                <span>Light</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Subtle Bottom Instruction Strip */}
      {!selectedBook && (
        <div className="pointer-events-none fixed bottom-2.5 inset-x-4 z-20 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-slate-800 text-[10px] sm:text-[11px] font-forensic-hud text-slate-300">
            Look around or swipe • Click the 3D{" "}
            <strong className="text-amber-300">Midnight at Meridian</strong>{" "}
            binding on the oak bookshelf to inspect its cover
          </span>
        </div>
      )}

      {/* FLOATING 3D COVER OVERLAY WITH BLURRED 2D ROOM BEHIND + 2 ACTION BUTTONS */}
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
