"use client";

import { LENGTH_UNITS, VOLUME_UNITS } from "@/lib/calculator/units";
import { toInputString } from "@/lib/calculator/state";
import { DimensionField } from "./DimensionField";
import { OptionSelect } from "./OptionSelect";
import type { CalculatorApi } from "./useCalculator";

const DEPTH_UNITS = [{ value: "percent" as const, label: "%" }, ...LENGTH_UNITS];

type FillBy = "percent" | "depth" | "volume";

const MODES: readonly { value: FillBy; label: string; hint: string }[] = [
  { value: "percent", label: "Percentage full", hint: "Percent of capacity (95% is typical)" },
  { value: "depth", label: "Liquid depth", hint: "Height of liquid from the lowest point" },
  { value: "volume", label: "Known volume", hint: "Find the depth for a volume you have" },
];

/**
 * Fill calculation. One dropdown picks how the fill is described; switching carries the current
 * result across (for example 95% becomes its depth in mm) so the figure never jumps.
 */
export function FillControls({ calc }: { calc: CalculatorApi }) {
  const { fill, updateFill, fillError, result } = calc;
  const by: FillBy =
    fill.mode === "volume" ? "volume" : fill.depthUnit === "percent" ? "percent" : "depth";

  const choose = (next: FillBy) => {
    if (next === by) return;
    if (next === "percent")
      updateFill({
        mode: "depth",
        depthUnit: "percent",
        depth: result ? toInputString(result.fillPercent) : "95",
      });
    else if (next === "depth")
      updateFill({
        mode: "depth",
        depthUnit: "mm",
        depth: result ? toInputString(result.depthMm) : "",
      });
    else
      updateFill({
        mode: "volume",
        volumeUnit: "L",
        volume: result ? toInputString(result.filledL) : fill.volume,
      });
  };

  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">Fill calculation</legend>
      <OptionSelect<FillBy>
        label="Fill by"
        value={by}
        options={MODES}
        onChange={choose}
      />
      {fill.mode === "depth" ? (
        <DimensionField
          label={by === "percent" ? "Percentage full" : "Liquid depth"}
          symbol={by === "percent" ? "95% default" : "from lowest point"}
          hint={
            by === "percent"
              ? "Percent of the tank's capacity by volume."
              : "Liquid height measured up from the lowest point."
          }
          error={fillError}
          value={fill.depth}
          unit={fill.depthUnit}
          units={DEPTH_UNITS}
          onValueChange={(depth) => updateFill({ depth })}
          onUnitChange={(depthUnit) => updateFill({ depthUnit })}
        />
      ) : (
        <DimensionField
          label="Target fill volume"
          symbol="Vf"
          hint="Reports the entered volume, capped at the capacity, and finds the depth."
          error={fillError}
          value={fill.volume}
          unit={fill.volumeUnit}
          units={VOLUME_UNITS}
          placeholder="e.g. 2500"
          onValueChange={(volume) => updateFill({ volume })}
          onUnitChange={(volumeUnit) => updateFill({ volumeUnit })}
        />
      )}
    </fieldset>
  );
}
