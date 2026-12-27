"use client";

import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Opt<T extends string> = { value: T; label: string; hint?: string };

/**
 * Compact labelled dropdown (Base UI Select) used for units, fill mode and display options.
 * The popup is portalled, so it is never clipped by an overflow-hidden parent.
 */
export function OptionSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder,
  className,
  triggerClassName,
  hideLabel,
}: {
  label: string;
  value: T | "";
  options: readonly Opt<T>[];
  onChange: (v: T) => void;
  /** Shown when `value` matches no option (for example mixed units) */
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  hideLabel?: boolean;
}) {
  const id = useId();
  const current = options.find((o) => o.value === value);
  return (
    <div className={className}>
      <span
        id={`${id}-l`}
        className={cn(
          "mb-1.5 block text-[11px] font-semibold tracking-[0.06em] text-[#667085] uppercase",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </span>
      <Select
        value={value === "" ? null : value}
        onValueChange={(v) => {
          if (v) onChange(v as T);
        }}
      >
        <SelectTrigger
          aria-labelledby={`${id}-l`}
          className={cn(
            "w-full data-[size=default]:h-11 rounded-xl border-[#dfe3e8] bg-white px-3 text-sm font-semibold text-[#111827] shadow-[0_1px_0_rgb(16_24_40/0.04)] transition-[border-color,box-shadow] hover:border-[#c9ced6] focus-visible:border-[#b8860b] focus-visible:ring-[3px] focus-visible:ring-[#b8860b]/15 data-[popup-open]:border-[#b8860b]",
            triggerClassName,
          )}
        >
          <span className="flex-1 truncate text-left">
            {current?.label ?? placeholder ?? "Select"}
          </span>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          sideOffset={6}
          className="min-w-44 rounded-xl p-1 shadow-[0_18px_44px_-12px_rgb(16_24_40/0.28)] ring-1 ring-[#111827]/10"
        >
          {options.map((o) => (
            <SelectItem
              key={o.value}
              value={o.value}
              className="min-h-10 rounded-lg py-2 text-sm data-[selected]:font-semibold"
            >
              <span className="flex flex-col items-start">
                <span>{o.label}</span>
                {o.hint ? (
                  <span className="text-[11px] font-normal text-[#667085]">
                    {o.hint}
                  </span>
                ) : null}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
