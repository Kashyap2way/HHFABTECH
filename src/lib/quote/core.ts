/**
 * Quote builder core, ported from the static site's quote-core.js.
 * Pure functions + the shared session state shape. No DOM, no three.js.
 *
 * Capacity -> size uses the same Spell profile and baffle rules as the calculator.
 */
import { baffles as calcBaffles } from "@/lib/calculator/fabrication";
import { DEFAULT_EMBOSS_MM, SPELL_REF, spellParts } from "@/lib/calculator/profile";

export const QUOTE_CFG = {
  /** Maximum cross-section, mm */
  maxW: 2400,
  maxH: 1830,
  emboss: DEFAULT_EMBOSS_MM,
  baffle: {
    sectionL: 5000,
    overrunPct: 20,
    usablePct: 95,
    round4000: false,
    evenRound: true,
  },
  /** PLACEHOLDERS: tonnes per kilolitre by product (customer can override in the UI). */
  density: {
    petroleum: 0.83,
    chemical: 1.0,
    fuel: 0.83,
    ss: 1.0,
    storage: 1.0,
    water: 1.0,
  },
  /** PRICING: null = not set yet, the UI shows "₹ X". Fill these in when the rate card is ready. */
  pricing: {
    gstPct: 18,
    perKL: null as number | null,
    materialFactor: {
      ms: 1,
      ss202: null,
      ss304: null,
      ss316: null,
      al6016: null,
    } as Record<MaterialId, number | null>,
    accessory: {} as Record<string, number | undefined>,
  },
} as const;

export type ProductId =
  | "petroleum"
  | "chemical"
  | "fuel"
  | "ss"
  | "storage"
  | "water";
export type MaterialId = "ms" | "ss202" | "ss304" | "ss316" | "al6016";
export type AccessoryId =
  | "catwalk"
  | "bumper"
  | "railguard"
  | "valvebox"
  | "eso"
  | "hosecarrier"
  | "nozzlebox"
  | "mudguard"
  | "fire";
export type CapacityUnit = "KL" | "TON";

export const PRODUCTS: readonly { id: ProductId; name: string }[] = [
  { id: "petroleum", name: "Petroleum / Diesel Tanker" },
  { id: "chemical", name: "Chemical Tanker" },
  { id: "fuel", name: "Fuel Bowser" },
  { id: "ss", name: "Stainless Steel Tanker" },
  { id: "storage", name: "Storage Tank" },
  { id: "water", name: "Water Tanker" },
];

export const MATERIALS: readonly { id: MaterialId; name: string }[] = [
  { id: "ms", name: "MS (Mild Steel)" },
  { id: "ss202", name: "SS 202" },
  { id: "ss304", name: "SS 304" },
  { id: "ss316", name: "SS 316" },
  { id: "al6016", name: "Aluminium 6016" },
];

export const ACCESSORIES: readonly {
  id: AccessoryId;
  name: string;
  /** Ticked by default */
  standard: boolean;
}[] = [
  { id: "catwalk", name: "Catwalk + Ladder", standard: true },
  { id: "bumper", name: "Rear Bumper", standard: true },
  { id: "railguard", name: "Railguard / Sideguard", standard: true },
  { id: "valvebox", name: "Valve box", standard: true },
  { id: "eso", name: "Emergency Shutoff Lever", standard: true },
  {
    id: "hosecarrier",
    name: "Hose pipe carrier (10 ft × 4 in filling pipe)",
    standard: true,
  },
  { id: "nozzlebox", name: "Delivery nozzle box", standard: true },
  {
    id: "mudguard",
    name: "Mudguard + steering-wheel tyre mudguard",
    standard: true,
  },
  { id: "fire", name: "Fire extinguisher + stand", standard: false },
];

export const toKL = (value: number, unit: CapacityUnit, density: number) =>
  unit === "TON" ? value / density : value;

export type TankSize = {
  W: number;
  H: number;
  /** Straight shell length, mm */
  L: number;
  emboss: number;
  areaMm2: number;
  dishEnds: 2;
};

/** Size the Spell tank at the maximum cross-section for a capacity in litres; null if it cannot be sized. */
export function sizeTank(capL: number): TankSize | null {
  if (!(capL > 0)) return null;
  const W = QUOTE_CFG.maxW;
  const H = QUOTE_CFG.maxH;
  const emboss = QUOTE_CFG.emboss;
  const area = spellParts(
    W,
    H,
    (W * SPELL_REF.Rw) / SPELL_REF.W,
    (H * SPELL_REF.Rh) / SPELL_REF.H,
    SPELL_REF.bend,
  ).area; // mm²
  // capacity = A * (L + 4/3 * emboss)
  const L = (capL * 1e6) / area - (4 / 3) * emboss;
  return L > 0 ? { W, H, L, emboss, areaMm2: area, dishEnds: 2 } : null;
}

export function quoteBaffles(capL: number) {
  const b = QUOTE_CFG.baffle;
  return calcBaffles({
    capacityL: capL,
    sectionL: b.sectionL,
    overrunPct: b.overrunPct,
    usablePct: b.usablePct,
    evenRound: b.evenRound,
    round4000: b.round4000,
    manualCount: null,
    enabled: true,
  });
}

export type QuoteState = {
  v: 1;
  product: ProductId;
  unit: CapacityUnit;
  capacity: string;
  density: number | null;
  material: MaterialId;
  accessories: AccessoryId[];
  /** Set when the capacity was imported from the calculator */
  fromCalculator: string | null;
};

/** Price with GST. Returns null until the rate card (QUOTE_CFG.pricing) is filled in. */
export function quotePrice(q: {
  capacityKL: number;
  material: MaterialId;
  accessories: readonly AccessoryId[];
}) {
  const P = QUOTE_CFG.pricing;
  const mf = P.materialFactor[q.material];
  if (P.perKL == null || mf == null) return null;
  let subtotal = P.perKL * q.capacityKL * mf;
  for (const id of q.accessories) {
    const a = P.accessory[id];
    if (a == null) return null;
    subtotal += a;
  }
  const gst = (subtotal * P.gstPct) / 100;
  return { subtotal, gst, total: subtotal + gst };
}

/** Same key as the static site so a calculator hand-off keeps working. */
export const QUOTE_STORAGE_KEY = "hh_quote_v1";

export const defaultQuoteState = (): QuoteState => ({
  v: 1,
  product: "petroleum",
  unit: "KL",
  capacity: "",
  density: null,
  material: "ms",
  accessories: ACCESSORIES.filter((a) => a.standard).map((a) => a.id),
  fromCalculator: null,
});

export function loadQuoteState(): QuoteState {
  try {
    const raw = sessionStorage.getItem(QUOTE_STORAGE_KEY);
    const s = raw ? (JSON.parse(raw) as Partial<QuoteState>) : null;
    return s && s.v === 1
      ? { ...defaultQuoteState(), ...s }
      : defaultQuoteState();
  } catch {
    return defaultQuoteState();
  }
}

export function saveQuoteState(s: QuoteState) {
  try {
    sessionStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: the quote still works, it just is not remembered */
  }
}
