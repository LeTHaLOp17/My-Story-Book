"use client";

import React from "react";

interface CipherWheel2DProps {
  shift: number;
  onShiftChange: (next: number) => void;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function CipherWheel2D({
  shift,
  onShiftChange,
}: CipherWheel2DProps) {
  const solved = shift === 3;
  const cx = 190;
  const cy = 190;
  const rotationDeg = -(shift * 360) / 26;

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative select-none w-full max-w-[260px] sm:max-w-[290px]">
        <svg
          viewBox="0 0 380 380"
          className="w-full h-auto aspect-square drop-shadow-xl"
          role="img"
          aria-label="Interactive 2D Three-Ring Cipher Wheel"
        >
          {/* Outer Titanium Ring (Fixed) */}
          <circle
            cx={cx}
            cy={cy}
            r="176"
            fill="#0a0d16"
            stroke="#dc2626"
            strokeWidth="3"
          />
          <circle
            cx={cx}
            cy={cy}
            r="134"
            fill="#141926"
            stroke="#991b1b"
            strokeWidth="1.5"
          />

          {ALPHABET.map((ch, i) => {
            const rad = ((i * (360 / 26) - 90) * Math.PI) / 180;
            const x = cx + 155 * Math.cos(rad);
            const y = cy + 155 * Math.sin(rad);
            const isTop = i === 0;
            return (
              <g key={`out-${ch}`}>
                {isTop && (
                  <circle
                    cx={x}
                    cy={y}
                    r="13"
                    fill={solved ? "rgba(16, 185, 129, 0.25)" : "rgba(220, 38, 38, 0.28)"}
                  />
                )}
                <text
                  x={x}
                  y={y + 4.5}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono), monospace"
                  fill={isTop ? (solved ? "#34d399" : "#f87171") : "#f8fafc"}
                >
                  {ch}
                </text>
              </g>
            );
          })}

          {/* Rotating Crimson-Bronze Middle Ring */}
          <g
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transformOrigin: `${cx}px ${cy}px`,
              transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <circle
              cx={cx}
              cy={cy}
              r="129"
              fill={solved ? "#0e2e24" : "#221015"}
              stroke={solved ? "#10b981" : "#ef4444"}
              strokeWidth="2.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r="84"
              fill="#0b0f18"
              stroke="#b91c1c"
              strokeWidth="2"
            />
            {ALPHABET.map((ch, i) => {
              const rad = ((i * (360 / 26) - 90) * Math.PI) / 180;
              const x = cx + 107 * Math.cos(rad);
              const y = cy + 107 * Math.sin(rad);
              const isKeyD = i === 3;
              return (
                <g
                  key={`in-${ch}`}
                  className="cursor-pointer"
                  onClick={() => onShiftChange(i)}
                >
                  <circle cx={x} cy={y} r="12" fill="transparent" />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="var(--font-mono), monospace"
                    fill={
                      isKeyD && solved
                        ? "#34d399"
                        : isKeyD
                        ? "#fbbf24"
                        : "#fca5a5"
                    }
                  >
                    {ch}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Center Obsidian Medallion */}
          <circle
            cx={cx}
            cy={cy}
            r="64"
            fill="#0d121d"
            stroke={solved ? "#10b981" : "#dc2626"}
            strokeWidth="2.5"
          />
          <text
            x={cx}
            y={cy - 6}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
            fill={solved ? "#34d399" : "#f87171"}
          >
            KEY +{shift}
          </text>
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            fill="#cbd5e1"
          >
            {solved ? "ALIGNED: D → A" : "CLICK LETTER"}
          </text>

          {/* Top 12-o'clock Brass Pointer */}
          <polygon
            points={`${cx - 8},6 ${cx + 8},6 ${cx},22`}
            fill={solved ? "#10b981" : "#ef4444"}
          />
        </svg>
      </div>
      <p className="text-[11px] font-mono-dossier opacity-75 mt-2 text-center">
        Click any brass letter or use the step buttons to turn the wheel
      </p>
    </div>
  );
}
