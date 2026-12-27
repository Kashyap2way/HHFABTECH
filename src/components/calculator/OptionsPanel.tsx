"use client";

import {
  LENGTH_UNITS,
  type LengthUnit,
  VOLUME_UNITS,
  type VolumeUnit,
} from "@/lib/calculator/units";
import { DimensionField } from "./DimensionField";
import { FillControls } from "./FillControls";
import { OptionSelect } from "./OptionSelect";
import type { Precision } from "./ResultsPanel";
import type { CalculatorApi } from "./useCalculator";

const PRECISIONS: readonly { value: Precision; label: string }[] = [
  { value: "auto", label: "Automatic" },
  { value: "0", label: "0 decimals" },
  { value: "1", label: "1 decimal" },
  { value: "2", label: "2 decimals" },
  { value: "3", label: "3 decimals" },
];

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-[#e7e9ed] bg-[#fafbfc] p-4">
    <h3 className="mb-3 text-[11px] font-extrabold tracking-[0.13em] text-gold-dark uppercase">
      {title}
    </h3>
    {children}
  </section>
);

/**
 * Tab 1: the everyday controls after the dimensions are in: how the fill is described, units,
 * display precision and the profile's optional geometry. Every control here changes the result.
 */
export function OptionsPanel({
  calc,
  unit,
  onUnit,
  precision,
  onPrecision,
}: {
  calc: CalculatorApi;
  unit: VolumeUnit;
  onUnit: (u: VolumeUnit) => void;
  precision: Precision;
  onPrecision: (p: Precision) => void;
}) {
  const { meta, fields, errors } = calc;

  // one input unit when every length field agrees, otherwise the selector shows "Mixed"
  const keys = [
    ...meta.fields.map((f) => f.key),
    ...(meta.option && calc.optionOn ? [meta.option.key] : []),
  ];
  const units = new Set(keys.map((k) => fields[k]?.unit));
  const inputUnit: LengthUnit | "" = units.size === 1 ? ([...units][0] as LengthUnit) : "";

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Group title="Fill calculation">
        <FillControls calc={calc} />
      </Group>

      <div className="grid content-start gap-4">
        <Group title="Units and display">
          <div className="grid gap-3 sm:grid-cols-2">
            <OptionSelect<LengthUnit>
              label="Input units"
              value={inputUnit}
              placeholder="Mixed"
              options={LENGTH_UNITS}
              onChange={calc.setAllUnits}
            />
            <OptionSelect<VolumeUnit>
              label="Output volume"
              value={unit}
              options={VOLUME_UNITS}
              onChange={onUnit}
            />
            <OptionSelect<Precision>
              className="sm:col-span-2"
              label="Result precision"
              value={precision}
              options={PRECISIONS}
              onChange={onPrecision}
            />
          </div>
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#667085]">
            Changing the input unit converts every dimension, so the tank stays the same size.
          </p>
        </Group>

        {meta.option ? (
          <Group title="Optional geometry">
            <label htmlFor="shape-option" className="flex cursor-pointer items-start gap-3">
              <input
                id="shape-option"
                type="checkbox"
                checked={calc.optionOn}
                onChange={(e) => calc.toggleOption(e.target.checked)}
                className="mt-1 size-4 shrink-0 accent-[var(--color-brand)]"
              />
              <span>
                <span className="block text-sm font-semibold text-brand">{meta.option.label}</span>
                <span className="block text-xs text-muted-foreground">{meta.option.description}</span>
              </span>
            </label>
            {calc.optionOn ? (
              <DimensionField
                className="mt-3 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
                label={meta.option.field.label}
                symbol={meta.option.field.symbol}
                hint={meta.option.field.hint}
                error={errors[meta.option.key]}
                value={fields[meta.option.key].value}
                unit={fields[meta.option.key].unit}
                units={LENGTH_UNITS}
                onValueChange={(value) => calc.setValue(meta.option?.key ?? "", { value })}
                onUnitChange={(u) => calc.setValue(meta.option?.key ?? "", { unit: u })}
              />
            ) : null}
          </Group>
        ) : null}
      </div>
    </div>
  );
}
