"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Clock, Compass, Monitor, Moon, RotateCcw, Smartphone, Sun } from "lucide-react";
import type { BookCatalogEntry } from "@/types/book";
import BookInspectModal from "./BookInspectModal";
import { buildRoomScene, type BuiltRoomScene } from "./buildRoomScene";
import { suspenseAudio } from "@/lib/suspenseAudio";
import { useThemePreference } from "@/lib/useThemePreference";

interface FppGamingRoomProps {
  books: BookCatalogEntry[];
}

export default function FppGamingRoom({ books }: FppGamingRoomProps) {
  const router = useRouter();
  const mountRef = useRef<HTMLDivElement>(null);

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

  const selectedRef = useRef<BookCatalogEntry | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const nightRef = useRef(true);
  const roomRef = useRef<BuiltRoomScene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const gyroBaseRef = useRef<{ alpha: number; beta: number; gamma: number } | null>(null);

  // Smooth FPP eye look targets (yaw in radians left/right, pitch up/down)
  const lookTargetRef = useRef({ yaw: 0, pitch: 0 });
  const lookCurrentRef = useRef({ yaw: 0, pitch: 0 });
  const pointerNdcRef = useRef(new THREE.Vector2(99, 99));
  const dragStartRef = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    selectedRef.current = selectedBook;
  }, [selectedBook]);

  useEffect(() => {
    nightRef.current = nightRoom;
    roomRef.current?.setTheme(nightRoom);
  }, [nightRoom]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const coarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    const hasOrientation = "DeviceOrientationEvent" in window;
    setGyroSupported(hasOrientation && (coarse || window.innerWidth < 1024));
  }, []);

  useEffect(() => {
    if (!gyroActive) {
      gyroBaseRef.current = null;
      return;
    }

    const wrapAngleDelta = (cur: number, base: number) => {
      return ((cur - base + 540) % 360) - 180;
    };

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
      const dYawDeg = wrapAngleDelta(a, gyroBaseRef.current.alpha);
      const dPitchDeg = isLandscape
        ? wrapAngleDelta(g, gyroBaseRef.current.gamma)
        : wrapAngleDelta(b, gyroBaseRef.current.beta);

      const yawRad = THREE.MathUtils.degToRad(dYawDeg) * 0.9;
      const pitchRad = THREE.MathUtils.degToRad(dPitchDeg) * 0.65;

      lookTargetRef.current = {
        yaw: Math.max(-0.66, Math.min(0.66, yawRad)),
        pitch: Math.max(-0.24, Math.min(0.24, pitchRad)),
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
      // Permission blocked or unsupported in non-HTTPS context
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const initAspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(
      initAspect < 0.85 ? 68 : 54,
      initAspect,
      0.1,
      25
    );
    const eyePos = new THREE.Vector3(0, 1.36, 1.72);
    camera.position.copy(eyePos);
    cameraRef.current = camera;

    const built = buildRoomScene(books, nightRef.current, renderer);
    roomRef.current = built;

    // HDR EffectComposer with subtle UnrealBloom + ACES OutputPass
    const rt = new THREE.WebGLRenderTarget(
      container.clientWidth,
      container.clientHeight,
      { type: THREE.HalfFloatType, samples: 4 }
    );
    const composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    composer.setSize(container.clientWidth, container.clientHeight);
    const renderPass = new RenderPass(built.scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.22,
      0.45,
      0.88
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    const raycaster = new THREE.Raycaster();
    const shelfPullZ = new Map<string, number>();
    books.forEach((b) => shelfPullZ.set(b.slug, 0.075));

    let rafId = 0;
    const baseLookDir = new THREE.Vector3(0, -0.02, -1).normalize();
    const euler = new THREE.Euler(0, 0, 0, "YXZ");

    const animate = (timeMs: number) => {
      rafId = window.requestAnimationFrame(animate);
      const t = timeMs * 0.001;

      // Smooth damped FPP head rotation
      lookCurrentRef.current.yaw +=
        (lookTargetRef.current.yaw - lookCurrentRef.current.yaw) * 0.085;
      lookCurrentRef.current.pitch +=
        (lookTargetRef.current.pitch - lookCurrentRef.current.pitch) * 0.085;

      // Subtle breathing sway when idle inside FPP
      const breathY = Math.sin(t * 1.4) * 0.004;
      camera.position.set(eyePos.x, eyePos.y + breathY, eyePos.z);

      euler.set(
        lookCurrentRef.current.pitch - 0.04,
        lookCurrentRef.current.yaw,
        0,
        "YXZ"
      );
      const lookVec = baseLookDir.clone().applyEuler(euler);
      camera.lookAt(camera.position.clone().add(lookVec));

      // Spin PC case fans smoothly
      built.fanRotors.forEach((rotor, idx) => {
        rotor.rotation.z += idx % 2 === 0 ? 0.14 : 0.11;
      });

      // Gentle rising espresso steam wisps
      built.steamWisps.forEach((wisp, idx) => {
        const phase = (t * 0.65 + idx * 0.34) % 1;
        wisp.position.y = 0.095 + phase * 0.11;
        wisp.position.x = (idx - 1) * 0.011 + Math.sin(t * 2 + idx) * 0.006;
        wisp.scale.setScalar(0.85 + phase * 0.55);
      });

      // Raycast shelf book spines while in room mode
      let hitSlug: string | null = null;
      if (!selectedRef.current) {
        raycaster.setFromCamera(pointerNdcRef.current, camera);
        const hits = raycaster.intersectObjects(built.interactiveMeshes, false);
        if (hits.length > 0) {
          const slug = hits[0].object.userData?.bookSlug as string | undefined;
          if (slug) hitSlug = slug;
        }
      }

      if (hitSlug !== hoveredRef.current) {
        hoveredRef.current = hitSlug;
        setHoveredSlug(hitSlug);
      }

      // Slide hovered spine subtly out of shelf toward reader
      built.bookGroupMap.forEach((group, slug) => {
        const isSelected = selectedRef.current?.slug === slug;
        const targetZ = isSelected ? 0.27 : hitSlug === slug ? 0.155 : 0.075;
        const curZ = shelfPullZ.get(slug) ?? 0.075;
        const nextZ = curZ + (targetZ - curZ) * 0.14;
        shelfPullZ.set(slug, nextZ);
        group.position.z = nextZ;
        group.visible = !isSelected;
      });

      const targetHoverIntensity = hitSlug && !selectedRef.current ? 1.8 : 0;
      built.hoverLight.intensity +=
        (targetHoverIntensity - built.hoverLight.intensity) * 0.14;

      composer.render();
    };

    rafId = window.requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const asp = w / h;
      camera.fov = asp < 0.85 ? 68 : 54;
      camera.aspect = asp;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
      composer.dispose();
      rt.dispose();
      built.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      roomRef.current = null;
      cameraRef.current = null;
    };
  }, [books]);

  const updatePointerNdc = (clientX: number, clientY: number) => {
    const el = mountRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerNdcRef.current.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedBook) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: lookTargetRef.current.yaw,
      pitch: lookTargetRef.current.pitch,
      moved: false,
    };
    updatePointerNdc(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedBook) return;
    updatePointerNdc(e.clientX, e.clientY);

    if (dragStartRef.current && e.buttons === 1) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStartRef.current.moved = true;
      }
      lookTargetRef.current = {
        yaw: Math.max(-0.56, Math.min(0.56, dragStartRef.current.yaw + dx * 0.0024)),
        pitch: Math.max(-0.18, Math.min(0.2, dragStartRef.current.pitch - dy * 0.0018)),
      };
      return;
    }

    // Smooth mouse-look across the whole room without needing drag
    if (e.pointerType === "mouse") {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      lookTargetRef.current = {
        yaw: Math.max(-0.48, Math.min(0.48, -nx * 0.42)),
        pitch: Math.max(-0.16, Math.min(0.18, -ny * 0.14)),
      };
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDrag = dragStartRef.current?.moved ?? false;
    dragStartRef.current = null;
    if (selectedBook || wasDrag) return;

    updatePointerNdc(e.clientX, e.clientY);

    let clickedSlug: string | null = hoveredSlug;
    if (roomRef.current && cameraRef.current) {
      const clickRay = new THREE.Raycaster();
      clickRay.setFromCamera(pointerNdcRef.current, cameraRef.current);
      const hits = clickRay.intersectObjects(
        roomRef.current.interactiveMeshes,
        false
      );
      clickedSlug =
        hits.length > 0
          ? ((hits[0].object.userData?.bookSlug as string | undefined) ?? null)
          : null;
    }

    const targetBook = clickedSlug
      ? books.find((b) => b.slug === clickedSlug)
      : null;
    if (targetBook) {
      suspenseAudio.playPageTurn("next");
      setPlacingBook(false);
      setSelectedBook(targetBook);
    }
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

  const hoveredBook = hoveredSlug
    ? books.find((b) => b.slug === hoveredSlug)
    : null;

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden select-none ${
        nightRoom ? "bg-[#07080f]" : "bg-[#261f1a]"
      } ${hoveredSlug && !selectedBook ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
    >
      {/* REAL 3D WEBGL FPP ROOM CANVAS */}
      <div
        ref={mountRef}
        className={`w-full h-full transition-all duration-500 ${
          selectedBook && !placingBook ? "blur-[7px] scale-[1.02]" : "blur-0 scale-100"
        }`}
      />

      {/* Minimal First-Person HUD Overlay */}
      <header className="fixed top-3 inset-x-4 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-purple-500/40 text-xs font-forensic-hud text-slate-100 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-cover-title font-bold tracking-wider">
            Reading Study &amp; Gaming Room
          </span>
          <span className="hidden sm:inline text-[10px] font-mono-dossier text-amber-300 border-l border-slate-700 pl-2">
            3D FPP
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
              title="Use phone gyroscope to look around"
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

      {/* Subtle First-Person Reticle */}
      {!selectedBook && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/35 ring-2 ring-purple-400/25 z-20"
        />
      )}

      {/* Hover Tooltip When Aiming at Book Binding/Spine on Walnut Shelf */}
      {hoveredBook && !selectedBook && (
        <div className="pointer-events-none fixed bottom-12 inset-x-4 z-30 flex justify-center">
          <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 backdrop-blur-md border border-amber-400/60 text-xs font-forensic-hud text-slate-100 shadow-xl">
            <span className="text-amber-300 font-semibold">
              {hoveredBook.volumeNumber}: {hoveredBook.title}
            </span>{" "}
            — Click book binding to pull out &amp; inspect cover
          </div>
        </div>
      )}

      {/* Minimal Bottom Instruction Strip */}
      {!selectedBook && !hoveredBook && (
        <div className="pointer-events-none fixed bottom-2.5 inset-x-4 z-20 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-slate-800 text-[10px] sm:text-[11px] font-forensic-hud text-slate-300">
            Look around with mouse or drag • Click the bound spine on the center
            bookshelf to inspect the cover
          </span>
        </div>
      )}

      {/* Floating Hardcover Inspection Overlay (Blurred FPP Room Behind + 2 Buttons) */}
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
