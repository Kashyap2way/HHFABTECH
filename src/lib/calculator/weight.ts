/**
 * Steel weight estimate for a horizontal tank (shell + two dish ends + baffles), computed in the
 * browser so it works on `next dev`, previews and the live site alike.
 *
 * Units: areas mm², lengths and thicknesses mm, densities kg/m³, volumes m³.
 *  - Shell: the plate is weighed on its mid-surface, so the inside perimeter grows by π·t.
 *  - Dish ends: a flat end is the cross-section area. An embossed end is a shallow dome; its plate
 *    area is taken as a spherical cap with the same base area: A·(1 + (E/a)²), a = √(A/π).
 *  - Baffles: flat plates of the cross-section area (cut-outs not deducted).
 * Fittings, manholes, brackets, welds and chassis are not included.
 */
export const WEIGHT_MATERIALS = [
  { value: "ms", label: "MS E250", density: 7850 },
  { value: "ss304", label: "SS 304", density: 7930 },
  { value: "ss316", label: "SS 316", density: 8000 },
  { value: "al", label: "Aluminium", density: 2700 },
  { value: "custom", label: "Custom density", density: 7850 },
] as const;

export type WeightMaterial = (typeof WEIGHT_MATERIALS)[number]["value"];

export type WeightInput = {
  areaMm2: number;
  perimeterMm: number;
  lengthMm: number;
  shellMm: number;
  dishMm: number;
  /** emboss depth per end; 0 = flat ends */
  embossMm: number;
  baffles: number;
  density: number;
  filledM3?: number;
  liquidDensity?: number;
};

export type WeightPart = { key: "shell" | "dish" | "baffle"; label: string; kg: number };

export type WeightResult = {
  ok: true;
  parts: WeightPart[];
  shellKg: number;
  dishKg: number;
  baffleKg: number;
  steelKg: number;
  liquidKg: number | null;
  operatingKg: number | null;
  /** plate area of one dish end ÷ its flat area */
  dishAreaFactor: number;
};

export type WeightFailure = { ok: false; errors: Partial<Record<keyof WeightInput, string>> };

const pos = (v: number, hi: number) => Number.isFinite(v) && v > 0 && v <= hi;

export function estimateWeight(i: WeightInput): WeightResult | WeightFailure {
  const errors: WeightFailure["errors"] = {};
  if (!pos(i.areaMm2, 1e8) || !pos(i.perimeterMm, 1e6) || !pos(i.lengthMm, 1e6))
    errors.areaMm2 = "Enter valid tank dimensions first.";
  if (!pos(i.shellMm, 100)) errors.shellMm = "Enter a thickness between 0 and 100 mm.";
  if (!pos(i.dishMm, 100)) errors.dishMm = "Enter a thickness between 0 and 100 mm.";
  if (!pos(i.density, 25000)) errors.density = "Enter a density in kg/m³.";
  if (!(Number.isInteger(i.baffles) && i.baffles >= 0 && i.baffles <= 200)) errors.baffles = "Invalid baffle count.";
  const hasLiquid = i.filledM3 !== undefined || i.liquidDensity !== undefined;
  if (hasLiquid) {
    if (!(Number.isFinite(i.liquidDensity) && (i.liquidDensity as number) > 0 && (i.liquidDensity as number) <= 25000))
      errors.liquidDensity = "Enter the liquid density in kg/m³.";
    if (!(Number.isFinite(i.filledM3) && (i.filledM3 as number) >= 0)) errors.filledM3 = "Invalid filled volume.";
  }
  if (Object.keys(errors).length) return { ok: false, errors };

  const rho = i.density;
  const shellKg =
    ((i.perimeterMm + Math.PI * i.shellMm) / 1000) * (i.lengthMm / 1000) * (i.shellMm / 1000) * rho;
  const a = Math.sqrt(i.areaMm2 / Math.PI);
  const e = Math.max(0, i.embossMm);
  const dishAreaFactor = 1 + (e / a) ** 2;
  const flatOne = (i.areaMm2 / 1e6) * (i.dishMm / 1000) * rho;
  const dishKg = 2 * flatOne * dishAreaFactor;
  const baffleKg = i.baffles * flatOne;
  const steelKg = shellKg + dishKg + baffleKg;
  const liquidKg = hasLiquid ? (i.filledM3 as number) * (i.liquidDensity as number) : null;
  return {
    ok: true,
    parts: [
      { key: "shell", label: "Shell", kg: shellKg },
      { key: "dish", label: "Two dish ends", kg: dishKg },
      { key: "baffle", label: "Baffle plates", kg: baffleKg },
    ],
    shellKg,
    dishKg,
    baffleKg,
    steelKg,
    liquidKg,
    operatingKg: liquidKg === null ? null : steelKg + liquidKg,
    dishAreaFactor,
  };
}
