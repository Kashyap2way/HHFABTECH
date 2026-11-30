/**
 * 3-roller (pyramid) plate bending: offset height reading for a target FINAL radius.
 *
 * Pipeline (all mm / N):
 *  1. Final radius, taken at mid-thickness (neutral axis): Rf.
 *  2. Springback (Kalpakjian, pure bending, elastic / perfectly plastic):
 *        Ri / Rf = 4x^3 - 3x + 1,   x = Ri * Y / (E * t)
 *     Ri is the radius the plate must be rolled to BEFORE it is released. Wide plates (w >> t) bend
 *     in plane strain, so E' = E / (1 - v^2) and Y' = 2 Y / sqrt(3) replace E and Y.
 *  3. Roller geometry: bottom rollers touch the outer face, top roller touches the inner face.
 *        h = sqrt((Ri_in + t + r_b)^2 - (P/2)^2) - Ri_in + r_t
 *     h is the top roller centre height above the line through the two bottom roller centres.
 *  4. Width / machine compliance: roller and frame deflection grow with the bending load, which is
 *     proportional to width x Y x t^2. A shop-calibrated term moves h down for wider plates.
 *  5. Offset reading = reading at top position + (hMax - h).
 */

export type RadiusType = "inner" | "neutral" | "outer";
export type WidthUnit = "ft" | "in" | "mm";
export type MaterialId = "ms250" | "ms350" | "ss202" | "ss304" | "ss316" | "al5052" | "custom";

export const MATERIALS: readonly {
  id: MaterialId;
  name: string;
  /** Young's modulus, N/mm2 */
  E: number;
  /** Yield stress, N/mm2 (typical specified minimum) */
  Y: number;
  nu: number;
}[] = [
  { id: "ms250", name: "Mild steel IS 2062 E250", E: 200000, Y: 250, nu: 0.3 },
  { id: "ms350", name: "Mild steel IS 2062 E350", E: 200000, Y: 350, nu: 0.3 },
  { id: "ss202", name: "Stainless steel 202", E: 197000, Y: 260, nu: 0.3 },
  { id: "ss304", name: "Stainless steel 304", E: 193000, Y: 205, nu: 0.29 },
  { id: "ss316", name: "Stainless steel 316", E: 193000, Y: 205, nu: 0.29 },
  { id: "al5052", name: "Aluminium 5052-H32", E: 70300, Y: 193, nu: 0.33 },
  { id: "custom", name: "Custom (enter E and yield)", E: 200000, Y: 250, nu: 0.3 },
];

export const MM_PER_FT = 304.8;
export const toMm = (v: number, u: WidthUnit) =>
  u === "ft" ? v * MM_PER_FT : u === "in" ? v * 25.4 : v;

export type RollBendInput = {
  /** Radius wanted AFTER the plate is released */
  radius: number;
  radiusType: RadiusType;
  thickness: number;
  /** Plate width along the roller axis, mm */
  width: number;
  E: number;
  Y: number;
  nu: number;
  /** Multiplies the theoretical springback correction (1 = theory). Raise it if trials open up more. */
  springbackTuning: number;
  bottomDia: number;
  topDia: number;
  pcd: number;
  /** Highest top-roller centre height (h) */
  hMax: number;
  /** Lowest top-roller centre height (h) */
  hMin: number;
  /** Scale reading at the highest position */
  readingAtMax: number;
  /** Extra offset (mm of roller travel) per extra foot of width, at the reference job */
  widthCalPerFt: number;
  /** Width at which the machine was calibrated, mm */
  widthRefMm: number;
};

export const DEFAULTS: RollBendInput = {
  radius: 500,
  radiusType: "inner",
  thickness: 6,
  width: 1219.2, // 4 ft
  E: 200000,
  Y: 250,
  nu: 0.3,
  springbackTuning: 1,
  bottomDia: 120,
  topDia: 150,
  pcd: 260,
  hMax: 250,
  hMin: 55,
  readingAtMax: 96,
  widthCalPerFt: 2.5, // 225 at 4 ft -> 230 at 6 ft
  widthRefMm: 1219.2,
};

/** Reference job the width calibration was taken on: 6 mm mild steel, E250 */
const CAL_LOAD_REF = 250 * 6 * 6;

export type RollBendResult =
  | { ok: false; error: string }
  | {
      ok: true;
      /** target FINAL radii */
      RfInner: number;
      RfNeutral: number;
      RfOuter: number;
      /** radius to roll to before release */
      RLoadedNeutral: number;
      RLoadedInner: number;
      /** loaded / final radius (lower = more springback) */
      ratio: number;
      x: number;
      planeStrain: boolean;
      Eeff: number;
      Yeff: number;
      /** roller-geometry height before the width term */
      hIdeal: number;
      widthShift: number;
      /** top roller centre height to set: the offset height (centre to centre) */
      h: number;
      travel: number;
      /** offset height reading on the machine scale */
      reading: number;
      readingMax: number;
      notes: string[];
    };

export const toNeutral = (R: number, type: RadiusType, t: number) =>
  type === "neutral" ? R : type === "inner" ? R + t / 2 : R - t / 2;

/** Kalpakjian ratio Ri / Rf */
export const springRatio = (x: number) => 4 * x ** 3 - 3 * x + 1;

/** Solve the loaded neutral radius for a final neutral radius. null if inputs are not usable. */
export function loadedRadius(Rf: number, E: number, Y: number, t: number): number | null {
  if (!(Rf > 0 && E > 0 && Y > 0 && t > 0)) return null;
  const k = Y / (E * t);
  // g(R) = R / (4x^3 - 3x + 1) rises from 0 to infinity as x goes 0 -> 0.5; find g(R) = Rf
  let lo = 0;
  let hi = 0.5 / k; // x = 0.5: plate would spring fully flat
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    const g = mid / springRatio(mid * k);
    if (g < Rf) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Height of the top roller centre above the bottom-roller centre line for inner radius Ri. */
export const heightFor = (Ri: number, t: number, rb: number, rt: number, pcd: number) =>
  Math.sqrt((Ri + t + rb) ** 2 - (pcd / 2) ** 2) - Ri + rt;

/** Wide-plate rule of thumb: plane strain once width is several times the thickness. */
export const PLANE_STRAIN_WT = 8;

export function calcRollBend(i: RollBendInput): RollBendResult {
  const { thickness: t } = i;
  const rb = i.bottomDia / 2;
  const rt = i.topDia / 2;
  if (!(i.radius > 0)) return { ok: false, error: "Enter the radius you need." };
  if (!(t > 0)) return { ok: false, error: "Enter the sheet thickness." };
  if (!(i.width > 0)) return { ok: false, error: "Enter the sheet width." };
  if (!(i.E > 0 && i.Y > 0 && i.nu >= 0 && i.nu < 0.5))
    return { ok: false, error: "Check the material values (E, yield, Poisson's ratio)." };
  if (!(i.bottomDia > 0 && i.topDia > 0 && i.pcd > 0 && i.hMax > i.hMin && i.hMin > 0))
    return { ok: false, error: "Check the machine values. The highest position must be above the lowest." };

  const RfN = toNeutral(i.radius, i.radiusType, t);
  if (!(RfN > t / 2)) return { ok: false, error: "That radius is smaller than half the sheet thickness." };

  const planeStrain = i.width / t >= PLANE_STRAIN_WT;
  const Eeff = planeStrain ? i.E / (1 - i.nu ** 2) : i.E;
  const Yeff = planeStrain ? (2 / Math.sqrt(3)) * i.Y : i.Y;

  const Rth = loadedRadius(RfN, Eeff, Yeff, t);
  if (Rth === null) return { ok: false, error: "Could not work out the springback. Check the inputs." };
  const tune = Math.max(0, i.springbackTuning);
  const RLN = RfN - tune * (RfN - Rth);
  if (!(RLN > t / 2)) return { ok: false, error: "The springback allowance is too large for this radius." };
  const RLI = RLN - t / 2;
  const x = (RLN * Yeff) / (Eeff * t);
  if (RLI <= rt)
    return {
      ok: false,
      error: `Rolled inside radius (${RLI.toFixed(1)} mm) must be larger than the top roller radius (${rt} mm). This machine cannot roll it in one setting.`,
    };

  const hIdeal = heightFor(RLI, t, rb, rt, i.pcd);
  const loadScale = (i.Y * t * t) / CAL_LOAD_REF;
  // Below 1 ft the straight-line calibration is not meaningful, so the width term stops there.
  const widthShift = i.widthCalPerFt * ((Math.max(i.width, MM_PER_FT) - i.widthRefMm) / MM_PER_FT) * loadScale;
  const h = hIdeal - widthShift;
  const travel = i.hMax - h;
  const reading = i.readingAtMax + travel;
  const readingMax = i.readingAtMax + (i.hMax - i.hMin);

  const notes: string[] = [];
  if (h < i.hMin)
    notes.push(`Needs the top roller below its lowest position (${i.hMin} mm). Use a larger radius, thinner sheet or a pre-bend.`);
  if (h > i.hMax) notes.push("Required position is above the highest top-roller position.");
  if (x >= 0.5) notes.push("Elastic limit reached. The plate would spring back flat.");
  if (!planeStrain) notes.push("Narrow plate: plane-stress constants used (width under 8 × thickness).");
  return {
    ok: true,
    RfInner: RfN - t / 2,
    RfNeutral: RfN,
    RfOuter: RfN + t / 2,
    RLoadedNeutral: RLN,
    RLoadedInner: RLI,
    ratio: RLN / RfN,
    x,
    planeStrain,
    Eeff,
    Yeff,
    hIdeal,
    widthShift,
    h,
    travel,
    reading,
    readingMax,
    notes,
  };
}

export const WIDTH_TABLE_FT = [3, 4, 5, 6, 8, 10] as const;

/**
 * Tightest FINAL inside radius the machine can leave in the plate: top roller at its lowest position.
 * Uses the same springback model in reverse (loaded radius -> final radius).
 */
export function achievableMin(i: RollBendInput) {
  const rb = i.bottomDia / 2;
  const rt = i.topDia / 2;
  const t = i.thickness;
  const loadScale = (i.Y * t * t) / CAL_LOAD_REF;
  const shift = i.widthCalPerFt * ((Math.max(i.width, MM_PER_FT) - i.widthRefMm) / MM_PER_FT) * loadScale;
  const hGeom = i.hMin + shift; // geometric height when the scale is at its lowest
  let lo = rt + 1e-6;
  let hi = 1e7;
  const f = (Ri: number) => heightFor(Ri, t, rb, rt, i.pcd);
  if (!(hGeom > f(lo))) return { RiLoaded: lo, RiFinal: lo };
  for (let k = 0; k < 80; k++) {
    const m = (lo + hi) / 2;
    if (f(m) < hGeom) lo = m;
    else hi = m;
  }
  const RiLoaded = (lo + hi) / 2;
  const RLn = RiLoaded + t / 2;
  const planeStrain = i.width / t >= PLANE_STRAIN_WT;
  const Eeff = planeStrain ? i.E / (1 - i.nu ** 2) : i.E;
  const Yeff = planeStrain ? (2 / Math.sqrt(3)) * i.Y : i.Y;
  const tune = Math.max(0, i.springbackTuning);
  // RLN(Rf) = Rf - tune * (Rf - Rth(Rf)) rises with Rf; invert by bisection
  let a = RLn;
  let b = RLn * 20 + 1000;
  for (let k = 0; k < 80; k++) {
    const m = (a + b) / 2;
    const th = loadedRadius(m, Eeff, Yeff, t) ?? m;
    const rl = m - tune * (m - th);
    if (rl < RLn) a = m;
    else b = m;
  }
  return { RiLoaded, RiFinal: (a + b) / 2 - t / 2 };
}
