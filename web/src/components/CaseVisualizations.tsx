"use client";

import React, { useState } from "react";
import { Activity, Clock, Thermometer, Watch } from "lucide-react";

interface CaseVisualizationsProps {
  nightMode: boolean;
  embedded?: boolean;
}

const TIMELINE_EVENTS = [
  {
    time: "10:25 PM",
    title: "Rehearsal Loop & Courier Ambush",
    detail:
      "Mahek records Camera Four while the courtyard fountain is OFF—shortly before Malhotra's hitman silences courier Henri Laurent downstairs.",
    tag: "CAMERA 4 DECOY",
  },
  {
    time: "11:00 PM",
    title: "City Fountain Timer & Charter Check",
    detail:
      "Geneva timers blast the fountain ON—while Prerna Verma's charter ledger flags Ashish's forged 9:40 PM Zurich transfer.",
    tag: "FORENSIC FLAW",
  },
  {
    time: "11:40 PM",
    title: "Fireworks Mask Cryo Trap & Sniper",
    detail:
      "Chief Mayank opens the ceiling shaft for Mahek's crawler while a sniper fires into the oak library, forcing Ayush to shield Prerna.",
    tag: "400g SWAP + AMBUSH",
  },
  {
    time: "12:02 AM",
    title: "Ashish Stages Midnight Robbery",
    detail:
      "Cornered by Prerna's Jaipur seal and Vijay Kumar's Caliber 440 midnight claw call, Ashish rewinds his broken watch back to 11:39 PM.",
    tag: "ZERO-SECOND LIE",
  },
];

export default function CaseVisualizations({
  nightMode,
  embedded = false,
}: CaseVisualizationsProps) {
  const [activeTab, setActiveTab] = useState<"blueprint" | "timeline" | "forensics">(
    "blueprint"
  );
  const [activeStep, setActiveStep] = useState(0);

  const innerContent = (
    <div data-no-flip="true">
      <div className="flex flex-col gap-2 mb-3">
        <div>
          <div
            className={`font-typewriter text-[10px] sm:text-xs uppercase tracking-wider mb-0.5 ${
              nightMode ? "text-purple-300" : "text-purple-700"
            }`}
          >
            Interactive Crime Visualizations • Ayush&apos;s Case Board
          </div>
          <h2
            className={`font-cipher-tech font-bold uppercase ${
              embedded ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
            }`}
          >
            Visual Crime Reconstruction
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["blueprint", "Vault Cutaway"],
              ["timeline", "Midnight Timeline"],
              ["forensics", "68°C & Watch Lab"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-forensic-hud font-semibold transition cursor-pointer ${
                    activeTab === key
                      ? "bg-purple-600 text-white shadow-md"
                      : nightMode
                      ? "bg-slate-800/90 text-slate-200 border border-slate-700 hover:border-purple-400"
                      : "bg-white text-stone-800 border border-stone-300 hover:border-purple-600"
                  }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Interactive Vault Cutaway Diagram */}
      {activeTab === "blueprint" && (
        <div
          className={`grid grid-cols-1 ${
            embedded ? "" : "lg:grid-cols-12"
          } gap-4 items-center`}
        >
          <div
            className={`${
              embedded ? "" : "lg:col-span-8"
            } rounded-xl overflow-hidden border ${
              nightMode ? "border-slate-700 bg-[#080a10]" : "border-stone-300 bg-[#0d1018]"
            } p-2`}
          >
              <svg
                viewBox="0 0 640 280"
                className={`w-full ${embedded ? "max-h-[165px] h-auto" : "h-auto"}`}
                role="img"
                aria-label="Meridian Vault 18cm Cryo Shaft Cross-Section Blueprint"
              >
                <defs>
                  <linearGradient id="purpleShaft" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4c1d95" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#6d28d9" />
                  </linearGradient>
                </defs>
                <rect width="640" height="280" rx="10" fill="#080511" />
                <g stroke="#22163b" strokeWidth="1">
                  <line x1="0" y1="70" x2="640" y2="70" />
                  <line x1="0" y1="140" x2="640" y2="140" />
                  <line x1="0" y1="210" x2="640" y2="210" />
                  <line x1="160" y1="0" x2="160" y2="280" />
                  <line x1="320" y1="0" x2="320" y2="280" />
                  <line x1="480" y1="0" x2="480" y2="280" />
                </g>

                {/* 18cm Cryo Pipe */}
                <rect
                  x="40"
                  y="28"
                  width="560"
                  height="28"
                  rx="6"
                  fill="#170e2e"
                  stroke="url(#purpleShaft)"
                  strokeWidth="2"
                />
                <text
                  x="320"
                  y="46"
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="monospace"
                  fill="#e9d5ff"
                  fontWeight="700"
                >
                  18cm LIQUID-NITROGEN SHAFT (WINCH CABLE + MICRO-CRAWLER PATH)
                </text>

                {/* Control Booth */}
                <rect
                  x="36"
                  y="92"
                  width="156"
                  height="156"
                  rx="8"
                  fill="#120b24"
                  stroke="#9333ea"
                  strokeWidth="2"
                />
                <text
                  x="114"
                  y="116"
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="monospace"
                  fill="#d8b4fe"
                  fontWeight="700"
                >
                  CONTROL BOOTH
                </text>
                <text
                  x="114"
                  y="142"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#f3e8ff"
                >
                  Ashish Patel
                </text>
                <text
                  x="114"
                  y="165"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fill="#f0abfc"
                >
                  Espresso: 68°C
                </text>
                <text
                  x="114"
                  y="186"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fill="#f0abfc"
                >
                  Watch: 11:39 PM
                </text>
                <text
                  x="114"
                  y="206"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fill="#c084fc"
                >
                  Date: 14 → 15 (12:00!)
                </text>

                {/* Laser Corridor */}
                <rect
                  x="212"
                  y="92"
                  width="136"
                  height="156"
                  rx="8"
                  fill="#0e091b"
                  stroke="#4c1d95"
                  strokeWidth="1.5"
                />
                <line x1="220" y1="112" x2="340" y2="220" stroke="#e879f9" strokeWidth="1.6" />
                <line x1="220" y1="220" x2="340" y2="112" stroke="#e879f9" strokeWidth="1.6" />
                <line x1="220" y1="166" x2="340" y2="166" stroke="#c084fc" strokeWidth="1.4" />
                <text
                  x="280"
                  y="238"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fill="#f0abfc"
                >
                  14-TON DOOR: SHUT
                </text>

                {/* Meridian Vault & Box 09 */}
                <rect
                  x="368"
                  y="92"
                  width="232"
                  height="156"
                  rx="8"
                  fill="#120b24"
                  stroke="#a855f7"
                  strokeWidth="2.2"
                />
                <text
                  x="484"
                  y="116"
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="monospace"
                  fill="#e9d5ff"
                  fontWeight="700"
                >
                  MERIDIAN VAULT • BOX 09
                </text>
                <rect
                  x="426"
                  y="134"
                  width="116"
                  height="64"
                  rx="6"
                  fill="#1d1138"
                  stroke="#c084fc"
                  strokeWidth="1.8"
                />
                <text
                  x="484"
                  y="160"
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="monospace"
                  fill="#ffffff"
                  fontWeight="700"
                >
                  1,600.0 g
                </text>
                <text
                  x="484"
                  y="181"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fill="#34d399"
                >
                  1,200g Glass + 400g Lead
                </text>
                <text
                  x="484"
                  y="232"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fill="#d8b4fe"
                >
                  Capsule flushed to Dock 4 →
                </text>

                {/* Vertical Cryo Drop */}
                <line
                  x1="484"
                  y1="56"
                  x2="484"
                  y2="134"
                  stroke="#e879f9"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
                <circle cx="484" cy="56" r="5" fill="#e879f9" />
                <circle cx="484" cy="134" r="5" fill="#e879f9" />
              </svg>
            </div>

            <div className={`${embedded ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "lg:col-span-4 space-y-3"} text-[11px] leading-snug`}>
              <div
                className={`rounded-xl border p-2.5 ${
                  nightMode
                    ? "bg-[#161a24] border-slate-700/80 text-slate-200"
                    : "bg-white border-stone-300 text-stone-800"
                }`}
              >
                <div className={`font-mono-dossier text-[10px] font-bold uppercase mb-0.5 ${nightMode ? "text-purple-400" : "text-purple-700"}`}>
                  Why Zero Alarms Triggered
                </div>
                Nobody stepped across the crimson laser floor or opened the 14-ton titanium door. Mahek lowered a magnetic micro-crawler down the 18cm ceiling shaft.
              </div>
              <div
                className={`rounded-xl border p-2.5 ${
                  nightMode
                    ? "bg-[#161a24] border-slate-700/80 text-slate-200"
                    : "bg-white border-stone-300 text-stone-800"
                }`}
              >
                <div className={`font-mono-dossier text-[10px] font-bold uppercase mb-0.5 ${nightMode ? "text-amber-300" : "text-amber-800"}`}>
                  Scale Trick (1,600.0 g)
                </div>
                The 400g Red Drive was swapped for a 400g lead cylinder—while Ashish replaced 1,200g of real diamonds with cut glass months earlier.
              </div>
            </div>
          </div>
        )}

        {/* 2. Interactive Midnight Crime Timeline */}
        {activeTab === "timeline" && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              {TIMELINE_EVENTS.map((ev, idx) => (
                <button
                  key={ev.time}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`text-left rounded-xl border p-2.5 transition cursor-pointer ${
                    activeStep === idx
                      ? "bg-purple-600 text-white border-purple-400 shadow-md"
                      : nightMode
                      ? "bg-[#161a24] border-slate-700/80 text-slate-200 hover:border-purple-400"
                      : "bg-white border-stone-300 text-stone-800 hover:border-purple-600"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-mono-dossier text-[10px] font-bold">
                    <Clock className="w-3 h-3 shrink-0" />
                    {ev.time}
                  </div>
                  <div className="font-semibold text-xs mt-0.5">{ev.title}</div>
                </button>
              ))}
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                nightMode
                  ? "bg-[#161a24] border-slate-700/80 text-slate-100"
                  : "bg-white border-stone-300 text-stone-900"
              }`}
            >
              <div className={`font-typewriter text-[10px] uppercase tracking-wider mb-1 ${nightMode ? "text-amber-300" : "text-purple-700"}`}>
                {TIMELINE_EVENTS[activeStep].time} • {TIMELINE_EVENTS[activeStep].tag}
              </div>
              <h3 className="font-cipher-tech font-bold text-lg sm:text-xl mb-1">
                {TIMELINE_EVENTS[activeStep].title}
              </h3>
              <p className="font-forensic-hud text-xs opacity-90 leading-relaxed">
                {TIMELINE_EVENTS[activeStep].detail}
              </p>
            </div>
          </div>
        )}

        {/* 3. Forensic Thermometer & Swiss Watch Visualization */}
        {activeTab === "forensics" && (
          <div className="grid grid-cols-1 gap-2.5">
            <div
              className={`rounded-xl border p-3 ${
                nightMode
                  ? "bg-[#161a24] border-slate-700/80 text-slate-100"
                  : "bg-white border-stone-300 text-stone-900"
              }`}
            >
              <div className={`flex items-center gap-2 font-mono-dossier text-[11px] font-bold uppercase mb-2 ${nightMode ? "text-purple-300" : "text-purple-700"}`}>
                <Thermometer className="w-3.5 h-3.5" />
                Espresso Cooling Curve (12:15 AM)
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between font-mono-dossier">
                  <span>Ashish Claim (Brewed 11:35 PM)</span>
                  <span className={nightMode ? "text-rose-400" : "text-rose-700"}>~24°C (Cold)</span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${nightMode ? "bg-slate-800" : "bg-stone-200"}`}>
                  <div className="h-full w-[28%] bg-rose-500 rounded-full" />
                </div>
                <div className="flex justify-between font-mono-dossier pt-1">
                  <span>Ayush&apos;s Thermometer Reading</span>
                  <span className={nightMode ? "text-emerald-400 font-bold" : "text-emerald-700 font-bold"}>68°C (Fresh!)</span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${nightMode ? "bg-slate-800" : "bg-stone-200"}`}>
                  <div className="h-full w-[82%] bg-gradient-to-r from-purple-600 to-amber-400 rounded-full" />
                </div>
                <p className="opacity-85 pt-0.5 leading-snug">
                  A small porcelain espresso drops to room temperature within 30 minutes—proving Ashish brewed it right around midnight!
                </p>
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                nightMode
                  ? "bg-[#161a24] border-slate-700/80 text-slate-100"
                  : "bg-white border-stone-300 text-stone-900"
              }`}
            >
              <div className={`flex items-center gap-2 font-mono-dossier text-[11px] font-bold uppercase mb-2 ${nightMode ? "text-purple-300" : "text-purple-700"}`}>
                <Watch className="w-3.5 h-3.5" />
                Swiss Caliber Date-Wheel Proof
              </div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full border-3 border-purple-500 bg-[#0d1018] flex flex-col items-center justify-center shrink-0">
                  <span className="font-mono-dossier text-[11px] text-purple-300">11:39</span>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-slate-800 border border-purple-400/50 font-mono-dossier text-[9px] text-amber-300">
                    14/15
                  </span>
                </div>
                <div className="text-[11px] leading-snug space-y-1">
                  <div className={`inline-flex items-center gap-1 font-mono-dossier text-[10px] uppercase font-bold ${nightMode ? "text-emerald-400" : "text-emerald-700"}`}>
                    <Activity className="w-3 h-3" />
                    Mechanical Truth
                  </div>
                  <p className="opacity-90">
                    Ashish faked <strong>11:39 PM</strong>—but over a live call to Ahmedabad, Vijay Kumar proved the slow-drag <strong>Caliber 440</strong> midnight cam only slips 0.3mm after <strong>11:55 PM</strong>!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
    </div>
  );

  if (embedded) {
    return <div>{innerContent}</div>;
  }

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-6 my-8 sm:my-12">
      <div
        className={`rounded-2xl overflow-hidden border shadow-2xl p-5 sm:p-8 ${
          nightMode
            ? "border-purple-500/30 bg-[#0d0919]/95 text-slate-100"
            : "border-purple-900/20 bg-[#f6f2fb] text-slate-900"
        }`}
      >
        {innerContent}
      </div>
    </section>
  );
}
