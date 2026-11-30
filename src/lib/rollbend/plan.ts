/**
 * Bend plan: from the volume calculator's tank profile to a step-by-step roll-bending schedule.
 * Every step says where on the sheet (distance from the leading edge), what final radius, and the
 * offset reading to set. Ported conventions:
 *  - profile dimensions are INSIDE dimensions (same as the calculator's capacity maths)
 *  - distances run along the neutral axis, from the sheet's leading edge (seam at the bottom centre)
 */
import { spellParts } from "@/lib/calculator/profile";
import {
  achievableMin,
  calcRollBend,
  type RollBendInput,
} from "./core";

export type PlanShape = "spell" | "circle" | "oval";

export type PlanGeom = {
  shape: PlanShape;
  W: number;
  H: number;
  Rw: number;
  Rh: number;
  bend: number;
};

export type PlanStatus = "roll" | "flat" | "press";

export type PlanStep = {
  no: number;
  kind: "arc" | "corner" | "flat";
  label: string;
  startMm: number;
  endMm: number;
  lengthMm: number;
  /** Final inside radius wanted for this part (Infinity = flat) */
  RiFinal: number;
  /** Neutral radius of the finished part (a very large number when flat) */
  RfNeutral: number;
  status: PlanStatus;
  /** Top roller centre height to set (offset height) */
  h: number;
  /** Geometry height used for the animation */
  hDraw: number;
  /** Offset height reading on the machine scale */
  reading: number;
  /** Final inside radius the machine really leaves when pressing (press steps only) */
  achievedRi?: number;
  note?: string;
};

export type Plan = {
  steps: PlanStep[];
  totalMm: number;
  /** Sheet length by the calculator's own formula, for comparison */
  toolSheetMm: number;
  /** Sum of springback-free (inside) lengths */
  insideMm: number;
  warnings: string[];
};

const FLAT = 1e6;
const asin = (x: number) => Math.asin(Math.max(-1, Math.min(1, x)));

type Raw = {
  kind: PlanStep["kind"];
  label: string;
  /** inside radius (mm, Infinity when flat) */
  Ri: number;
  /** length measured on the inside face */
  inner: number;
};

function spellRaw(g: PlanGeom): { raws: Raw[]; cornerDeg: number } | null {
  const p = spellParts(g.W, g.H, g.Rw, g.Rh, g.bend);
  if (!p.valid) return null;
  const { h1, h2 } = p;
  const r1 = h1 > 1e-6 ? (g.Rw * g.Rw + 4 * h1 * h1) / (8 * h1) : Number.POSITIVE_INFINITY;
  const r2 = h2 > 1e-6 ? (g.Rh * g.Rh + 4 * h2 * h2) / (8 * h2) : Number.POSITIVE_INFINITY;
  const a1 = Number.isFinite(r1) ? asin(g.Rw / 2 / r1) : 0;
  const a2 = Number.isFinite(r2) ? asin(g.Rh / 2 / r2) : 0;
  const La1 = Number.isFinite(r1) ? r1 * 2 * a1 : g.Rw;
  const La2 = Number.isFinite(r2) ? r2 * 2 * a2 : g.Rh;
  const phi = Math.max(0, Math.PI / 2 - a1 - a2);
  const bend = Math.max(g.bend, 1e-3);
  const T = bend * Math.tan(phi / 2);
  const phiF = phi + (Number.isFinite(r1) ? T / r1 : 0) + (Number.isFinite(r2) ? T / r2 : 0);
  const corner = (n: number): Raw => ({
    kind: "corner",
    label: `Corner ${n}`,
    Ri: bend,
    inner: bend * phiF,
  });
  const half = (n: string): Raw => ({
    kind: Number.isFinite(r1) ? "arc" : "flat",
    label: `Bottom ${n} half`,
    Ri: r1,
    inner: La1 / 2 - T,
  });
  const raws: Raw[] = [
    half("first"),
    corner(1),
    { kind: Number.isFinite(r2) ? "arc" : "flat", label: "Side A", Ri: r2, inner: La2 - 2 * T },
    corner(2),
    { kind: Number.isFinite(r1) ? "arc" : "flat", label: "Top", Ri: r1, inner: La1 - 2 * T },
    corner(3),
    { kind: Number.isFinite(r2) ? "arc" : "flat", label: "Side B", Ri: r2, inner: La2 - 2 * T },
    corner(4),
    half("second"),
  ];
  return { raws, cornerDeg: (phi * 180) / Math.PI };
}

function ovalRaw(g: PlanGeom): Raw[] {
  const a = g.W / 2;
  const b = g.H / 2;
  const n = 12;
  const out: Raw[] = [];
  for (let i = 0; i < n; i++) {
    const th0 = (2 * Math.PI * i) / n;
    const th1 = (2 * Math.PI * (i + 1)) / n;
    const mid = (th0 + th1) / 2;
    const sp = (th: number) => Math.hypot(a * Math.sin(th), b * Math.cos(th));
    const len = ((th1 - th0) / 6) * (sp(th0) + 4 * sp(mid) + sp(th1)); // Simpson
    const rho =
      (a * a * Math.sin(mid) ** 2 + b * b * Math.cos(mid) ** 2) ** 1.5 / (a * b);
    out.push({ kind: "arc", label: `Arc ${i + 1}`, Ri: rho, inner: len });
  }
  return out;
}

export function buildPlan(
  g: PlanGeom,
  base: RollBendInput,
  toolSheetMm: number,
): Plan | null {
  const t = base.thickness;
  if (!(t > 0)) return null;
  let raw: Raw[] | null;
  let cornerDeg = 90;
  if (g.shape === "circle") {
    raw = [{ kind: "arc", label: "Full circle", Ri: g.H / 2, inner: Math.PI * g.H }];
  } else if (g.shape === "oval") {
    raw = ovalRaw(g);
  } else {
    const sp = spellRaw(g);
    raw = sp ? sp.raws : null;
    if (sp) cornerDeg = sp.cornerDeg;
  }
  if (!raw) return null;

  const minAch = achievableMin(base);
  const warnings: string[] = [];
  let pos = 0;
  const steps: PlanStep[] = [];
  raw.forEach((r, idx) => {
    const flat = !Number.isFinite(r.Ri) || r.Ri > FLAT;
    const RiFinal = flat ? Number.POSITIVE_INFINITY : r.Ri;
    const len = flat ? r.inner : r.inner * ((r.Ri + t / 2) / r.Ri);
    const start = pos;
    pos += len;

    const input: RollBendInput = {
      ...base,
      radius: flat ? FLAT : r.Ri,
      radiusType: "inner",
    };
    const res = calcRollBend(input);
    let status: PlanStatus = flat ? "flat" : "roll";
    let h: number;
    let hDraw: number;
    let reading: number;
    let note: string | undefined;
    let achievedRi: number | undefined;
    const readingMax = base.readingAtMax + (base.hMax - base.hMin);
    if (res.ok && res.h >= base.hMin) {
      h = res.h;
      hDraw = res.hIdeal;
      reading = res.reading;
      if (res.h > base.hMax) note = "Above the highest roller position: this part is effectively flat.";
    } else {
      status = "press";
      h = base.hMin;
      hDraw = base.hMin + (res.ok ? res.widthShift : 0);
      reading = readingMax;
      achievedRi = minAch.RiFinal;
      note = `Tighter than this machine can roll. Press at the lowest position (${base.hMin} mm). Best final inside radius about ${minAch.RiFinal.toFixed(0)} mm; use a press brake or a smaller top roller for the exact ${r.Ri.toFixed(0)} mm.`;
      if (r.kind !== "corner")
        warnings.push(`${r.label}: radius ${r.Ri.toFixed(0)} mm is below this machine's limit.`);
    }
    steps.push({
      no: idx + 1,
      kind: r.kind,
      label: r.label,
      startMm: start,
      endMm: pos,
      lengthMm: len,
      RiFinal,
      RfNeutral: flat ? FLAT : r.Ri + t / 2,
      status,
      h,
      hDraw,
      reading,
      achievedRi,
      note,
    });
  });
  if (steps.some((s) => s.status === "press" && s.kind === "corner"))
    warnings.unshift(
      `Corner radius is smaller than the top roller (${base.topDia / 2} mm). Corners are pressed at the lowest position; expect about ${minAch.RiFinal.toFixed(0)} mm after springback.`,
    );
  const insideMm = raw.reduce((s, r) => s + r.inner, 0);
  if (toolSheetMm > 0 && Math.abs(pos - toolSheetMm) > 25)
    warnings.push(
      `Plan sheet length ${pos.toFixed(0)} mm differs from the calculator's sheet-length estimate (${toolSheetMm.toFixed(0)} mm). The calculator treats every Spell corner as a 90° quarter circle; the profile's real corner turns about ${cornerDeg.toFixed(0)}°. Confirm which one your shop cuts to.`,
    );
  return { steps, totalMm: pos, toolSheetMm, insideMm, warnings };
}
