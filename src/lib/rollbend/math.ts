/**
 * Roll Bending Offset Calculator — Core Mathematics
 *
 * Geometry for a 3-roller pyramid/pinch bending machine:
 *   - Two driven bottom rollers of equal diameter (D_b), spaced at PCD distance (C_bb)
 *   - One top adjustable roller of diameter (D_t), above the bottom pair centreline
 *   - Offset height (H) = vertical displacement of the top roller downward from its
 *     highest mechanical position (reading on a gauge / DRO / depth screw)
 *
 * The relationship that ties everything together:
 *   The effective bending radius R_eff is the radius the neutral axis of the sheet
 *   bends to. It equals the distance from the top-roller centreline to the common
 *   centreline of the two bottom rollers, minus half the top-roller radius, minus
 *   half the bottom-roller radius, minus the sheet thickness t.
 *
 *   Let:
 *     r_t  = D_t / 2         (top roller radius)
 *     r_b  = D_b / 2         (bottom roller radius)
 *     a    = C_bb / 2        (half-span between bottom roller centres)
 *     H_max = max_offset     (gauge reading when top roller is at highest position, 96 mm default)
 *     H    = offset reading  (what we want to calculate)
 *
 *   At any offset H the vertical distance from top-roller centre to the
 *   bottom-roller centre-line is:
 *     V(H) = C_vert_max - H         where C_vert_max = top-to-bottomline at H=0 (max up)
 *
 *   From geometry the bending centre-to-roller-contact radius is:
 *     Rbend(H) = √( V(H)² + a² )   — distance from top-roller centre to each
 *                                      bottom-roller contact point along the neutral axis
 *   But the actual neutral-axis bending radius is:
 *     R_neutral = Rbend(H) - r_t - r_b   (subtract the two roller radii)
 *
 *   And the inside radius of the bent sheet is:
 *     R_inside = R_neutral - t/2
 *
 *   The relationship we use to SOLVE for H given a desired R:
 *     R_neutral_desired = R_desired + t/2
 *     Rbend_desired     = R_neutral_desired + r_t + r_b
 *     V_desired         = √( Rbend_desired² - a² )
 *     H_desired         = C_vert_max - V_desired
 */

export interface MachineConfig {
  /** Bottom roller diameter in mm (both are equal) */
  D_b: number;
  /** Top roller diameter in mm */
  D_t: number;
  /** Centre-to-centre distance (PCD) between the two bottom rollers, mm */
  C_bb: number;
  /** Vertical centre-to-centre distance from top roller to bottom-roller centreline
   *  when the top roller is at its HIGHEST mechanical position, mm */
  C_vert_max: number;
  /** Gauge/offset reading that corresponds to the highest position (usually 96 mm) */
  H_at_max: number;
}

export const DEFAULT_MACHINE: MachineConfig = {
  D_b: 120,
  D_t: 150,
  C_bb: 260,
  C_vert_max: 250,
  H_at_max: 96,
};

export interface BendResult {
  /** Requested inside radius, mm */
  R_inside: number;
  /** Neutral-axis radius, mm */
  R_neutral: number;
  /** Distance from top-roller centre to bottom-roller contact (geometric), mm */
  R_bend: number;
  /** Vertical separation of roller centres at this offset, mm */
  V: number;
  /** Offset height reading (gauge), mm */
  H: number;
  /** Whether this result is geometrically achievable with this machine */
  feasible: boolean;
  /** Human-readable note if not feasible */
  note?: string;
}

/**
 * Given desired inside radius R_inside and sheet thickness t,
 * return the required offset height reading H.
 */
export function calcOffsetForRadius(
  R_inside: number,
  t: number,
  cfg: MachineConfig,
): BendResult {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;

  // Neutral-axis radius (mid-sheet)
  const R_neutral = R_inside + t / 2;

  // Distance from top-roller centre to the bending arc centre
  const R_bend = R_neutral + r_t + r_b;

  // Required vertical separation of roller centres
  const v2 = R_bend * R_bend - a * a;

  if (v2 <= 0) {
    return {
      R_inside,
      R_neutral,
      R_bend,
      V: 0,
      H: 0,
      feasible: false,
      note: `The span between bottom rollers (${cfg.C_bb} mm) is too wide for this radius. Reduce the bottom-roller span or use a larger radius.`,
    };
  }

  const V = Math.sqrt(v2);
  // Offset = how much we move the top roller DOWN from its highest position
  const H = cfg.C_vert_max - V;

  // The gauge reading is H_at_max when roller is at highest (V = C_vert_max),
  // and decreases as we move roller down (H increases).
  // Gauge reading = H_at_max - H  (reading goes lower as the roller comes down more)
  // Wait — re-read spec: "at highest position offset reading is 96 mm"
  // So the gauge counts DOWN from 96 as roller descends (96 means roller all the way up)
  // Gauge = H_at_max - H
  const gauge = cfg.H_at_max - H;

  let feasible = true;
  let note: string | undefined;

  if (H < 0) {
    feasible = false;
    note = `The required vertical roller separation (${V.toFixed(1)} mm) is greater than the maximum (${cfg.C_vert_max} mm). The desired radius is too large for this machine — it exceeds the roller geometry at maximum height.`;
  } else if (gauge < 0) {
    feasible = false;
    note = `Offset reading would be negative (${gauge.toFixed(1)} mm). The required radius is larger than the machine can produce — raise the top roller further.`;
  }

  return {
    R_inside,
    R_neutral,
    R_bend,
    V,
    H: gauge, // return the gauge reading
    feasible,
    note,
  };
}

/**
 * Generate a table of offset readings for a range of radii,
 * useful for the display table (every 50 mm step, plus the target).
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

/**
 * From a gauge reading H, back-calculate what inside radius results.
 */
export function radiusFromOffset(
  H_gauge: number,
  t: number,
  cfg: MachineConfig,
): number {
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;
  const H = cfg.H_at_max - H_gauge; // actual downward displacement
  const V = cfg.C_vert_max - H;
  const R_bend = Math.sqrt(V * V + a * a);
  const R_neutral = R_bend - r_t - r_b;
  const R_inside = R_neutral - t / 2;
  return R_inside;
}

/** Clamp a number between min and max */
export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Convert bend radius to arc length for a given arc angle in degrees */
export function arcLength(R: number, angleDeg: number): number {
  return (R * angleDeg * Math.PI) / 180;
}

/** Minimum inside radius achievable by the machine (top roller fully down) */
export function minAchievableRadius(cfg: MachineConfig): number {
  // At maximum downward position: V approaches r_t + r_b (rollers nearly touching)
  // We use H = H_at_max as the max stroke; gauge = 0 means roller is as far down as possible
  const H_down = cfg.H_at_max; // full stroke down
  const V = cfg.C_vert_max - H_down;
  const r_t = cfg.D_t / 2;
  const r_b = cfg.D_b / 2;
  const a = cfg.C_bb / 2;
  const R_bend = Math.sqrt(V * V + a * a);
  return R_bend - r_t - r_b - 0; // t=0 gives neutral-axis = inside-radius minimum
}
