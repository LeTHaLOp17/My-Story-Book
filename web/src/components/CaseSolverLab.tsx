"use client";

import React, { useState } from "react";
import { CheckCircle2, KeyRound, Radio, RotateCcw, ShieldAlert } from "lucide-react";
import CipherWheel2D from "./CipherWheel2D";
import { suspenseAudio } from "@/lib/suspenseAudio";

interface CaseSolverLabProps {
  nightMode: boolean;
  side?: "left" | "right" | "both";
  cipherShift?: number;
  onCipherShiftChange?: (next: number | ((prev: number) => number)) => void;
}

const CIPHER_WORDS = "JHQHYD GRFN IRXU";

function decodeCaesar(text: string, shift: number): string {
  return text
    .split("")
    .map((ch) => {
      if (ch < "A" || ch > "Z") return ch;
      const code = ch.charCodeAt(0) - 65;
      const decoded = (code - shift + 26) % 26;
      return String.fromCharCode(65 + decoded);
    })
    .join("");
}

export default function CaseSolverLab({
  nightMode,
  side = "both",
  cipherShift: controlledShift,
  onCipherShiftChange,
}: CaseSolverLabProps) {
  const [internalShift, setInternalShift] = useState(0);
  const cipherShift = controlledShift ?? internalShift;
  const setCipherShift = onCipherShiftChange ?? setInternalShift;
  const [redDriveThief, setRedDriveThief] = useState("");
  const [stagedRobbery, setStagedRobbery] = useState("");
  const [cameraFlaw, setCameraFlaw] = useState("");
  const [checked, setChecked] = useState(false);

  const decodedText = decodeCaesar(CIPHER_WORDS, cipherShift);
  const cipherSolved = cipherShift === 3;
  const score =
    (cipherSolved ? 1 : 0) +
    (redDriveThief === "mahek" ? 1 : 0) +
    (stagedRobbery === "ashish" ? 1 : 0) +
    (cameraFlaw === "fountain" ? 1 : 0);
  const allSolved = score === 4;

  const getHintMessage = () => {
    if (!cipherSolved) {
      return "Step 1: Spin the brass cipher wheel to +3 East (D aligns to A) to reveal the pickup address.";
    }
    if (redDriveThief !== "mahek") {
      return "Check who unlocked the torpedo capsule at Geneva Dock Four and posed as the concert violinist.";
    }
    if (stagedRobbery !== "ashish") {
      return "Think about whose espresso was still 68°C and whose watch date wheel was halfway between 14 and 15.";
    }
    return "Inspect Camera Four's courtyard background behind Mahek at 11:42 PM.";
  };

  const handleReset = () => {
    setCipherShift(0);
    setRedDriveThief("");
    setStagedRobbery("");
    setCameraFlaw("");
    setChecked(false);
  };

  const leftPage = (
    <div
      className={`${
        side === "both"
          ? `p-5 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r ${
              nightMode
                ? "border-purple-900/50 book-spine-left-dark"
                : "border-purple-200 book-spine-left"
            }`
          : "h-full"
      } flex flex-col justify-between gap-2`}
    >
          <div>
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-cipher-tech font-semibold uppercase tracking-widest opacity-75 mb-1.5">
              <span>Interactive Appendix A</span>
              <span>Page 27</span>
            </div>
            <h2 className="font-cipher-tech font-bold text-lg sm:text-2xl mb-1 uppercase">
              The Three-Ring Cipher Disc
            </h2>
            <p className="font-forensic-hud text-[11px] sm:text-xs opacity-85 leading-snug mb-1">
              Turn inner ring <strong>+3 East</strong> (<strong>D → A</strong>) to decode Box 09&apos;s engraving.
            </p>
          </div>

          <div data-no-flip="true" data-no-swipe="true">
            <CipherWheel2D shift={cipherShift} onShiftChange={setCipherShift} />
          </div>

          <div className="flex items-center justify-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => setCipherShift((s) => (s - 1 + 26) % 26)}
              className={`px-3 py-1.5 rounded-lg font-mono-dossier text-xs border transition cursor-pointer ${
                nightMode
                  ? "bg-slate-800 border-slate-600 hover:bg-slate-700 text-slate-100"
                  : "bg-white border-stone-300 hover:bg-stone-100 text-stone-800"
              }`}
            >
              -1 Step
            </button>
            <span
              className={`font-mono-dossier text-sm font-bold min-w-[2.5rem] text-center ${
                nightMode ? "text-purple-300" : "text-purple-700"
              }`}
            >
              +{cipherShift}
            </span>
            <button
              type="button"
              onClick={() => setCipherShift((s) => (s + 1) % 26)}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono-dossier font-semibold text-xs transition cursor-pointer"
            >
              +1 East
            </button>
          </div>
        </div>
  );

  const rightPage = (
    <div
      className={`${
        side === "both"
          ? `p-5 sm:p-8 lg:p-10 ${
              nightMode ? "book-spine-right-dark" : "book-spine-right"
            }`
          : "h-full"
      } flex flex-col justify-between gap-1.5`}
    >
          <div>
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-typewriter uppercase tracking-wider opacity-75 mb-1">
              <span>Detective’s Deduction Sheet</span>
              <span>Page 28</span>
            </div>

            {/* Live Decoded Output Box */}
            <div
              className={`rounded-xl border p-2 sm:p-2.5 mb-2 ${
                nightMode
                  ? "bg-[#161a24] border-slate-700 text-slate-100"
                  : "bg-white border-stone-300 text-stone-900"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-dossier uppercase mb-0.5">
                <span className={`inline-flex items-center gap-1 ${nightMode ? "text-purple-400" : "text-purple-700"}`}>
                  <KeyRound className="w-3 h-3 shrink-0" />
                  Engraving ({CIPHER_WORDS})
                </span>
                <span className="opacity-70">Shift +{cipherShift} East</span>
              </div>
              <div
                className={`font-mono-dossier text-base sm:text-lg font-bold tracking-[0.12em] break-words ${
                  cipherSolved
                    ? nightMode
                      ? "text-emerald-400"
                      : "text-emerald-700"
                    : nightMode
                    ? "text-amber-300"
                    : "text-purple-700"
                }`}
              >
                {decodedText}
              </div>
            </div>

            {/* 3 Deduction Questions compactly arranged */}
            <h3 className="font-typewriter text-sm sm:text-base font-bold mb-1.5">
              Solve the Two Colliding Crimes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-2 font-forensic-hud">
              <div>
                <label className="block text-[10px] font-typewriter uppercase tracking-wider opacity-85 mb-0.5">
                  1. “Agent Rook”?
                </label>
                <select
                  value={redDriveThief}
                  onChange={(e) => setRedDriveThief(e.target.value)}
                  className={`w-full rounded-lg border px-2 py-1 text-[11px] sm:text-xs focus:outline-none focus:border-purple-500 ${
                    nightMode
                      ? "bg-slate-900 border-slate-700 text-slate-100"
                      : "bg-white border-stone-300 text-stone-900"
                  }`}
                >
                  <option value="">Select suspect...</option>
                  <option value="ashish">Ashish Patel</option>
                  <option value="mayank">Mayank Patel</option>
                  <option value="mahek">Mahek Kapoor</option>
                  <option value="ankita">Dr. Ankita Verma</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono-dossier uppercase tracking-wider opacity-80 mb-0.5">
                  2. Staged diamond heist?
                </label>
                <select
                  value={stagedRobbery}
                  onChange={(e) => setStagedRobbery(e.target.value)}
                  className={`w-full rounded-lg border px-2 py-1 text-[11px] sm:text-xs focus:outline-none focus:border-purple-500 ${
                    nightMode
                      ? "bg-slate-900 border-slate-700 text-slate-100"
                      : "bg-white border-stone-300 text-stone-900"
                  }`}
                >
                  <option value="">Select suspect...</option>
                  <option value="ashish">Ashish Patel</option>
                  <option value="mayank">Mayank Patel</option>
                  <option value="mahek">Mahek Kapoor</option>
                  <option value="ankita">Dr. Ankita Verma</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono-dossier uppercase tracking-wider opacity-80 mb-0.5">
                  3. Clue that broke Camera Four&apos;s 11:42 PM alibi?
                </label>
                <select
                  value={cameraFlaw}
                  onChange={(e) => setCameraFlaw(e.target.value)}
                  className={`w-full rounded-lg border px-2 py-1 text-[11px] sm:text-xs focus:outline-none focus:border-purple-500 ${
                    nightMode
                      ? "bg-slate-900 border-slate-700 text-slate-100"
                      : "bg-white border-stone-300 text-stone-900"
                  }`}
                >
                  <option value="">Select clue...</option>
                  <option value="watch">Watch date wheel at 11:39</option>
                  <option value="fountain">Dry garden fountain (off)</option>
                  <option value="dust">White gypsum dust on cuff</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setChecked(true);
                  if (allSolved) {
                    suspenseAudio.playRevealSting();
                  }
                }}
                className="flex-1 py-1.5 sm:py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition cursor-pointer shadow-md"
              >
                Verify My Deduction
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset deduction console"
                className={`px-3 py-1.5 sm:py-2 rounded-xl border text-xs font-mono-dossier inline-flex items-center gap-1 transition cursor-pointer ${
                  nightMode
                    ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200"
                    : "bg-white border-stone-300 hover:bg-stone-100 text-stone-700"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {checked && (
              <div
                className={`flex items-start gap-2 px-3 py-2 rounded-xl border text-[11px] leading-snug ${
                  allSolved
                    ? nightMode
                      ? "bg-emerald-950/50 border-emerald-500/45 text-emerald-200"
                      : "bg-emerald-50 border-emerald-400 text-emerald-900"
                    : nightMode
                    ? "bg-rose-950/45 border-rose-500/45 text-rose-200"
                    : "bg-rose-50 border-rose-300 text-rose-900"
                }`}
              >
                {allSolved ? (
                  <div className="space-y-1 w-full">
                    <div className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>CASE CLOSED (4/4)</strong> — GENEVA DOCK FOUR unlocked!
                      </span>
                    </div>
                    <p className="font-epigraph italic text-xs opacity-95">
                      Post-Credits • Agent Rook: “Meet me in Mumbai.”
                    </p>
                  </div>
                ) : (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>{score}/4 verified.</strong> {getHintMessage()}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
  );

  if (side === "left") return leftPage;
  if (side === "right") return rightPage;

  return (
    <section id="solver" className="scroll-mt-28 lg:scroll-mt-20 max-w-6xl mx-auto px-3 sm:px-6 my-10 sm:my-16">
      <div
        className={`grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border ${
          nightMode
            ? "border-purple-500/30 book-page-paper-dark text-slate-100"
            : "border-purple-900/20 book-page-paper text-slate-900"
        }`}
      >
        {leftPage}
        {rightPage}
      </div>
    </section>
  );
}
