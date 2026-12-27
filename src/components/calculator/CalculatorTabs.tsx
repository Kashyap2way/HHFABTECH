"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { SlidersHorizontalIcon, WrenchIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CalculatorTab = "options" | "advanced";

const tabCls =
  "relative z-10 flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold whitespace-nowrap text-[#667085] outline-none transition-colors hover:text-[#111827] focus-visible:ring-[3px] focus-visible:ring-[#b8860b]/30 data-[active]:text-[#111827] [&_svg]:size-4";

/**
 * The two tabs below the volume result. Both panels stay mounted (keepMounted), so switching
 * never resets an input, a calculation or an open accordion: only visibility changes.
 * Arrow keys, Home and End move between the tabs (Base UI).
 */
export function CalculatorTabs({
  value,
  onValueChange,
  options,
  advanced,
}: {
  value: CalculatorTab;
  onValueChange: (v: CalculatorTab) => void;
  options: ReactNode;
  advanced: ReactNode;
}) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(v) => onValueChange(String(v) === "advanced" ? "advanced" : "options")}
      className="w-full"
    >
      <TabsPrimitive.List
        aria-label="Calculator settings"
        className="relative flex rounded-2xl border border-[#e4e7ec] bg-[#f3f4f7] p-1"
      >
        <TabsPrimitive.Tab value="options" className={tabCls}>
          <SlidersHorizontalIcon aria-hidden="true" />
          Options
        </TabsPrimitive.Tab>
        <TabsPrimitive.Tab value="advanced" className={tabCls}>
          <WrenchIcon aria-hidden="true" />
          Advanced options
        </TabsPrimitive.Tab>
        {/* sliding pill + gold underline that follow the active tab */}
        <TabsPrimitive.Indicator
          className="absolute top-1 bottom-1 left-(--active-tab-left) z-0 w-(--active-tab-width) rounded-xl bg-white shadow-[0_1px_2px_rgb(16_24_40/0.1),0_6px_14px_-8px_rgb(16_24_40/0.25)] transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none after:absolute after:inset-x-5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#d7b65d]"
        />
      </TabsPrimitive.List>

      {(["options", "advanced"] as const).map((id) => (
        <TabsPrimitive.Panel
          key={id}
          value={id}
          keepMounted
          className={cn(
            "mt-4 outline-none",
            "data-[hidden]:hidden",
            "not-data-[hidden]:animate-in not-data-[hidden]:fade-in not-data-[hidden]:slide-in-from-bottom-1 not-data-[hidden]:duration-300 motion-reduce:animate-none",
          )}
        >
          {id === "options" ? options : advanced}
        </TabsPrimitive.Panel>
      ))}
    </TabsPrimitive.Root>
  );
}
