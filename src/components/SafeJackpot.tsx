"use client";

import React, { useMemo } from "react";

// Small helpers
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function formatMoney(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

type Props = {
  jackpot: number;       // e.g. 20000, 20014, 25000...
  base?: number;         // baseline where it starts bulging
  maxForFull?: number;   // where it reaches "max fatness"
  className?: string;
};

export default function SafeJackpot({
  jackpot,
  base = 20000,
  maxForFull = 60000,
  className,
}: Props) {
  // 0..1 progress of how "fat" the safe should be
  const t = useMemo(() => {
    const p = (jackpot - base) / (maxForFull - base);
    return clamp(p, 0, 1);
  }, [jackpot, base, maxForFull]);

  // Visual parameters driven by t
  const scaleX = 1 + 0.22 * t;                 // fatter over time
  const scaleY = 1 + 0.08 * t;                 // slightly taller too
  const bulge = 6 + 14 * t;                    // curvature/bulge look
  const wiggle = 0.6 + 1.6 * t;                // how much cash wiggles
  const floatSpeed = 2.6 - 1.2 * t;            // faster float as jackpot grows
  const noteCount = Math.round(2 + 6 * t);     // more notes visible as it grows

  // A few positions for notes (we'll reveal more as t grows)
  const notes = [
    { x: 78, y: 18, r: -10 },
    { x: 95, y: 10, r: 8 },
    { x: 112, y: 18, r: 16 },
    { x: 88, y: 30, r: -18 },
    { x: 105, y: 32, r: 12 },
    { x: 122, y: 30, r: 22 },
    { x: 98, y: 44, r: -6 },
    { x: 116, y: 44, r: 10 },
  ].slice(0, noteCount);

  return (
    <div className={className}>
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          {/* Safe SVG */}
          <svg
            width="320"
            height="240"
            viewBox="0 0 160 120"
            aria-label="Jackpot safe"
          >
            {/* soft shadow */}
            <ellipse cx="80" cy="104" rx={50 + 12 * t} ry="10" opacity="0.18" />

            {/* Cash notes behind safe */}
            <g>
              {notes.map((n, i) => (
                <g
                  key={i}
                  transform={`translate(${n.x} ${n.y}) rotate(${n.r})`}
                  style={{
                    transformOrigin: "center",
                    animation: `noteWiggle ${1.8 - 0.6 * t}s ease-in-out infinite`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                >
                  <rect
                    x={-10}
                    y={-6}
                    width="22"
                    height="12"
                    rx="2"
                    opacity={0.96}
                  />
                  <rect x={-7} y={-3} width="16" height="6" rx="1" opacity={0.55} />
                  <circle cx="4" cy="0" r="2.1" opacity={0.6} />
                </g>
              ))}
            </g>

            {/* Safe body group (bulges via scale) */}
            <g transform={`translate(80 60) scale(${scaleX} ${scaleY}) translate(-80 -60)`}>
              {/* Outer body */}
              <path
                d={`
                  M 34 34
                  Q 80 ${34 - bulge} 126 34
                  Q 134 34 134 42
                  L 134 86
                  Q 134 94 126 94
                  Q 80 ${94 + bulge} 34 94
                  Q 26 94 26 86
                  L 26 42
                  Q 26 34 34 34
                  Z
                `}
                opacity={1}
              />

              {/* Inner highlight panel */}
              <path
                d={`
                  M 40 40
                  Q 80 ${40 - bulge * 0.6} 120 40
                  Q 126 40 126 46
                  L 126 82
                  Q 126 88 120 88
                  Q 80 ${88 + bulge * 0.6} 40 88
                  Q 34 88 34 82
                  L 34 46
                  Q 34 40 40 40
                  Z
                `}
                opacity={0.55}
              />

              {/* Door */}
              <g>
                <rect x="58" y="42" width="44" height="44" rx="6" opacity={0.9} />
                <rect x="61" y="45" width="38" height="38" rx="5" opacity={0.35} />

                {/* Dial */}
                <circle cx="80" cy="64" r="11" opacity={0.85} />
                <circle cx="80" cy="64" r="8" opacity={0.25} />
                {/* Dial ticks */}
                {Array.from({ length: 10 }).map((_, i) => {
                  const a = (i / 10) * Math.PI * 2;
                  const x1 = 80 + Math.cos(a) * 9;
                  const y1 = 64 + Math.sin(a) * 9;
                  const x2 = 80 + Math.cos(a) * 11;
                  const y2 = 64 + Math.sin(a) * 11;
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      opacity={0.5}
                      strokeWidth="0.8"
                      stroke="currentColor"
                    />
                  );
                })}

                {/* Handle */}
                <g
                  style={{
                    transformOrigin: "80px 64px",
                    animation: `dialSpin ${3.2 - 1.2 * t}s linear infinite`,
                  }}
                >
                  <line x1="80" y1="64" x2="89" y2="64" strokeWidth="2" stroke="currentColor" />
                  <circle cx="89" cy="64" r="2.2" opacity={0.8} />
                </g>
              </g>

              {/* Bolts */}
              {[
                [44, 44],
                [116, 44],
                [44, 84],
                [116, 84],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="2.2" opacity={0.8} />
              ))}

              {/* Shine */}
              <path
                d="M 48 44 Q 58 40 66 46 Q 58 50 48 44 Z"
                opacity={0.22}
                style={{
                  animation: `shine ${4.5 - 1.6 * t}s ease-in-out infinite`,
                }}
              />
            </g>

            {/* Little floating sparkle above safe */}
            <g
              style={{
                transformOrigin: "80px 14px",
                animation: `floatUp ${floatSpeed}s ease-in-out infinite`,
              }}
            >
              <path d="M80 8 L82 12 L86 14 L82 16 L80 20 L78 16 L74 14 L78 12 Z" opacity={0.5} />
            </g>
          </svg>

          {/* Overlay label */}
          <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 px-4 py-2 rounded-full bg-white shadow text-sm font-semibold">
            Jackpot: ${formatMoney(jackpot)}
          </div>
        </div>

        <p className="text-sm opacity-80">
          {t < 0.15 ? "Just getting started…" : t < 0.6 ? "It’s growing!" : "That safe is getting stuffed 💰"}
        </p>
      </div>

      {/* SVG uses currentColor; set colors via CSS here */}
      <style jsx>{`
        svg {
          color: #6b4f00;
        }
        /* Gold body */
        svg path:nth-of-type(1),
        svg path:nth-of-type(2),
        svg rect,
        svg circle {
          fill: #f2c94c;
        }
        /* Door panel darker */
        svg rect:nth-of-type(1) {
          fill: #e0b63f;
        }
        svg rect:nth-of-type(2) {
          fill: #fff2b6;
        }
        /* Notes green-ish */
        svg g g rect {
          fill: #4caf50;
        }

        @keyframes noteWiggle {
          0% {
            transform: translate(0px, 0px) rotate(0deg);
          }
          50% {
            transform: translate(0px, -${wiggle}px) rotate(${wiggle * 1.2}deg);
          }
          100% {
            transform: translate(0px, 0px) rotate(0deg);
          }
        }

        @keyframes dialSpin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes shine {
          0%,
          70% {
            opacity: 0.08;
            transform: translateX(-2px);
          }
          85% {
            opacity: 0.28;
            transform: translateX(4px);
          }
          100% {
            opacity: 0.08;
            transform: translateX(-2px);
          }
        }

        @keyframes floatUp {
          0%,
          100% {
            transform: translateY(0px);
            opacity: 0.4;
          }
          50% {
            transform: translateY(-4px);
            opacity: 0.75;
          }
        }
      `}</style>
    </div>
  );
}
