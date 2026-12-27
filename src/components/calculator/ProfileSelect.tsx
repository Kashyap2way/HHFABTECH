"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/ui/select";
import { SHAPE_BY_ID, type ShapeId } from "@/lib/calculator/shapes";
import { cn } from "@/lib/utils";
import { WireIcon } from "./WireIcon";

/** Logical groups. Every profile id from shapes.ts appears exactly once. */
const GROUPS: readonly { label: string; ids: readonly ShapeId[] }[] = [
  { label: "HH FABTECH profiles", ids: ["spell", "circle", "oval"] },
  { label: "Horizontal tanks", ids: ["stadium", "capsuleHorizontal", "ellipsoidalHeadsHorizontal"] },
  { label: "Vertical and box tanks", ids: ["verticalCylinder", "rectangular"] },
  { label: "Spherical and conical", ids: ["sphere", "dishBowl", "coneBottom"] },
];

/** Small wire-frame thumbnail on a soft tile. */
function Thumb({ id, size = "md" }: { id: ShapeId; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      style={{ "--w-f": "#2a1b46" } as React.CSSProperties}
      className={cn(
        "grid shrink-0 place-items-center rounded-xl border border-[#e7e9ed] bg-[#f8f9fb]",
        size === "md" ? "h-12 w-[68px]" : "h-9 w-[52px]",
      )}
    >
      <WireIcon shape={id} className={size === "md" ? "h-9 w-[58px]" : "h-7 w-[44px]"} />
    </span>
  );
}

/** Tank profile dropdown with thumbnail, description and grouped options. */
export function ProfileSelect({
  value,
  onChange,
}: {
  value: ShapeId;
  onChange: (shape: ShapeId) => void;
}) {
  const cur = SHAPE_BY_ID[value];
  return (
    <div>
      <span
        id="profile-label"
        className="mb-1.5 block text-[11px] font-semibold tracking-[0.06em] text-[#667085] uppercase"
      >
        Tank profile
      </span>
      <Select
        value={value}
        onValueChange={(v) => {
          if (v) onChange(v as ShapeId);
        }}
      >
        <SelectTrigger
          aria-labelledby="profile-label"
          className="w-full gap-3 data-[size=default]:h-auto data-[size=default]:min-h-[68px] rounded-2xl border-[#dfe3e8] bg-white p-2.5 pr-3 text-left shadow-[0_1px_0_rgb(16_24_40/0.04),0_8px_20px_-14px_rgb(16_24_40/0.25)] transition-[border-color,box-shadow] hover:border-[#c9ced6] focus-visible:border-[#b8860b] focus-visible:ring-[3px] focus-visible:ring-[#b8860b]/15 data-[popup-open]:border-[#b8860b] data-[popup-open]:shadow-[0_0_0_3px_rgb(184_134_11/0.12)]"
        >
          <Thumb id={value} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-[#150f26]">{cur.name}</span>
            <span className="mt-0.5 line-clamp-2 block text-xs leading-snug font-normal whitespace-normal text-[#667085]">
              {cur.description}
            </span>
          </span>
          <ChevronsUpDownIcon aria-hidden="true" className="size-4 shrink-0 text-[#98a2b3]" />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          sideOffset={8}
          className="max-h-[min(70dvh,30rem)] min-w-[min(22rem,calc(100vw-2rem))] rounded-2xl p-1.5 shadow-[0_24px_60px_-16px_rgb(16_24_40/0.35)] ring-1 ring-[#111827]/10"
        >
          {GROUPS.map((g) => (
            <SelectGroup key={g.label}>
              <SelectLabel className="px-2 pt-2 pb-1 text-[10px] font-bold tracking-[0.12em] text-[#98a2b3] uppercase">
                {g.label}
              </SelectLabel>
              {g.ids.map((id) => {
                const s = SHAPE_BY_ID[id];
                return (
                  <SelectItem
                    key={id}
                    value={id}
                    className="min-h-14 gap-3 rounded-xl py-1.5 pr-9 pl-1.5 data-[selected]:bg-[#b8860b]/[0.08]"
                  >
                    <Thumb id={id} size="sm" />
                    <span className="flex min-w-0 flex-col items-start whitespace-normal">
                      <span className="text-sm font-semibold text-[#150f26]">{s.name}</span>
                      <span className="text-[11px] font-normal text-[#667085]">{s.tag}</span>
                    </span>
                  </SelectItem>
                );
              })}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
