"use client";

import { useMemo } from "react";
import type { MachineConfig } from "@/lib/rollbend/math";

const VW = 520;
const VH = 340;

interface Props {
  cfg: MachineConfig;
  /** Current gauge reading. null = no input yet */
  gauge: number | null;
  R_inside: number | null;
  t: number;
  feasible: boolean;
}

/**
 * Animated SVG cross-section of a 3-roller pyramid bending machine.
 *
 * Gauge convention: gauge = H_ref + (C_vert_max − V)
 *   → V = C_vert_max − (gauge − H_ref)
 * As gauge increases from H_ref, V decreases (roller descends).
 */
export function RollBendSvg({ cfg, gauge, R_inside, t, feasible }: Props) {
  const scene = useMemo(() => {
    const scale = 0.72; // mm → svg-px
    const CY_bottom = VH - 58;
    const CX = VW / 2;

    const r_b = (cfg.D_b / 2) * scale;
    const r_t = (cfg.D_t / 2) * scale;
    const a = (cfg.C_bb / 2) * scale;

    const BL = { x: CX - a, y: CY_bottom };
    const BR = { x: CX + a, y: CY_bottom };

    // Derive V from gauge: V = C_vert_max − (gauge − H_ref)
    // When gauge is null (no input), show roller at reference position (highest).
    const V_mm =
      gauge !== null
        ? cfg.C_vert_max - (gauge - cfg.H_ref)
        : cfg.C_vert_max;
    const V = V_mm * scale;

    const topY = CY_bottom - V;
    const TOP = { x: CX, y: topY };

    // Arc representing the bent sheet
    let sheetPath = "";
    if (R_inside !== null && feasible && R_inside > 0) {
      const R_sc = (R_inside + t / 2) * scale; // neutral-axis radius in svg-px
      const arcCentreY = CY_bottom + R_sc;
      const arcDeg = 110;
      const startA = (180 + arcDeg / 2) * (Math.PI / 180);
      const endA = (180 - arcDeg / 2) * (Math.PI / 180);
      const sx = CX + R_sc * Math.cos(startA);
      const sy = arcCentreY + R_sc * Math.sin(startA);
      const ex = CX + R_sc * Math.cos(endA);
      const ey = arcCentreY + R_sc * Math.sin(endA);
      sheetPath = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${R_sc.toFixed(1)} ${R_sc.toFixed(1)} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    } else {
      const margin = a + r_b + 20;
      sheetPath = `M ${(CX - margin).toFixed(1)} ${(CY_bottom - r_b - t * scale).toFixed(1)} L ${(CX + margin).toFixed(1)} ${(CY_bottom - r_b - t * scale).toFixed(1)}`;
    }

    // PCD dimension line below bottom rollers
    const dimY_pcd = CY_bottom + r_b + 22;
    // Vertical dimension line to left of machine
    const vertLeft = CX - a - r_b - 24;

    const hasResult = gauge !== null && feasible && R_inside !== null;
    const ghost = gauge === null || !feasible;

    return { r_b, r_t, a, BL, BR, TOP, sheetPath, dimY_pcd, vertLeft, V_mm, hasResult, ghost };
  }, [cfg, gauge, R_inside, t, feasible]);

  const { r_b, r_t, BL, BR, TOP, sheetPath, dimY_pcd, vertLeft, V_mm, hasResult, ghost } = scene;

  return (
    <svg
      viewBox={`0 0 ${VW} ${VH}`}
      role="img"
      aria-label={
        ghost
          ? "Roll bending machine diagram — enter parameters to see the live offset."
          : `Roll bending machine: gauge ${gauge?.toFixed(1)} mm, vertical separation ${V_mm.toFixed(1)} mm.`
      }
      className="rb-svg h-auto w-full max-w-[560px] overflow-visible"
    >
      <defs>
        <radialGradient id="rb-grad-b" cx="38%" cy="35%" r="62%">
          <stop offset="0%" stopColor="#e8ecf0" />
          <stop offset="55%" stopColor="#b0bac5" />
          <stop offset="100%" stopColor="#6b7a89" />
        </radialGradient>
        <radialGradient id="rb-grad-t" cx="38%" cy="30%" r="62%">
          <stop offset="0%" stopColor="#f0d882" />
          <stop offset="50%" stopColor="#c89d2a" />
          <stop offset="100%" stopColor="#7a5c0a" />
        </radialGradient>
        <linearGradient id="rb-grad-sheet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8d2dc" />
          <stop offset="100%" stopColor="#8fa0b2" />
        </linearGradient>
        <filter id="rb-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="rb-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2b1850" />
          <stop offset="100%" stopColor="#43236f" />
        </linearGradient>
      </defs>

      {/* Frame */}
      <rect x="20" y="20" width={VW - 40} height={VH - 30} rx="18"
        fill="url(#rb-frame)" opacity="0.08"
        stroke="#43236f" strokeWidth="1.5" strokeDasharray="6 5" />

      {/* Guide rail */}
      <rect x={VW / 2 - 7} y="30" width="14" height={TOP.y - r_t - 24}
        rx="4" fill="#43236f" opacity="0.18" />

      {/* Bottom rollers */}
      {([BL, BR] as const).map((c, i) => (
        <g key={i}>
          {/* Shadow */}
          <circle cx={c.x} cy={c.y} r={r_b + 2} fill="#1a1a2e" opacity="0.3" transform="translate(2 3)" />
          <circle cx={c.x} cy={c.y} r={r_b} fill="url(#rb-grad-b)" stroke="#8fa0b2" strokeWidth="1.5" />
          <circle cx={c.x} cy={c.y} r={r_b * 0.22} fill="#475467" stroke="#344054" strokeWidth="1" />
          {/* Animated rotation cross marks */}
          <g className={hasResult ? "rb-spin" : ""} style={{ transformOrigin: `${c.x}px ${c.y}px` }}>
            <line x1={c.x} y1={c.y - r_b * 0.6} x2={c.x} y2={c.y + r_b * 0.6}
              stroke="#667085" strokeWidth="1" opacity="0.5" />
            <line x1={c.x - r_b * 0.6} y1={c.y} x2={c.x + r_b * 0.6} y2={c.y}
              stroke="#667085" strokeWidth="1" opacity="0.5" />
          </g>
        </g>
      ))}

      {/* Top roller */}
      <g className={ghost ? "" : "rb-descend"} style={{ transformOrigin: `${TOP.x}px ${TOP.y}px` }}>
        <ellipse cx={TOP.x} cy={TOP.y + r_t + 4} rx={r_t * 0.9} ry="5" fill="#000" opacity="0.15" />
        <circle cx={TOP.x} cy={TOP.y} r={r_t + 2.5} fill="#1a1a2e" opacity="0.2" transform="translate(2 3)" />
        <circle cx={TOP.x} cy={TOP.y} r={r_t}
          fill="url(#rb-grad-t)" stroke="#c89d2a" strokeWidth="1.8"
          filter={hasResult ? "url(#rb-glow)" : undefined} />
        <circle cx={TOP.x} cy={TOP.y} r={r_t * 0.2} fill="#7a5c0a" stroke="#5a3f05" strokeWidth="1" />
      </g>

      {/* Sheet arc */}
      <path d={sheetPath} fill="none" stroke="url(#rb-grad-sheet)" strokeWidth={4}
        strokeLinecap="round"
        className={hasResult ? "rb-sheet-show" : "rb-sheet-ghost"} />

      {/* PCD dimension line */}
      <line x1={BL.x} y1={dimY_pcd} x2={BR.x} y2={dimY_pcd}
        stroke="#f4b400" strokeWidth="1.2" strokeDasharray="5 4" opacity="0.7" />
      <line x1={BL.x} y1={dimY_pcd - 6} x2={BL.x} y2={dimY_pcd + 6}
        stroke="#f4b400" strokeWidth="1.2" opacity="0.7" />
      <line x1={BR.x} y1={dimY_pcd - 6} x2={BR.x} y2={dimY_pcd + 6}
        stroke="#f4b400" strokeWidth="1.2" opacity="0.7" />
      <text x={VW / 2} y={dimY_pcd + 15} textAnchor="middle" className="rb-dim-text">
        PCD {cfg.C_bb} mm
      </text>

      {/* Vertical dimension V */}
      {!ghost && (
        <>
          <line x1={vertLeft} y1={TOP.y} x2={vertLeft} y2={BL.y}
            stroke="#a78bfa" strokeWidth="1.2" strokeDasharray="5 4" opacity="0.75" />
          <line x1={vertLeft - 5} y1={TOP.y} x2={vertLeft + 5} y2={TOP.y}
            stroke="#a78bfa" strokeWidth="1.2" opacity="0.75" />
          <line x1={vertLeft - 5} y1={BL.y} x2={vertLeft + 5} y2={BL.y}
            stroke="#a78bfa" strokeWidth="1.2" opacity="0.75" />
          <text
            x={vertLeft - 10} y={(TOP.y + BL.y) / 2 + 4}
            textAnchor="middle" className="rb-dim-text rb-dim-vert"
            transform={`rotate(-90 ${vertLeft - 10} ${(TOP.y + BL.y) / 2 + 4})`}
          >
            V = {V_mm.toFixed(1)} mm
          </text>
        </>
      )}

      {/* Labels */}
      <text x={BL.x} y={BL.y + r_b + 36} textAnchor="middle" className="rb-label-text">⌀{cfg.D_b}</text>
      <text x={BR.x} y={BR.y + r_b + 36} textAnchor="middle" className="rb-label-text">⌀{cfg.D_b}</text>
      <text x={TOP.x + r_t + 10} y={TOP.y + 4} textAnchor="start" className="rb-label-text rb-label-top">
        ⌀{cfg.D_t}
      </text>

      {/* Ghost CTA */}
      {ghost && (
        <g className="rb-cta">
          <rect x={VW / 2 - 140} y={16} width="280" height="38" rx="10"
            fill="rgb(21 15 38 / 0.88)" stroke="rgb(215 182 93 / 0.6)" strokeWidth="1" />
          <text x={VW / 2} y={40} textAnchor="middle" className="rb-cta-text">
            Enter radius &amp; thickness to animate
          </text>
        </g>
      )}
    </svg>
  );
}
