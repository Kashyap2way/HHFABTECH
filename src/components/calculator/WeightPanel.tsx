"use client";

import { useMemo, useState } from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  evalExpr,
  fmt,
  LENGTH_UNITS,
  type LengthUnit,
  MM_PER_UNIT,
} from "@/lib/calculator/units";
import {
  estimateWeight,
  WEIGHT_MATERIALS,
  type WeightMaterial,
  type WeightResult,
} from "@/lib/calculator/weight";
import type { BaffleState } from "./AdvancedPanels";
import { Metric, profileAreaPerimeter } from "./AdvancedPanels";
import { DimensionField } from "./DimensionField";
import type { CalculatorApi } from "./useCalculator";

const selectCls =
  "w-full [&_select]:h-11 [&_select]:bg-white [&_select]:px-3 [&_select]:text-base md:[&_select]:text-[15px]";
const inputCls = "h-11 rounded-lg bg-white px-3 text-base md:text-[15px]";

const PART_COLOR = { shell: "#43236f", dish: "#f4b400", baffle: "#2f8bff" } as const;

/** Donut of the steel split with the total in the middle. */
function Donut({ r }: { r: WeightResult }) {
  const size = 148;
  const stroke = 20;
  const rad = (size - stroke) / 2;
  const C = 2 * Math.PI * rad;
  const total = r.steelKg || 1;
  let acc = 0;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="size-[148px] shrink-0"
      role="img"
      aria-label={`Steel weight ${fmt(r.steelKg, 1)} kilograms`}
    >
      <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke="#eceaf4" strokeWidth={stroke} />
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {r.parts.map((p) => {
          const len = (p.kg / total) * C;
          const gap = r.parts.filter((q) => q.kg > 0).length > 1 && p.kg > 0 ? 2.5 : 0;
          const el = (
            <circle
              key={p.key}
              cx={size / 2}
              cy={size / 2}
              r={rad}
              fill="none"
              stroke={PART_COLOR[p.key]}
              strokeWidth={stroke}
              strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
              strokeDashoffset={-acc}
              style={{ transition: "stroke-dasharray .5s cubic-bezier(.22,1,.36,1)" }}
            />
          );
          acc += len;
          return el;
        })}
      </g>
      <text x="50%" y="46%" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.2" fill="#667085">
        TOTAL STEEL
      </text>
      <text x="50%" y="60%" textAnchor="middle" fontSize="20" fontWeight="800" fill="#150f26">
        {fmt(r.steelKg, 0)}
      </text>
      <text x="50%" y="72%" textAnchor="middle" fontSize="10" fontWeight="600" fill="#667085">
        kg
      </text>
    </svg>
  );
}

/**
 * Steel weight estimate: shell + two dish ends + baffles, with an optional liquid load.
 * Calculated live in the browser from the tank profile (see lib/calculator/weight.ts).
 */
export function WeightPanel({
  calc,
  baffle,
}: {
  calc: CalculatorApi;
  baffle: BaffleState;
}) {
  const [material, setMaterial] = useState<WeightMaterial>("ms");
  const [density, setDensity] = useState("7850");
  const [shell, setShell] = useState("3");
  const [shellUnit, setShellUnit] = useState<LengthUnit>("mm");
  const [dish, setDish] = useState("4");
  const [dishUnit, setDishUnit] = useState<LengthUnit>("mm");
  const [liquid, setLiquid] = useState("");

  const ap = profileAreaPerimeter(calc);
  const mats = WEIGHT_MATERIALS.find((m) => m.value === material);
  const rho = material === "custom" ? evalExpr(density) : (mats?.density ?? 7850);
  const emboss = calc.meta.option?.key === "E" ? (calc.input.dims.E ?? 0) : 0;
  const liquidDensity = liquid.trim() === "" ? undefined : evalExpr(liquid);

  const out = useMemo(() => {
    if (!ap || !calc.ok || !calc.result) return null;
    return estimateWeight({
      areaMm2: ap.A,
      perimeterMm: ap.P,
      lengthMm: calc.input.dims.L ?? 0,
      shellMm: (evalExpr(shell) || 0) * MM_PER_UNIT[shellUnit],
      dishMm: (evalExpr(dish) || 0) * MM_PER_UNIT[dishUnit],
      embossMm: emboss,
      baffles: baffle.enabled ? baffle.result.plates : 0,
      density: rho,
      ...(liquidDensity !== undefined
        ? { filledM3: calc.result.filledL / 1000, liquidDensity }
        : {}),
    });
  }, [ap, calc.ok, calc.result, calc.input.dims.L, shell, shellUnit, dish, dishUnit, emboss, baffle.enabled, baffle.result.plates, rho, liquidDensity]);

  const err = out && !out.ok ? out.errors : null;
  const r = out?.ok ? out : null;

  return (
    <div className="grid gap-5">
      <p className="text-sm text-muted-foreground">
        Live estimate from your tank profile. Shell defaults to 3 mm; dish ends and baffle plates to 4 mm.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Material" error={err?.density ?? null}>
          {(c) => (
            <NativeSelect
              {...c}
              value={material}
              onChange={(e) => setMaterial(e.target.value as WeightMaterial)}
              className={selectCls}
            >
              {WEIGHT_MATERIALS.map((m) => (
                <NativeSelectOption key={m.value} value={m.value}>
                  {m.value === "custom" ? m.label : `${m.label} · ${fmt(m.density, 0)} kg/m³`}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </FormField>
        {material === "custom" ? (
          <FormField label="Density (kg/m³)">
            {(c) => (
              <Input {...c} type="text" inputMode="decimal" value={density} onChange={(e) => setDensity(e.target.value)} className={inputCls} />
            )}
          </FormField>
        ) : (
          <FormField
            label="Liquid density (optional)"
            hint="kg/m³, e.g. 1000 water, 830 diesel."
            error={err?.liquidDensity ?? null}
          >
            {(c) => (
              <Input {...c} type="text" inputMode="decimal" value={liquid} onChange={(e) => setLiquid(e.target.value)} className={inputCls} />
            )}
          </FormField>
        )}
      </div>
      {material === "custom" ? (
        <FormField label="Liquid density (optional)" hint="kg/m³, e.g. 1000 water, 830 diesel." error={err?.liquidDensity ?? null}>
          {(c) => (
            <Input {...c} type="text" inputMode="decimal" value={liquid} onChange={(e) => setLiquid(e.target.value)} className={inputCls} />
          )}
        </FormField>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <DimensionField label="Shell thickness" symbol="ts" error={err?.shellMm} value={shell} unit={shellUnit} units={LENGTH_UNITS} onValueChange={setShell} onUnitChange={setShellUnit} />
        <DimensionField label="Dish / baffle thickness" symbol="td" error={err?.dishMm} value={dish} unit={dishUnit} units={LENGTH_UNITS} onValueChange={setDish} onUnitChange={setDishUnit} />
      </div>

      {err?.areaMm2 ? (
        <p role="alert" className="rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm text-brand">
          {err.areaMm2}
        </p>
      ) : null}
      {!out ? (
        <p role="status" className="rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm text-brand">
          Enter valid tank dimensions above to see the weight.
        </p>
      ) : null}

      <div aria-live="polite" className="grid gap-5 rounded-2xl border border-[#eceaf4] bg-white p-4 sm:p-5">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
          {r ? <Donut r={r} /> : <div className="size-[148px] shrink-0 rounded-full border-[20px] border-[#eceaf4]" />}
          <ul className="grid w-full gap-2.5">
            {(r?.parts ?? [
              { key: "shell", label: "Shell", kg: Number.NaN },
              { key: "dish", label: "Two dish ends", kg: Number.NaN },
              { key: "baffle", label: "Baffle plates", kg: Number.NaN },
            ] as const).map((p) => (
              <li key={p.key} className="flex items-center gap-3 text-sm">
                <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: PART_COLOR[p.key] }} />
                <span className="flex-1 font-medium text-[#150f26]">{p.label}</span>
                <span className="font-mono text-[13px] text-muted-foreground tabular-nums">
                  {r && r.steelKg > 0 ? `${fmt((p.kg / r.steelKg) * 100, 0)}%` : "—"}
                </span>
                <span className="w-24 text-right font-mono text-sm font-semibold text-[#150f26] tabular-nums">
                  {r ? `${fmt(p.kg, 1)} kg` : "—"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {r?.liquidKg != null ? (
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted-foreground">
              <span>Steel {fmt(r.steelKg, 0)} kg</span>
              <span>Liquid {fmt(r.liquidKg, 0)} kg</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-[#eceaf4]">
              <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${(r.steelKg / (r.operatingKg || 1)) * 100}%` }} />
              <div className="h-full bg-[#2f8bff] transition-[width] duration-500" style={{ width: `${(r.liquidKg / (r.operatingKg || 1)) * 100}%` }} />
            </div>
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Metric label="Total steel" value={r ? `${fmt(r.steelKg, 1)} kg` : "—"} className="border-brand/30 bg-brand/[0.04]" />
          <Metric label="Liquid" value={r?.liquidKg != null ? `${fmt(r.liquidKg, 1)} kg` : "—"} />
          <Metric label="Operating weight" value={r?.operatingKg != null ? `${fmt(r.operatingKg, 1)} kg` : "—"} />
        </dl>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Estimates only. Shell is weighed on its mid-surface (inside perimeter + π × thickness).
        {r && r.dishAreaFactor > 1
          ? ` Embossed ends add about ${fmt((r.dishAreaFactor - 1) * 100, 1)}% plate area over a flat end.`
          : ""}{" "}
        Fittings, manholes, brackets, valves, welds and chassis are not included.
      </p>
    </div>
  );
}
