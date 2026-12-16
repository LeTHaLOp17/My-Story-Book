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
    <div data-no-flip="true" className="flex flex-col items-center w-full">
      <div className="relative select-none w-full max-w-[168px] sm:max-w-[205px] lg:max-w-[225px]">
        <svg
          viewBox="0 0 380 380"
          className="w-full h-auto aspect-square drop-shadow-xl"
          role="img"
          aria-label="Interactive 2D Three-Ring Cipher Wheel"
        >
          {/* Outer Obsidian-Violet Ring (Fixed) */}
          <circle
            cx={cx}
            cy={cy}
            r="176"
            fill="#0d0818"
            stroke="#9333ea"
            strokeWidth="3"
          />
          <circle
            cx={cx}
            cy={cy}
            r="134"
            fill="#160f29"
            stroke="#7e22ce"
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
                    fill={solved ? "rgba(16, 185, 129, 0.25)" : "rgba(168, 85, 247, 0.32)"}
                  />
                )}
                <text
                  x={x}
                  y={y + 4.5}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono), monospace"
                  fill={isTop ? (solved ? "#34d399" : "#e879f9") : "#f5f3ff"}
                >
                  {ch}
                </text>
              </g>
            );
          })}

          {/* Rotating Amethyst Middle Ring */}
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
              fill={solved ? "#0e2e24" : "#22123a"}
              stroke={solved ? "#10b981" : "#a855f7"}
              strokeWidth="2.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r="84"
              fill="#0d0818"
              stroke="#9333ea"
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
                        ? "#f0abfc"
                        : "#ddd6fe"
                    }
                  >
                    {ch}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Center Amethyst Medallion */}
          <circle
            cx={cx}
            cy={cy}
            r="64"
            fill="#120b22"
            stroke={solved ? "#10b981" : "#a855f7"}
            strokeWidth="2.5"
          />
          <text
            x={cx}
            y={cy - 6}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
            fill={solved ? "#34d399" : "#d8b4fe"}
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

          {/* Top 12-o'clock Pointer */}
          <polygon
            points={`${cx - 8},6 ${cx + 8},6 ${cx},22`}
            fill={solved ? "#10b981" : "#c084fc"}
          />
        </svg>
      </div>
      <p className="text-[11px] font-mono-dossier opacity-75 mt-2 text-center">
        Click any brass letter or use the step buttons to turn the wheel
      </p>
    </div>
  );
}
