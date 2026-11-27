"use client";

import { useMemo } from "react";
import type { MachineConfig } from "@/lib/rollbend/math";

const VW = 520;
const VH = 340;

/** Clamp a number to [min, max] */
function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

interface Props {
  cfg: MachineConfig;
  /** Current gauge reading (H). null = no input yet */
  H: number | null;
  R_inside: number | null;
  t: number;
  feasible: boolean;
}

/**
 * Animated SVG cross-section of a 3-roller pyramid bending machine.
 * Scale is normalised so the full machine fits in the 520×340 viewbox.
 */
export function RollBendSvg({ cfg, H, R_inside, t, feasible }: Props) {
  const scene = useMemo(() => {
    // --- Layout constants (all in viewbox units) ---
    const scale = 0.72; // mm → px (approximate fit)
    const CY_bottom = VH - 60; // y-centre of both bottom rollers
    const CX = VW / 2; // centreline x

    const r_b = (cfg.D_b / 2) * scale;
    const r_t = (cfg.D_t / 2) * scale;
    const a = (cfg.C_bb / 2) * scale; // half-span

    // Bottom roller centres
    const BL = { x: CX - a, y: CY_bottom };
    const BR = { x: CX + a, y: CY_bottom };

    // Actual vertical displacement for given H gauge reading
    // gauge = H_at_max - actual_down
    // actual_down = H_at_max - H
    // V = C_vert_max - actual_down = C_vert_max - (H_at_max - H) = C_vert_max - H_at_max + H
    const actual_down = H !== null ? cfg.H_at_max - H : 0;
    const V_mm = cfg.C_vert_max - actual_down;
    const V = V_mm * scale;

    // Top roller centre y: above bottom line by V
    const topY = CY_bottom - V;
    const TOP = { x: CX, y: topY };

    // Sheet path: arc bent around the computed centre
    // If we have a valid radius, draw the arc; otherwise draw a straight sheet
    let sheetPath = "";
    let arcCentreY = 0;

    if (R_inside !== null && feasible && R_inside > 0) {
      const R_sc = (R_inside + t / 2) * scale; // neutral-axis radius in px
      arcCentreY = CY_bottom + R_sc;

      // The sheet touches the bottom rollers tangentially.
      // For display, draw a ~110° arc centred at arcCentreY
      const arcDeg = 110;
      const startA = (180 + arcDeg / 2) * (Math.PI / 180);
      const endA = (180 - arcDeg / 2) * (Math.PI / 180);
      const sx = CX + R_sc * Math.cos(startA);
      const sy = arcCentreY + R_sc * Math.sin(startA);
      const ex = CX + R_sc * Math.cos(endA);
      const ey = arcCentreY + R_sc * Math.sin(endA);

      sheetPath = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${R_sc.toFixed(1)} ${R_sc.toFixed(1)} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    } else {
      // Straight sheet across the bottom rollers
      const margin = a + r_b + 20;
      sheetPath = `M ${(CX - margin).toFixed(1)} ${(CY_bottom - r_b - t * scale).toFixed(1)} L ${(CX + margin).toFixed(1)} ${(CY_bottom - r_b - t * scale).toFixed(1)}`;
    }

    // Dimension lines
    const pcdLeft = BL.x;
    const pcdRight = BR.x;
    const dimY_pcd = CY_bottom + r_b + 22;

    const vertLeft = CX - a - r_b - 24;
    const vertTop = topY;
    const vertBot = CY_bottom;

    return {
      r_b,
      r_t,
      a,
      BL,
      BR,
      TOP,
      sheetPath,
      pcdLeft,
      pcdRight,
      dimY_pcd,
      vertLeft,
      vertTop,
      vertBot,
      V_mm,
      hasResult: H !== null && feasible && R_inside !== null,
      ghost: H === null || !feasible,
    };
  }, [cfg, H, R_inside, t, feasible]);

  const {
    r_b,
    r_t,
    BL,
    BR,
    TOP,
    sheetPath,
    pcdLeft,
    pcdRight,
    dimY_pcd,
    vertLeft,
    vertTop,
    vertBot,
    V_mm,
    hasResult,
    ghost,
  } = scene;

  return (
    <svg
      viewBox={`0 0 ${VW} ${VH}`}
      role="img"
      aria-label={
        ghost
          ? "Roll bending machine diagram — enter parameters to see live offset animation."
          : `Roll bending machine: top roller offset producing target radius. Vertical separation ${V_mm.toFixed(1)} mm.`
      }
      className="rb-svg h-auto w-full max-w-[560px] overflow-visible"
    >
      <defs>
        {/* Bottom roller gradient */}
        <radialGradient id="rb-grad-b" cx="38%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#e8ecf0" />
          <stop offset="55%" stopColor="#b0bac5" />
          <stop offset="100%" stopColor="#6b7a89" />
        </radialGradient>
        {/* Top roller gradient */}
        <radialGradient id="rb-grad-t" cx="38%" cy="30%" r="62%">
          <stop offset="0%" stopColor="#f0d882" />
          <stop offset="50%" stopColor="#c89d2a" />
          <stop offset="100%" stopColor="#7a5c0a" />
        </radialGradient>
        {/* Sheet gradient */}
        <linearGradient id="rb-grad-sheet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8d2dc" />
          <stop offset="100%" stopColor="#8fa0b2" />
        </linearGradient>
        {/* Glow filter for active state */}
        <filter id="rb-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Machine frame */}
        <linearGradient id="rb-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2b1850" />
          <stop offset="100%" stopColor="#43236f" />
        </linearGradient>
      </defs>

      {/* ── Machine frame / housing ── */}
      <rect
        x="20"
        y="20"
        width={VW - 40}
        height={VH - 30}
        rx="18"
        fill="url(#rb-frame)"
        opacity="0.08"
        stroke="#43236f"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />

      {/* ── Guide rails (vertical) ── */}
      <rect
        x={VW / 2 - 7}
        y="30"
        width="14"
        height={TOP.y - r_t - 24}
        rx="4"
        fill="#43236f"
        opacity="0.18"
        className="rb-rail"
      />

      {/* ── Bottom rollers ── */}
      {[BL, BR].map((c, i) => (
        <g key={i}>
          <circle
            cx={c.x}
            cy={c.y}
            r={r_b + 2}
            fill="#1a1a2e"
            opacity="0.3"
            transform="translate(2 3)"
          />
          <circle
            cx={c.x}
            cy={c.y}
            r={r_b}
            fill="url(#rb-grad-b)"
            stroke="#8fa0b2"
            strokeWidth="1.5"
          />
          {/* Shaft hole */}
          <circle
            cx={c.x}
            cy={c.y}
            r={r_b * 0.22}
            fill="#475467"
            stroke="#344054"
            strokeWidth="1"
          />
          {/* Rotation marks (animated) */}
          <g className={hasResult ? "rb-spin" : ""}>
            <line
              x1={c.x}
              y1={c.y - r_b * 0.6}
              x2={c.x}
              y2={c.y + r_b * 0.6}
              stroke="#667085"
              strokeWidth="1"
              opacity="0.5"
            />
            <line
              x1={c.x - r_b * 0.6}
              y1={c.y}
              x2={c.x + r_b * 0.6}
              y2={c.y}
              stroke="#667085"
              strokeWidth="1"
              opacity="0.5"
            />
          </g>
        </g>
      ))}

      {/* ── Top roller ── */}
      <g className={ghost ? "" : "rb-descend"}>
        {/* Shadow */}
        <ellipse
          cx={TOP.x}
          cy={TOP.y + r_t + 4}
          rx={r_t * 0.9}
          ry="5"
          fill="#000"
          opacity="0.15"
        />
        <circle
          cx={TOP.x}
          cy={TOP.y}
          r={r_t + 2.5}
          fill="#1a1a2e"
          opacity="0.2"
          transform="translate(2 3)"
        />
        <circle
          cx={TOP.x}
          cy={TOP.y}
          r={r_t}
          fill="url(#rb-grad-t)"
          stroke="#c89d2a"
          strokeWidth="1.8"
          filter={hasResult ? "url(#rb-glow)" : undefined}
        />
        {/* Shaft */}
        <circle
          cx={TOP.x}
          cy={TOP.y}
          r={r_t * 0.2}
          fill="#7a5c0a"
          stroke="#5a3f05"
          strokeWidth="1"
        />
      </g>

      {/* ── Sheet ── */}
      <path
        d={sheetPath}
        fill="none"
        stroke="url(#rb-grad-sheet)"
        strokeWidth={4}
        strokeLinecap="round"
        className={hasResult ? "rb-sheet-show" : "rb-sheet-ghost"}
      />

      {/* ── PCD dimension line ── */}
      <line
        x1={pcdLeft}
        y1={dimY_pcd}
        x2={pcdRight}
        y2={dimY_pcd}
        stroke="#f4b400"
        strokeWidth="1.2"
        strokeDasharray="5 4"
        opacity="0.7"
      />
      <line
        x1={pcdLeft}
        y1={dimY_pcd - 6}
        x2={pcdLeft}
        y2={dimY_pcd + 6}
        stroke="#f4b400"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <line
        x1={pcdRight}
        y1={dimY_pcd - 6}
        x2={pcdRight}
        y2={dimY_pcd + 6}
        stroke="#f4b400"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <text
        x={VW / 2}
        y={dimY_pcd + 15}
        textAnchor="middle"
        className="rb-dim-text"
      >
        PCD {cfg.C_bb} mm
      </text>

      {/* ── Vertical dimension line (V) ── */}
      {!ghost && (
        <>
          <line
            x1={vertLeft}
            y1={vertTop}
            x2={vertLeft}
            y2={vertBot}
            stroke="#a78bfa"
            strokeWidth="1.2"
            strokeDasharray="5 4"
            opacity="0.75"
          />
          <line
            x1={vertLeft - 5}
            y1={vertTop}
            x2={vertLeft + 5}
            y2={vertTop}
            stroke="#a78bfa"
            strokeWidth="1.2"
            opacity="0.75"
          />
          <line
            x1={vertLeft - 5}
            y1={vertBot}
            x2={vertLeft + 5}
            y2={vertBot}
            stroke="#a78bfa"
            strokeWidth="1.2"
            opacity="0.75"
          />
          <text
            x={vertLeft - 10}
            y={(vertTop + vertBot) / 2 + 4}
            textAnchor="middle"
            className="rb-dim-text rb-dim-vert"
            transform={`rotate(-90 ${vertLeft - 10} ${(vertTop + vertBot) / 2 + 4})`}
          >
            V = {V_mm.toFixed(1)} mm
          </text>
        </>
      )}

      {/* ── Labels ── */}
      <text
        x={BL.x}
        y={BL.y + r_b + 36}
        textAnchor="middle"
        className="rb-label-text"
      >
        ⌀{cfg.D_b}
      </text>
      <text
        x={BR.x}
        y={BR.y + r_b + 36}
        textAnchor="middle"
        className="rb-label-text"
      >
        ⌀{cfg.D_b}
      </text>
      <text
        x={TOP.x + r_t + 10}
        y={TOP.y + 4}
        textAnchor="start"
        className="rb-label-text rb-label-top"
      >
        ⌀{cfg.D_t}
      </text>

      {/* ── Ghost CTA ── */}
      {ghost && (
        <g className="rb-cta">
          <rect
            x={VW / 2 - 130}
            y={16}
            width="260"
            height="38"
            rx="10"
            fill="rgb(21 15 38 / 0.88)"
            stroke="rgb(215 182 93 / 0.6)"
            strokeWidth="1"
          />
          <text x={VW / 2} y={40} textAnchor="middle" className="rb-cta-text">
            Enter radius & thickness to animate
          </text>
        </g>
      )}
    </svg>
  );
}
