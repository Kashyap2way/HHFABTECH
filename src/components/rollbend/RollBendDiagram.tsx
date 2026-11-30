"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  rb: number;
  rt: number;
  pcd: number;
  hMax: number;
  hMin: number;
  t: number;
  /** Target inner radius; null when the inputs are not valid */
  Ri: number | null;
  /** Top roller centre height above the bottom roller line; null when invalid */
  h: number | null;
  reading: number | null;
};

const W = 640;
const H = 470;
const OX = 300; // x of the centre line
const OY = 372; // y of the bottom roller centre line

/**
 * Side view of the machine at 1 px per mm. The top roller glides to the computed height and the sheet
 * arc follows it; rollers turn slowly. Animation is skipped for people who prefer reduced motion.
 */
export function RollBendDiagram({ rb, rt, pcd, hMax, hMin, t, Ri, h, reading }: Props) {
  const target = h ?? hMax;
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  const raf = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cancelAnimationFrame(raf.current);
    if (reduce) {
      setShown(target);
      from.current = target;
      return;
    }
    const start = performance.now();
    const a = from.current;
    const dur = 900;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      const e = 1 - (1 - k) ** 3;
      const v = a + (target - a) * e;
      from.current = v;
      setShown(v);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);

  const hx = pcd / 2;
  const topY = OY - shown;
  // Radius that matches the *currently drawn* height, so sheet and roller always touch.
  let Rin: number | null = null;
  if (h !== null && Ri !== null) {
    // Solve Ri for the animated height (monotonic), falling back to the target at rest.
    const f = (r: number) => Math.sqrt((r + t + rb) ** 2 - hx * hx) - r + rt;
    let lo = rt + 1e-6;
    let hi = 1e7;
    if (shown >= f(hi)) Rin = hi;
    else if (shown <= f(lo)) Rin = lo;
    else {
      for (let k = 0; k < 60; k++) {
        const m = (lo + hi) / 2;
        if (f(m) < shown) lo = m;
        else hi = m;
      }
      Rin = (lo + hi) / 2;
    }
  }

  // Sheet: band between Rin and Rin+t around centre C, drawn ±span from the centre line.
  let sheet: string;
  const spanX = 285;
  if (Rin === null || Rin > 20000) {
    const y1 = OY - rb - t;
    const y2 = OY - rb;
    sheet = `M${OX - spanX} ${y1}H${OX + spanX}V${y2}H${OX - spanX}Z`;
  } else {
    const Cy = topY + rt - Rin;
    const Ro = Rin + t;
    const phi = Math.min(Math.asin(Math.min(1, spanX / Ro)), Math.PI / 2.2);
    const p = (R: number, a: number) =>
      `${(OX + R * Math.sin(a)).toFixed(2)} ${(Cy + R * Math.cos(a)).toFixed(2)}`;
    sheet =
      `M${p(Rin, -phi)}A${Rin} ${Rin} 0 0 0 ${p(Rin, phi)}` +
      `L${p(Ro, phi)}A${Ro} ${Ro} 0 0 1 ${p(Ro, -phi)}Z`;
  }

  // Scale gauge on the right: top position at the top, flat-sheet position at the bottom.
  const gx = 585;
  const gTop = OY - hMax;
  const gBot = OY - hMin;
  const ptr = OY - shown;

  const roller = (cx: number, cy: number, r: number, spin: "cw" | "ccw", id: string) => (
    <g transform={`translate(${cx} ${cy})`} key={id}>
      <circle r={r} fill={`url(#rb-steel-${id})`} stroke="#7a75a8" strokeWidth="1.5" />
      <g
        className={spin === "cw" ? "rb-spin" : "rb-spin rb-rev"}
        style={{ transformOrigin: "0 0" }}
      >
        <circle r={r * 0.78} fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="3 7" />
        <rect x={-r * 0.1} y={-r * 0.92} width={r * 0.2} height={r * 0.3} rx="2" fill="#2a2457" opacity=".8" />
        <circle r={r * 0.14} fill="#fff" fillOpacity=".7" />
      </g>
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={
        reading === null
          ? "Side view of a three roller bending machine"
          : `Side view of a three roller bending machine. Top roller set to a reading of ${reading.toFixed(1)} millimetres.`
      }
      className="h-auto w-full"
    >
      <style>{`
        .rb-spin{animation:rb-turn 14s linear infinite}
        .rb-rev{animation-direction:reverse}
        .rb-flow{animation:rb-dash 2.4s linear infinite}
        @keyframes rb-turn{to{transform:rotate(360deg)}}
        @keyframes rb-dash{to{stroke-dashoffset:-30}}
        @media (prefers-reduced-motion:reduce){.rb-spin,.rb-flow{animation:none}}
      `}</style>
      <defs>
        {["t", "l", "r"].map((id) => (
          <radialGradient key={id} id={`rb-steel-${id}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#f4f2ff" />
            <stop offset=".55" stopColor="#b9b4dd" />
            <stop offset="1" stopColor="#6d68a0" />
          </radialGradient>
        ))}
        <linearGradient id="rb-sheet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d7b65d" />
        </linearGradient>
        <linearGradient id="rb-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a99bff" stopOpacity=".22" />
          <stop offset="1" stopColor="#4fb3ff" stopOpacity=".06" />
        </linearGradient>
        <filter id="rb-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#7c5cff" floodOpacity=".45" />
        </filter>
      </defs>

      {/* base frame */}
      <rect x="36" y={OY + rb + 14} width={W - 72} height="14" rx="7" fill="url(#rb-glass)" stroke="#5a5390" />
      <path d={`M${OX - hx - 52} ${OY + rb + 14}V${OY + 8}H${OX - hx + 52}V${OY + rb + 14}`} fill="none" stroke="#5a5390" strokeWidth="2" />
      <path d={`M${OX + hx - 52} ${OY + rb + 14}V${OY + 8}H${OX + hx + 52}V${OY + rb + 14}`} fill="none" stroke="#5a5390" strokeWidth="2" />

      {/* centre lines */}
      <path d={`M${OX} 20V${OY + rb + 10}`} stroke="#8f7dff" strokeOpacity=".5" strokeDasharray="6 6" />
      <path d={`M${OX - hx - 80} ${OY}H${OX + hx + 80}`} stroke="#8f7dff" strokeOpacity=".5" strokeDasharray="6 6" />

      {/* sheet */}
      <g filter="url(#rb-shadow)">
        <path d={sheet} fill="url(#rb-sheet)" stroke="#b8860b" strokeWidth="1" />
      </g>

      {roller(OX - hx, OY, rb, "cw", "l")}
      {roller(OX + hx, OY, rb, "cw", "r")}
      {roller(OX, topY, rt, "ccw", "t")}

      {/* h dimension */}
      <g stroke="#d9d3ff" strokeWidth="1.3" fill="#d9d3ff" fontSize="13" fontWeight="600">
        <path d={`M${OX + rt + 14} ${OY}V${topY}`} fill="none" />
        <path d={`M${OX + rt + 9} ${OY}h10M${OX + rt + 9} ${topY}h10`} fill="none" />
        <text x={OX + rt + 24} y={(OY + topY) / 2 + 4} stroke="none">
          h = {shown.toFixed(1)}
        </text>
      </g>

      {/* scale gauge */}
      <g>
        <rect x={gx - 14} y={gTop - 18} width="52" height={gBot - gTop + 36} rx="14" fill="url(#rb-glass)" stroke="#5a5390" />
        <path d={`M${gx} ${gTop}V${gBot}`} stroke="#d9d3ff" strokeOpacity=".5" />
        {Array.from({ length: 9 }, (_, k) => {
          const y = gTop + ((gBot - gTop) * k) / 8;
          return <path key={k} d={`M${gx - 6} ${y}h${k % 2 ? 6 : 12}`} stroke="#d9d3ff" strokeOpacity=".55" />;
        })}
        <path
          d={`M${gx + 16} ${Math.min(gBot + 8, Math.max(gTop - 8, ptr))}l12 -7v14z`}
          fill="#b8860b"
        />
        <text x={gx + 12} y={gTop - 26} fontSize="11" fill="#9b94cc" textAnchor="middle">
          scale
        </text>
        <text x={gx - 18} y={gTop + 4} fontSize="10" fill="#9b94cc" textAnchor="end">
          {hMax}
        </text>
        <text x={gx - 18} y={gBot + 4} fontSize="10" fill="#9b94cc" textAnchor="end">
          {hMin}
        </text>
      </g>
      {reading !== null ? (
        <text x={gx + 12} y={gBot + 40} fontSize="13" fontWeight="700" fill="#d9d3ff" textAnchor="middle">
          {reading.toFixed(1)}
        </text>
      ) : null}

      {/* feed direction */}
      <path
        className="rb-flow"
        d={`M${OX - spanX + 10} ${OY + rb + 40}H${OX + spanX - 10}`}
        stroke="#b8860b"
        strokeWidth="2"
        strokeDasharray="8 7"
        strokeLinecap="round"
        fill="none"
        opacity=".7"
      />
    </svg>
  );
}
