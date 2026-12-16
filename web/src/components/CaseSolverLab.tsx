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
      data-no-flip="true"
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
            <h2 className="font-cipher-tech font-bold text-xl sm:text-2xl lg:text-3xl mb-1 uppercase">
              The Three-Ring Cipher Disc
            </h2>
            <p className="font-forensic-hud text-xs opacity-85 leading-relaxed mb-2 sm:mb-3">
              Rotate the inner brass ring <strong>three steps East</strong> so{" "}
              <strong>D</strong> aligns beneath <strong>A</strong>, or click
              any letter on the brass wheel to decode Box 09’s engraving.
            </p>
          </div>

          <CipherWheel2D shift={cipherShift} onShiftChange={setCipherShift} />

          <div className="flex items-center justify-center gap-2.5 mt-1">
            <button
              type="button"
              onClick={() => setCipherShift((s) => (s - 1 + 26) % 26)}
              className={`px-4 py-2 rounded-lg font-mono-dossier text-xs border transition cursor-pointer ${
                nightMode
                  ? "bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-100"
                  : "bg-white border-stone-300 hover:bg-stone-100 text-stone-800"
              }`}
            >
              -1 Step
            </button>
            <span
              className={`font-mono-dossier text-base font-bold min-w-[3rem] text-center ${
                nightMode ? "text-purple-300" : "text-purple-700"
              }`}
            >
              +{cipherShift}
            </span>
            <button
              type="button"
              onClick={() => setCipherShift((s) => (s + 1) % 26)}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono-dossier font-semibold text-xs transition cursor-pointer"
            >
              +1 East
            </button>
          </div>
        </div>
  );

  const rightPage = (
    <div
      data-no-flip="true"
      className={`${
        side === "both"
          ? `p-5 sm:p-8 lg:p-10 ${
              nightMode ? "book-spine-right-dark" : "book-spine-right"
            }`
          : "h-full"
      } flex flex-col justify-between gap-2`}
    >
          <div>
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-typewriter uppercase tracking-wider opacity-75 mb-1.5">
              <span>Detective’s Deduction Sheet</span>
              <span>Page 28</span>
            </div>

            {/* Live Decoded Output Box */}
            <div
              className={`rounded-xl border p-2.5 sm:p-3 mb-2.5 ${
                nightMode
                  ? "bg-slate-950/80 border-slate-800"
                  : "bg-stone-900 text-stone-100 border-stone-800"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[10px] font-mono-dossier text-purple-300 uppercase mb-0.5">
                <KeyRound className="w-3 h-3 shrink-0" />
                Lead Cylinder Engraving
              </div>
              <div className="font-mono-dossier text-xs tracking-[0.14em] text-slate-400 break-words">
                {CIPHER_WORDS}
              </div>
              <div className="mt-1.5 text-[10px] font-mono-dossier text-slate-400">
                Decoded Output (Shift {cipherShift} East):
              </div>
              <div
                className={`font-mono-dossier text-base sm:text-xl font-bold tracking-[0.1em] mt-0.5 break-words ${
                  cipherSolved ? "text-emerald-400" : "text-fuchsia-300"
                }`}
              >
                {decodedText}
              </div>
            </div>

            {/* 3 Deduction Questions */}
            <h3 className="font-typewriter text-base sm:text-lg mb-2">
              Solve the Two Colliding Crimes
            </h3>
            <div className="space-y-2 mb-2.5 font-forensic-hud">
              <div>
                <label className="block text-[10px] sm:text-xs font-typewriter uppercase tracking-wider opacity-85 mb-1">
                  1. Who is “Agent Rook”?
                </label>
                <select
                  value={redDriveThief}
                  onChange={(e) => setRedDriveThief(e.target.value)}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500 ${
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
                <label className="block text-[10px] sm:text-xs font-mono-dossier uppercase tracking-wider opacity-80 mb-1">
                  2. Who staged the fake diamond robbery?
                </label>
                <select
                  value={stagedRobbery}
                  onChange={(e) => setStagedRobbery(e.target.value)}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500 ${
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
                <label className="block text-[10px] sm:text-xs font-mono-dossier uppercase tracking-wider opacity-80 mb-1">
                  3. What detail broke Camera Four’s alibi?
                </label>
                <select
                  value={cameraFlaw}
                  onChange={(e) => setCameraFlaw(e.target.value)}
                  className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none focus:border-purple-500 ${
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

          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setChecked(true);
                  if (allSolved) {
                    suspenseAudio.playRevealSting();
                  }
                }}
                className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs sm:text-sm transition cursor-pointer shadow-lg shadow-purple-950/50"
              >
                Verify My Deduction
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset deduction console"
                className={`px-3 py-2 rounded-xl border text-xs font-mono-dossier inline-flex items-center gap-1 transition cursor-pointer ${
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
                className={`flex items-start gap-2.5 px-4 py-3 rounded-xl border text-xs ${
                  allSolved
                    ? nightMode
                      ? "bg-emerald-600/15 border-emerald-500/40 text-emerald-300"
                      : "bg-emerald-600/10 border-emerald-600/40 text-emerald-800"
                    : nightMode
                    ? "bg-rose-600/15 border-rose-500/40 text-rose-300"
                    : "bg-rose-600/10 border-rose-600/40 text-rose-800"
                }`}
              >
                {allSolved ? (
                  <div className="space-y-2.5 w-full">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        <strong>CASE CLOSED (4/4)</strong> — GENEVA DOCK FOUR unlocked! You saw through both crimes in the dark.
                      </span>
                    </div>
                    <div
                      className={`rounded-lg border px-3 py-2.5 text-[11px] leading-relaxed ${
                        nightMode
                          ? "bg-[#110b22]/90 border-purple-500/40 text-purple-200"
                          : "bg-slate-900 border-purple-600/40 text-purple-100"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-mono-dossier text-[10px] uppercase tracking-wider text-fuchsia-400 mb-1">
                        <Radio className="w-3 h-3 animate-pulse" />
                        Post-Credits Signal • Agent Rook (Mahek)
                      </div>
                      <p className="font-epigraph italic text-sm">
                        “Kabir is free, Ankita is safe, and Malhotra is still out there. Picture abhi baaki hai, Ayush—meet me in Mumbai.”
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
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
