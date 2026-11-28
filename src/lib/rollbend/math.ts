/**
 * Roll Bending Offset Calculator — Core Mathematics
 *
 * Machine geometry (3-roller pyramid / "pinch" type):
 *   - Two fixed driven bottom rollers, equal diameter D_b, centres spaced PCD = C_bb apart.
 *   - One adjustable top roller, diameter D_t, whose centre sits directly above the
 *     mid-point between the bottom two. It is lowered to press the sheet.
 *
 * GAUGE CONVENTION (as confirmed by machine behaviour):
 *   The gauge/DRO/depth-screw counts the TOTAL height of the top-roller centre
 *   above some fixed datum, expressed as an offset reading.
 *   - At the highest mechanical position: roller-centre-to-bottom-centreline = C_vert_max
 *     and the gauge reads H_ref (96 mm in the default machine).
 *   - As the roller is pressed DOWN, V decreases and the gauge reading INCREASES.
 *   - Formula:  gauge = H_ref + (C_vert_max − V)
 *               V     = C_vert_max − (gauge − H_ref)
 *
 * Example (default machine):
 *   C_vert_max = 250 mm, H_ref = 96 mm
 *   At highest:  V = 250, gauge = 96 + (250−250) = 96
 *   Sheet-tangent (V = r_t + r_b = 75+60 = 135 mm):
 *     gauge = 96 + (250−135) = 96 + 115 = 211  ← rollers just touching, R = ∞
 *   Min radius (roller as far down as stroke allows):
 *     gauge approaches 96 + 250 − (r_t + r_b) = 211 mm as theoretical limit
 *
 * BENDING GEOMETRY:
 *   r_t   = D_t / 2  (top roller radius)
 *   r_b   = D_b / 2  (bottom roller radius)
 *   a     = C_bb / 2 (half-span, bottom roller centres)
 *
 *   V     = vertical separation of top-roller centre to bottom-roller centreline
 *   R_bend = √(V² + a²)              — hypotenuse of the roller-triangle
 *   R_neutral = R_bend − r_t − r_b   — neutral-axis bending radius
 *   R_inside  = R_neutral − t/2      — inside face radius of the bent sheet
 *
 * TO SOLVE for gauge given a desired inside radius:
 *   R_neutral = R_inside + t/2
 *   R_bend    = R_neutral + r_t + r_b
 *   V         = √(R_bend² − a²)
 *   gauge     = H_ref + (C_vert_max − V)
 *
 * SHEET LENGTH: does NOT affect the produced radius. The same gauge reading
 * produces the same curvature on any sheet length. Sheet length only determines
 * how many degrees of arc you get per pass (arc angle = sheet_length / R_neutral).
 * For a full cylinder you need sheet_length ≥ 2π × R_neutral.
 */

export interface MachineConfig {
  /** Bottom roller diameter in mm (both are equal) */
  D_b: number;
  /** Top roller diameter in mm */
  D_t: number;
  /** Centre-to-centre PCD between the two bottom rollers, mm */
  C_bb: number;
  /** Vertical centre-to-centre from top roller to bottom-roller centreline
   *  when the top roller is at its HIGHEST position, mm */
  C_vert_max: number;
  /** Gauge reading that corresponds to the highest (reference) position, mm
   *  The gauge increases as the roller descends. */
  H_ref: number;
}

export const DEFAULT_MACHINE: MachineConfig = {
  D_b: 120,
  D_t: 150,
  C_bb: 260,
  C_vert_max: 250,
  H_ref: 96,
};

export interface BendResult {
  /** Requested inside radius, mm */
  R_inside: number;
  /** Neutral-axis bending radius, mm */
  R_neutral: number;
  /** Geometric distance from top-roller centre to bottom-roller contact point, mm */
  R_bend: number;
  /** Vertical separation of roller centres, mm */
  V: number;
  /** Gauge reading to set on the machine, mm */
  gauge: number;
  /** Downward displacement from the highest position, mm (= gauge − H_ref) */
  displacement: number;
  /** Whether this result is geometrically achievable */
  feasible: boolean;
  /** Human-readable note when not feasible */
  note?: string;
}

/**
 * Given desired inside radius and sheet thickness, return the gauge reading to set.
 */
export function calcOffsetForRadius(
  R_inside: number,
  t: number,
  cfg: MachineConfig,
): BendResult {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;

  const R_neutral = R_inside + t / 2;
  const R_bend = R_neutral + r_t + r_b;

  const v2 = R_bend * R_bend - a * a;

  // Geometry: R_bend must be > a (half-span), otherwise the triangle is impossible.
  if (v2 <= 0) {
    return {
      R_inside,
      R_neutral,
      R_bend,
      V: 0,
      gauge: 0,
      displacement: 0,
      feasible: false,
      note: `The bottom-roller half-span (${a} mm) exceeds the geometric bending radius (${R_bend.toFixed(1)} mm). This combination of roller spacing and target radius is physically impossible — widen the target radius or reduce the PCD.`,
    };
  }

  const V = Math.sqrt(v2);

  // gauge = H_ref + (C_vert_max − V)
  // This is > H_ref when roller is pressed down (V < C_vert_max).
  const displacement = cfg.C_vert_max - V; // how far down the roller has moved
  const gauge = cfg.H_ref + displacement;

  let feasible = true;
  let note: string | undefined;

  // V > C_vert_max means roller would need to be ABOVE its highest position — impossible.
  if (V > cfg.C_vert_max) {
    feasible = false;
    note = `Required vertical separation (${V.toFixed(1)} mm) exceeds the machine maximum (${cfg.C_vert_max} mm). The target radius is too large — the top roller cannot reach high enough. Use a machine with a greater reference height.`;
  }

  // V < r_t + r_b means rollers would physically overlap — impossible.
  const minV = r_t + r_b;
  if (V < minV) {
    feasible = false;
    note = `Required V (${V.toFixed(1)} mm) is less than the sum of roller radii (${minV} mm). The target radius is smaller than the physical minimum for this machine.`;
  }

  return { R_inside, R_neutral, R_bend, V, gauge, displacement, feasible, note };
}

/**
 * Back-calculate the inside radius produced by a given gauge reading.
 */
export function radiusFromGauge(
  gauge: number,
  t: number,
  cfg: MachineConfig,
): number {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;
  const displacement = gauge - cfg.H_ref;      // how far down from reference
  const V = cfg.C_vert_max - displacement;      // vertical separation
  const R_bend = Math.sqrt(V * V + a * a);
  const R_neutral = R_bend - r_t - r_b;
  return R_neutral - t / 2;                    // inside-face radius
}

/**
 * Minimum achievable inside radius (roller fully descended to minimum V = r_t + r_b).
 * t = 0 gives the absolute minimum neutral-axis radius.
 */
export function minAchievableRadius(cfg: MachineConfig, t = 0): number {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;
  // Minimum V is when rollers just touch: V_min = r_t + r_b
  const V_min = r_t + r_b;
  const R_bend_min = Math.sqrt(V_min * V_min + a * a);
  return R_bend_min - r_t - r_b - t / 2;
}

/**
 * Gauge reading when the top roller just touches the sheet surface
 * (infinite radius — straight sheet, rollers tangent).
 * This is the gauge you set before you start pressing.
 */
export function tangentGauge(t: number, cfg: MachineConfig): number {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  // At tangency: V = r_t + r_b + t  (outer faces just touch the sheet)
  const V_tangent = r_t + r_b + t;
  const displacement = cfg.C_vert_max - V_tangent;
  return cfg.H_ref + displacement;
}

/**
 * Build a reference table of gauge readings for a range of inside radii.
 */
export function buildOffsetTable(
  R_min: number,
  R_max: number,
  step: number,
  t: number,
  cfg: MachineConfig,
): BendResult[] {
  const rows: BendResult[] = [];
  for (let R = R_min; R <= R_max + 0.001; R += step) {
    rows.push(calcOffsetForRadius(Math.round(R), t, cfg));
  }
  return rows;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
