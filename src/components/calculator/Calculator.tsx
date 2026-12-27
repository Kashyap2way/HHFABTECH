"use client";

import { ArrowRightIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Container } from "@/components/sections/Container";
import { Button, buttonVariants } from "@/components/ui/button";
import { fmt, LENGTH_UNITS, type VolumeUnit, VOLUME_UNITS } from "@/lib/calculator/units";
import { cn } from "@/lib/utils";
import { AdvancedOptions } from "./AdvancedOptions";
import { useBaffles } from "./AdvancedPanels";
import { CalculatorTabs, type CalculatorTab } from "./CalculatorTabs";
import { Preview } from "./CalculatorPreview";
import { DimensionField } from "./DimensionField";
import { InstantQuoteButton } from "./InstantQuoteButton";
import { OptionSelect } from "./OptionSelect";
import { OptionsPanel } from "./OptionsPanel";
import { ProfileSelect } from "./ProfileSelect";
import { type Precision, ResultsPanel } from "./ResultsPanel";
import { useCalculator } from "./useCalculator";

/** Short staggered entrance: fade + 8px rise. Disabled under prefers-reduced-motion. */
const rise = (i: number) => ({
  className:
    "animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both motion-reduce:animate-none",
  style: { animationDelay: `${i * 70}ms` },
});

const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-1 text-[11px] font-extrabold tracking-[0.14em] text-gold-dark uppercase">
    {children}
  </p>
);

export function Calculator() {
  const calc = useCalculator();
  const { meta, shape, fields, errors, result } = calc;
  const baffle = useBaffles(result?.capacityL ?? 0);

  // UI-only state, kept apart from the engineering state in useCalculator
  const [tab, setTab] = useState<CalculatorTab>("options");
  const [outUnit, setOutUnit] = useState<VolumeUnit>("L");
  const [precision, setPrecision] = useState<Precision>("auto");
  // bumping this remounts the tabs on Reset so panel-local inputs (solver, sheet, weight) clear too
  const [resetKey, setResetKey] = useState(0);

  const reset = () => {
    calc.reset();
    baffle.reset();
    setOutUnit("L");
    setPrecision("auto");
    setTab("options");
    setResetKey((k) => k + 1);
  };

  // Contact-form prefill (the form reads ?cap= and ?spec=).
  const inquiry = (() => {
    if (!result) return "/contact#inquiry";
    const dims = [
      ...meta.fields,
      ...(meta.option && calc.optionOn ? [meta.option.field] : []),
    ]
      .map((f) => `${f.label}: ${fmt(calc.input.dims[f.key], 0)} mm`)
      .join("\n");
    const spec = [
      `Product: ${meta.name} (from the tank volume calculator)`,
      dims,
      `Capacity: ${fmt(result.capacityL, 0)} L (${fmt(result.capacityL / 1000, 2)} KL)`,
      `Fill: ${fmt(result.fillPercent, 1)}% (${fmt(result.filledL, 0)} L)`,
    ].join("\n");
    const q = new URLSearchParams({
      cap: `${fmt(result.capacityL / 1000, 2)} KL`,
      spec,
    });
    return `/contact?${q.toString()}#inquiry`;
  })();

  const showError = (key: string) =>
    fields[key] && fields[key].value.trim() === "" ? undefined : errors[key];

  return (
    <div className="bg-[#f6f7fa] pb-12 md:pb-20">
      <Container className="relative z-[2] -mt-6 md:-mt-8">
        <div className="overflow-hidden rounded-3xl border border-[#111827]/[0.08] bg-white shadow-[0_24px_70px_rgb(16_24_40/0.12)]">
          {/* A. compact header */}
          <header
            {...rise(0)}
            className={cn(
              rise(0).className,
              "flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-[#eaecf0] p-4 sm:px-6 sm:py-5",
            )}
          >
            <div className="min-w-0">
              <Kicker>Engineering calculator</Kicker>
              <h2 className="text-xl leading-tight font-bold text-[#150f26] sm:text-2xl">
                Tank volume calculator
              </h2>
              <p className="mt-1 text-[13px] text-[#667085]">
                Pick a profile, enter the internal size, read the filled volume.
              </p>
            </div>
            <OptionSelect<VolumeUnit>
              className="w-32 shrink-0"
              label="Volume unit"
              value={outUnit}
              options={VOLUME_UNITS}
              onChange={setOutUnit}
            />
          </header>

          {/* B. tank profile dropdown */}
          <section
            aria-label="Tank profile"
            {...rise(1)}
            className={cn(rise(1).className, "border-b border-[#eaecf0] p-4 sm:px-6 sm:py-5")}
          >
            <ProfileSelect value={shape} onChange={calc.setShape} />
          </section>

          {/* C. workspace: visualisation | required dimensions */}
          <section
            aria-labelledby="workspace-title"
            {...rise(2)}
            className={cn(
              rise(2).className,
              "grid lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]",
            )}
          >
            <div className="order-2 border-t border-[#eaecf0] bg-[radial-gradient(circle_at_50%_30%,#fff,#f6f8fb)] p-4 sm:p-6 lg:order-1 lg:border-t-0 lg:border-r">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                <Preview model={calc.preview} shapeName={meta.name} />
              </div>
            </div>

            <div className="order-1 p-4 sm:p-6 lg:order-2">
              <Kicker>Dimensions</Kicker>
              <h3 id="workspace-title" className="text-base font-bold text-[#150f26]">
                {meta.name}
              </h3>
              <p className="mt-1 mb-4 text-[12.5px] leading-relaxed text-[#667085]">
                Internal dimensions. Sums such as 2400/2 are accepted.
              </p>
              <div className="grid gap-4">
                {meta.fields.map((f) => (
                  <DimensionField
                    key={f.key}
                    label={f.label}
                    symbol={f.symbol}
                    hint={f.hint}
                    error={showError(f.key)}
                    placeholder={`e.g. ${f.defaultMm}`}
                    value={fields[f.key].value}
                    unit={fields[f.key].unit}
                    units={LENGTH_UNITS}
                    onValueChange={(value) => calc.setValue(f.key, { value })}
                    onUnitChange={(unit) => calc.setValue(f.key, { unit })}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* D. result card, then the two tabs, then the actions */}
          <div className="grid gap-5 border-t border-[#eaecf0] bg-[#fcfcfd] p-4 sm:p-6">
            <div {...rise(3)} className={rise(3).className}>
              <ResultsPanel calc={calc} unit={outUnit} precision={precision} />
            </div>

            <div {...rise(4)} className={rise(4).className}>
              <CalculatorTabs
                key={resetKey}
                value={tab}
                onValueChange={setTab}
                options={
                  <OptionsPanel
                    calc={calc}
                    unit={outUnit}
                    onUnit={setOutUnit}
                    precision={precision}
                    onPrecision={setPrecision}
                  />
                }
                advanced={<AdvancedOptions calc={calc} baffle={baffle} />}
              />
            </div>

            <div {...rise(5)} className={cn(rise(5).className, "grid gap-3")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <TrackedLink
                  href={inquiry}
                  event={{
                    name: "cta_click",
                    label: "Inquire about this tank",
                    location: "calculator",
                    product: meta.name,
                  }}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 rounded-full bg-gold px-6 text-base font-semibold text-brand-dark shadow-[0_10px_24px_-12px_rgb(184_134_11/0.8)] transition-[background-color,transform,box-shadow] hover:bg-gold-light active:scale-[0.98]",
                  )}
                >
                  Inquire about this tank
                  <ArrowRightIcon aria-hidden="true" />
                </TrackedLink>
                <InstantQuoteButton
                  model={calc.preview}
                  productName={meta.name}
                  inquiryHref={inquiry}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={reset}
                  className="h-12 rounded-full px-5 text-brand transition-transform active:scale-[0.98] sm:ml-auto"
                >
                  <RotateCcwIcon aria-hidden="true" />
                  Reset
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Results are geometric volumes from the dimensions you enter. Shell thickness,
                fittings, ullage and manufacturing tolerances are not included.
                {result ? ` Capacity ${fmt(result.capacityL, 0)} L.` : ""}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
