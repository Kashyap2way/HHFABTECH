"use client";

import { useEffect, useRef, useState } from "react";
import { fmt, LITRES_PER_UNIT, type VolumeUnit } from "@/lib/calculator/units";
import { cn } from "@/lib/utils";
import type { CalculatorApi } from "./useCalculator";

export type Precision = "auto" | "0" | "1" | "2" | "3";

export const UNIT_NAME: Record<VolumeUnit, string> = {
  L: "litres",
  KL: "KL",
  m3: "m³",
  ft3: "ft³",
  galUS: "US gal",
};

/** Digits shown when the visitor leaves precision on Auto. */
const AUTO_DIGITS: Record<VolumeUnit, number> = { L: 0, KL: 3, m3: 3, ft3: 2, galUS: 0 };

export const digitsFor = (unit: VolumeUnit, p: Precision) =>
  p === "auto" ? AUTO_DIGITS[unit] : Number(p);

/** Eases a displayed number to its new target; jumps straight there under reduced motion. */
function useAnimatedNumber(target: number, enabled: boolean, ms = 360) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled || reduce || !Number.isFinite(target) || !Number.isFinite(from.current)) {
      from.current = target;
      setV(target);
      return undefined;
    }
    const a = from.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const cur = a + (target - a) * (1 - (1 - k) ** 3);
      from.current = cur;
      setV(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, enabled, ms]);
  return v;
}

const Tile = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5">
    <dt className="text-[10px] font-semibold tracking-[0.08em] text-white/55 uppercase">{label}</dt>
    <dd className="mt-0.5 truncate text-sm font-semibold text-white tabular-nums">{value}</dd>
  </div>
);

/**
 * Premium dark result card. Always dark (data-keep-colors) so it stays the focus in both themes.
 * The headline is the filled volume in the chosen unit; invalid input shows an empty state,
 * never a stale or invented figure.
 */
export function ResultsPanel({
  calc,
  unit,
  precision,
}: {
  calc: CalculatorApi;
  unit: VolumeUnit;
  precision: Precision;
}) {
  const r = calc.result;
  const per = LITRES_PER_UNIT[unit];
  const digits = digitsFor(unit, precision);
  const shown = useAnimatedNumber(r ? r.filledL / per : 0, !!r);
  const pct = r ? Math.max(0, Math.min(100, r.fillPercent)) : 0;
  const finalText = r ? fmt(r.filledL / per, digits) : "";
  const dash = "—";

  return (
    <section
      aria-label="Results"
      data-keep-colors
      className="relative overflow-hidden rounded-[20px] border border-white/[0.06] bg-[linear-gradient(160deg,#171a21,#0d0f13_70%)] p-4 text-white shadow-[0_22px_48px_-24px_rgb(16_24_40/0.7)] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-[radial-gradient(circle,rgb(215_182_93/0.2),transparent_70%)]"
      />
      <div className="relative flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold tracking-[0.14em] text-white/60 uppercase">
          Calculated filled volume
        </p>
        <span
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
            r ? "border-[#d7b65d]/40 bg-[#d7b65d]/10 text-[#e8cd7f]" : "border-white/10 text-white/40",
          )}
        >
          {r ? `${fmt(r.fillPercent, 1)}% full` : "No result yet"}
        </span>
      </div>

      {/* Screen readers get the settled value once; the tween is visual only. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {r
          ? `Filled volume ${finalText} ${UNIT_NAME[unit]}. Capacity ${fmt(r.capacityL / per, digits)} ${UNIT_NAME[unit]}, ${fmt(r.fillPercent, 1)} percent full.`
          : calc.ok
            ? "Check the fill value."
            : "Enter the tank dimensions to calculate capacity."}
      </p>

      <div className="relative mt-2 flex items-baseline gap-2" aria-hidden="true">
        <strong className="text-[clamp(38px,7vw,60px)] leading-none font-bold tracking-[-0.04em] tabular-nums">
          {r ? fmt(shown, digits) : "0"}
        </strong>
        <span className="text-sm font-bold text-[#d7b65d]">{UNIT_NAME[unit]}</span>
      </div>

      {/* fill progress */}
      <div className="relative mt-5">
        <div
          role="progressbar"
          aria-label="Tank fill"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={r ? Math.round(pct) : 0}
          className="h-2.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#b8860b,#f0d27a)] shadow-[0_0_14px_rgb(215_182_93/0.5)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-white/55 tabular-nums">
          <span>{r ? `Liquid depth ${fmt(r.depthMm, 0)} mm` : "Empty"}</span>
          <span>{r ? `of ${fmt(r.maxDepthMm, 0)} mm` : "Full"}</span>
        </div>
      </div>

      <dl className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Tile label="Capacity" value={r ? `${fmt(r.capacityL / per, digits)} ${UNIT_NAME[unit]}` : dash} />
        <Tile label="Capacity (L)" value={r ? `${fmt(r.capacityL, 0)} L` : dash} />
        <Tile label="KL / m³" value={r ? fmt(r.filledL / 1000, 3) : dash} />
        <Tile label="Cubic feet" value={r ? fmt(r.filledL / 28.316846592, 2) : dash} />
        <Tile label="US gallons" value={r ? fmt(r.filledL * 0.2641720524, 0) : dash} />
        <Tile label="Fill depth" value={r ? `${fmt(r.depthMm, 0)} mm` : dash} />
      </dl>

      {!r ? (
        <p className="relative mt-4 rounded-xl border border-dashed border-white/15 px-3 py-2.5 text-xs leading-relaxed text-white/65">
          {calc.ok
            ? "Check the fill value to see the volume."
            : "Enter the tank dimensions above to calculate the capacity and filled volume."}
        </p>
      ) : null}
    </section>
  );
}
