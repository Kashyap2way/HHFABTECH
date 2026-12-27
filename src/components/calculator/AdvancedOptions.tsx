"use client";

import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { LENGTH_UNITS } from "@/lib/calculator/units";
import {
  BafflePanel,
  type BaffleState,
  DetailsPanel,
  SheetPanel,
  SolvePanel,
} from "./AdvancedPanels";
import { DimensionField } from "./DimensionField";
import type { CalculatorApi } from "./useCalculator";
import { VerticalWeightPanel } from "./VerticalWeightPanel";
import { WeightPanel } from "./WeightPanel";

function Panel({
  value,
  title,
  subtitle,
  children,
  keepMounted = true,
}: {
  value: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  /** false for panels that hold no typed state and are costly to render (formulas) */
  keepMounted?: boolean;
}) {
  return (
    <AccordionItem
      value={value}
      className="rounded-2xl border border-[#e7e9ed] bg-[#fafbfc] px-4 not-last:mb-3 data-[open]:bg-white sm:px-5"
    >
      <AccordionTrigger className="py-4 text-left hover:no-underline">
        <span>
          <span className="block text-[15px] font-semibold text-[#150f26]">
            {title}
          </span>
          <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
            {subtitle}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent keepMounted={keepMounted} className="pb-6">{children}</AccordionContent>
    </AccordionItem>
  );
}

/**
 * Tab 2: the engineering toolbox. Every panel is a collapsed accordion item (progressive
 * disclosure) and stays mounted once rendered, so nothing a user typed is lost.
 */
export function AdvancedOptions({
  calc,
  baffle,
}: {
  calc: CalculatorApi;
  baffle: BaffleState;
}) {
  const { meta, shape, errors } = calc;
  return (
    <Accordion multiple>
  {shape === "spell" ? (
    <Panel
      value="spell"
      title="Spell profile geometry"
      subtitle="Edit the central rectangle and corner bend radius."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <DimensionField
          label="Rwidth"
          symbol="Rw"
          error={errors.Rw}
          value={calc.spellDisplay.rw.value}
          unit={calc.rw.unit}
          units={LENGTH_UNITS}
          onValueChange={(value) =>
            calc.setRw({
              ...calc.spellDisplay.rw,
              value,
              edited: true,
            })
          }
          onUnitChange={(unit) =>
            calc.setRw({ ...calc.spellDisplay.rw, unit })
          }
        />
        <DimensionField
          label="Rheight"
          symbol="Rh"
          error={errors.Rh}
          value={calc.spellDisplay.rh.value}
          unit={calc.rh.unit}
          units={LENGTH_UNITS}
          onValueChange={(value) =>
            calc.setRh({
              ...calc.spellDisplay.rh,
              value,
              edited: true,
            })
          }
          onUnitChange={(unit) =>
            calc.setRh({ ...calc.spellDisplay.rh, unit })
          }
        />
        <DimensionField
          label="Corner bend radius"
          symbol="r"
          hint="Default 70 mm (half of the 140 mm roll-bend machine)."
          error={errors.bend}
          value={calc.bend.value}
          unit={calc.bend.unit}
          units={LENGTH_UNITS}
          onValueChange={(value) =>
            calc.setBend({ ...calc.bend, value })
          }
          onUnitChange={(unit) =>
            calc.setBend({ ...calc.bend, unit })
          }
        />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Rw and Rh scale automatically with the overall width and
        height until you type your own. Rw must not exceed the width
        and Rh must not exceed the height.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 h-8 rounded-full"
        onClick={() => {
          calc.setRw({
            value: "",
            unit: calc.rw.unit,
            edited: false,
          });
          calc.setRh({
            value: "",
            unit: calc.rh.unit,
            edited: false,
          });
        }}
      >
        Reset to automatic
      </Button>
    </Panel>
  ) : null}
  <Panel
    value="solve"
    title="Calculate a dimension from a known volume"
    subtitle="Enter a target capacity and solve for one dimension."
  >
    <SolvePanel calc={calc} />
  </Panel>
  {meta.horizontal ? (
    <Panel
      value="baffles"
      title="Baffle plate / compartment estimate"
      subtitle="Sections, plates and size of each compartment."
    >
      <BafflePanel b={baffle} />
    </Panel>
  ) : null}
  {meta.hasProfile ? (
    <Panel
      value="sheet"
      title="Sheet length and corner marking"
      subtitle="Developed length for roll bending."
    >
      <SheetPanel calc={calc} />
    </Panel>
  ) : null}
  {meta.hasProfile ? (
    <Panel
      value="weight"
      title="Material and estimated fabrication weight"
      subtitle="Shell, dish ends and baffles with a live breakdown."
    >
      <WeightPanel calc={calc} baffle={baffle} />
    </Panel>
  ) : null}
  {shape === "verticalCylinder" ? (
    <Panel
      value="vertical-weight"
      title="Steel weight estimate (vertical tank)"
      subtitle="Plate courses, bottom and roof, with operating weight."
    >
      <VerticalWeightPanel calc={calc} />
    </Panel>
  ) : null}
  <Panel
    keepMounted={false}
    value="details"
    title="Calculation details"
    subtitle="Formulas and the values from your inputs."
  >
    <DetailsPanel calc={calc} />
  </Panel>
</Accordion>
  );
}
