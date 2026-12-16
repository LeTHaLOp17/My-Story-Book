"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Eraser, ImageDown, PenTool, Sparkles, Undo2 } from "lucide-react";

interface CraftLesson {
  title: string;
  badExample: string;
  goodExample: string;
  rule: string;
}

interface HandwritingSheet {
  sheetTitle: string;
  instruction: string;
  lines: string[];
}

interface HandwritingPracticePadProps {
  lessons: CraftLesson[];
  sheets: HandwritingSheet[];
  side?: "left" | "right" | "both";
  nightMode?: boolean;
}

interface PromptItem {
  label: string;
  sheetTitle: string;
  instruction: string;
  text: string | null;
  creativePrompt?: string;
}

export default function HandwritingPracticePad({
  lessons,
  sheets,
  side = "both",
  nightMode = true,
}: HandwritingPracticePadProps) {
  const promptItems: PromptItem[] = useMemo(() => {
    const items: PromptItem[] = [];
    sheets.forEach((s) => {
      s.lines.forEach((line, lineIdx) => {
        items.push({
          label: `Line ${items.length + 1}`,
          sheetTitle: `${s.sheetTitle} (${lineIdx + 1}/${s.lines.length})`,
          instruction: s.instruction,
          text: line,
        });
      });
    });
    items.push({
      label: "Free Write",
      sheetTitle: "Sheet 6: Write Your Own Detective Twist",
      instruction:
        "Use simple English and one physical clue (a warm cup, wet shoes, a missing shadow, or a stopped clock). Write cleanly between the lines!",
      text: null,
      creativePrompt:
        "A courier enters a locked elevator holding a dry black umbrella while a storm pours outside. In 2 to 4 short sentences, explain what the detective notices first—and why the courier is lying.",
    });
    return items;
  }, [sheets]);

  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [inkColor, setInkColor] = useState("#0f172a");
  const [penSize, setPenSize] = useState(2.6);
  const [isDrawing, setIsDrawing] = useState(false);
  const [canUndo, setCanUndo] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<ImageData[]>([]);
  const activeItem = promptItems[selectedPromptIdx] ?? promptItems[0];

  const drawGuideLines = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Crisp off-white paper card
    ctx.fillStyle = "#fcfbf7";
    ctx.fillRect(0, 0, w, h);

    // 2 practice tracks (each with 4 lines: ascender, midline dashed, baseline, descender)
    const tracks = [52, 182];
    tracks.forEach((y0, idx) => {
      const yTop = y0;
      const yMid = y0 + 26;
      const yBase = y0 + 54;
      const yDesc = y0 + 76;

      // Top line
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(20, yTop);
      ctx.lineTo(w - 20, yTop);
      ctx.stroke();

      // Mid dashed line
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(20, yMid);
      ctx.lineTo(w - 20, yMid);
      ctx.stroke();

      // Strong baseline
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(20, yBase);
      ctx.lineTo(w - 20, yBase);
      ctx.stroke();

      // Descender line
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, yDesc);
      ctx.lineTo(w - 20, yDesc);
      ctx.stroke();

      // Traceable light model text on the first track (auto-scaled so long lines never clip)
      if (idx === 0 && activeItem?.text) {
        ctx.fillStyle = "rgba(100, 116, 139, 0.32)";
        ctx.font = "600 31px Caveat, Georgia, serif";
        ctx.fillText(activeItem.text, 28, yBase - 1, w - 56);
      }
    });

    historyRef.current = [];
    setCanUndo(false);
  }, [activeItem]);

  useEffect(() => {
    drawGuideLines();
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (historyRef.current.length === 0) {
          drawGuideLines();
        }
      });
    }
  }, [drawGuideLines]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 30) {
      historyRef.current.shift();
    }
    setCanUndo(true);

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setCanUndo(historyRef.current.length > 0);
  };

  const handleSavePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    const slug = activeItem?.label.toLowerCase().replace(/\s+/g, "-") || "sheet";
    link.download = `midnight-at-meridian-${slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const activeLesson = lessons[selectedLessonIdx] ?? lessons[0];

  const craftSection = (
    <div
      className={
        side === "both"
          ? "bg-[#11141d]/95 backdrop-blur-xl border border-slate-700/70 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-10 mb-8 sm:mb-10 shadow-2xl"
          : "h-full flex flex-col justify-between gap-2"
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
        <div>
          <span
            className={`font-typewriter text-[10px] sm:text-xs tracking-wider uppercase ${
              nightMode ? "text-purple-400" : "text-purple-700"
            }`}
          >
            Part II • Crime Writing Craft Lab
          </span>
          <h2
            className={`font-chapter-heading font-bold text-lg sm:text-xl mt-0.5 ${
              nightMode ? "text-slate-100" : "text-stone-900"
            }`}
          >
            5 Secrets of Gripping Thriller Writing
          </h2>
        </div>
        <a
          href="/Midnight_at_Meridian_Story_and_Workbook.pdf"
          download
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[11px] transition shrink-0 shadow-md"
        >
          <Download className="w-3.5 h-3.5" />
          PDF
        </a>
      </div>

      {side === "left" ? (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="flex flex-wrap gap-1.5">
            {lessons.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedLessonIdx(i)}
                className={`px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-mono-dossier font-semibold transition cursor-pointer ${
                  selectedLessonIdx === i
                    ? "bg-purple-600 text-white shadow-sm"
                    : nightMode
                    ? "bg-[#171b26] text-slate-300 border border-slate-700 hover:border-purple-400"
                    : "bg-white text-stone-800 border border-stone-300 hover:border-purple-600"
                }`}
              >
                Secret #{i + 1}
              </button>
            ))}
          </div>

          {activeLesson && (
            <div
              className={`flex-1 min-h-0 rounded-2xl border p-2.5 sm:p-3.5 flex flex-col justify-between overflow-hidden ${
                nightMode
                  ? "bg-[#161a24]/95 border-slate-700/80 text-slate-100"
                  : "bg-white/95 border-stone-300 text-stone-900"
              }`}
            >
              <div className="space-y-2">
                <h3
                  className={`font-forensic-hud font-semibold text-xs sm:text-sm flex items-center gap-1.5 ${
                    nightMode ? "text-purple-300" : "text-purple-800"
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 shrink-0 ${nightMode ? "text-amber-400" : "text-amber-700"}`} />
                  {activeLesson.title}
                </h3>
                <div className="grid grid-cols-1 gap-2 text-[11px] sm:text-xs">
                  <div
                    className={`rounded-xl border p-2 ${
                      nightMode
                        ? "bg-rose-950/35 border-rose-500/30"
                        : "bg-rose-50 border-rose-200"
                    }`}
                  >
                    <div
                      className={`font-mono-dossier text-[9.5px] font-bold mb-0.5 ${
                        nightMode ? "text-rose-400" : "text-rose-700"
                      }`}
                    >
                      FLAT WRITING
                    </div>
                    <p className="leading-snug opacity-95">
                      “{activeLesson.badExample}”
                    </p>
                  </div>
                  <div
                    className={`rounded-xl border p-2 ${
                      nightMode
                        ? "bg-emerald-950/35 border-emerald-500/30"
                        : "bg-emerald-50 border-emerald-200"
                    }`}
                  >
                    <div
                      className={`font-mono-dossier text-[9.5px] font-bold mb-0.5 ${
                        nightMode ? "text-emerald-400" : "text-emerald-700"
                      }`}
                    >
                      THRILLER CRAFT
                    </div>
                    <p className="leading-snug">
                      “{activeLesson.goodExample}”
                    </p>
                  </div>
                </div>
              </div>
              <p
                className={`mt-2 pt-2 border-t text-[11px] sm:text-xs leading-snug ${
                  nightMode ? "border-slate-700/70" : "border-stone-200"
                }`}
              >
                <strong className={nightMode ? "text-amber-300" : "text-purple-800"}>
                  Rule:
                </strong>{" "}
                {activeLesson.rule}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((ls, i) => (
            <div
              key={i}
              className="bg-[#150e28]/85 border border-purple-900/50 rounded-2xl p-4 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-forensic-hud font-semibold text-purple-300 text-sm sm:text-base mb-2.5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-fuchsia-400" />
                  {ls.title}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="bg-rose-950/35 border border-rose-500/25 rounded-xl p-2.5">
                    <div className="font-mono-dossier text-[10px] text-rose-400 mb-1">
                      FLAT WRITING
                    </div>
                    <p className="text-slate-300">“{ls.badExample}”</p>
                  </div>
                  <div className="bg-emerald-950/35 border border-emerald-500/25 rounded-xl p-2.5">
                    <div className="font-mono-dossier text-[10px] text-emerald-400 mb-1">
                      THRILLER CRAFT
                    </div>
                    <p className="text-slate-100">“{ls.goodExample}”</p>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 pt-2.5 border-t border-purple-900/40 text-xs text-slate-300">
                <strong className="text-fuchsia-200">Rule:</strong> {ls.rule}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const studioSection = (
    <div
      className={
        side === "both"
          ? "bg-[#11141d]/95 backdrop-blur-xl border border-slate-700/70 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-10 shadow-2xl"
          : "h-full flex flex-col justify-between gap-2"
      }
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className={`font-forensic-hud text-[10px] tracking-widest uppercase flex items-center gap-1.5 ${
                nightMode ? "text-purple-400" : "text-purple-700"
              }`}
            >
              <PenTool className={`w-3 h-3 ${nightMode ? "text-amber-400" : "text-amber-700"}`} />
              Interactive Penmanship Studio
            </span>
            <h2
              className={`font-handwriting font-bold text-xl sm:text-2xl ${
                nightMode ? "text-slate-100" : "text-stone-900"
              }`}
            >
              Practice Handwriting On Screen
            </h2>
          </div>

          <select
            aria-label="Practice Sheet Selector"
            value={selectedPromptIdx}
            onChange={(e) => setSelectedPromptIdx(Number(e.target.value))}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono-dossier ${
              nightMode
                ? "bg-slate-800 border-slate-600 text-slate-100"
                : "bg-white border-stone-300 text-stone-900"
            }`}
          >
            {promptItems.map((item, idx) => (
              <option key={idx} value={idx}>
                {item.label} • {item.sheetTitle.slice(0, 22)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {["#0f172a", "#1d4ed8", "#991b1b"].map((col) => (
            <button
              key={col}
              type="button"
              aria-label={`Ink color ${col}`}
              onClick={() => setInkColor(col)}
              style={{ backgroundColor: col }}
              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                inkColor === col
                  ? "border-amber-400 scale-110"
                  : nightMode
                  ? "border-white/40"
                  : "border-stone-400"
              }`}
            />
          ))}
          <select
            value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            className={`rounded-lg border px-2 py-0.5 text-[10px] ${
              nightMode
                ? "bg-slate-900 border-slate-700 text-slate-200"
                : "bg-white border-stone-300 text-stone-900"
            }`}
          >
            <option value={2}>Fine (2px)</option>
            <option value={2.6}>Med (2.6px)</option>
            <option value={4}>Broad (4px)</option>
          </select>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              nightMode
                ? "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700"
                : "bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300"
            }`}
          >
            <Undo2 className="w-3 h-3" />
            Undo
          </button>
          <button
            type="button"
            onClick={drawGuideLines}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] cursor-pointer ${
              nightMode
                ? "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700"
                : "bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300"
            }`}
          >
            <Eraser className="w-3 h-3" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-[10px] font-semibold text-white cursor-pointer"
          >
            <ImageDown className="w-3 h-3" />
            Save
          </button>
        </div>
      </div>

      {/* Active Sheet Guide Banner */}
      {activeItem && (
        <div
          className={`rounded-xl border px-3 py-1.5 text-[11px] shrink-0 ${
            nightMode
              ? "bg-[#161a24]/92 border-slate-700/80 text-slate-200"
              : "bg-white/95 border-stone-300 text-stone-800"
          }`}
        >
          <div
            className={`font-mono-dossier text-[10px] font-semibold ${
              nightMode ? "text-purple-300" : "text-purple-800"
            }`}
          >
            {activeItem.sheetTitle}
          </div>
          <p className="leading-snug opacity-90 mt-0.5">
            {activeItem.instruction}
          </p>
        </div>
      )}

      <div
        data-no-flip="true"
        data-no-swipe="true"
        className="flex-1 min-h-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className={`rounded-xl overflow-hidden border-2 shadow-inner max-h-[36dvh] max-w-full w-auto aspect-[44/15] ${
            nightMode ? "border-slate-600" : "border-stone-400"
          }`}
        >
          <canvas
            ref={canvasRef}
            width={880}
            height={300}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-full block touch-none cursor-crosshair"
          />
        </div>
      </div>
      {side === "right" && (
        <div className="shrink-0 flex items-center justify-between text-[10px] font-typewriter opacity-70 pt-0.5">
          <span>Draw with mouse or touch above</span>
          <span>Click margin or → to close Back Cover</span>
        </div>
      )}
    </div>
  );

  if (side === "left") return craftSection;
  if (side === "right") return studioSection;

  return (
    <section
      id="workbook"
      className="scroll-mt-28 lg:scroll-mt-20 relative z-10 max-w-5xl mx-auto px-3 sm:px-6 py-12 sm:py-20"
    >
      {craftSection}
      {studioSection}
    </section>
  );
}
