"use client";

import dynamic from "next/dynamic";
import { memo, useState } from "react";
import type { SceneModel } from "@/components/three/calc-scene";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { Preview2D } from "./Preview2D";

/**
 * Loaded only when the visitor chooses 3D, so the calculator's first paint ships no three.js.
 * ssr:false keeps it out of the server render as well.
 */
const Viewer3D = dynamic(() => import("./InstantQuote3D"), {
  ssr: false,
  loading: () => (
    <div className="grid aspect-[4/3] w-full place-items-center sm:aspect-[16/11]">
      <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#475467]">
        <Spinner aria-hidden="true" />
        Loading 3D viewer…
      </p>
    </div>
  ),
});

type View = "2d" | "3d";

/** 2D | 3D segmented toggle. */
function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Visualisation"
      className="inline-flex rounded-full border border-[#e0e3e7] bg-white p-[3px] shadow-[0_1px_0_rgb(16_24_40/0.04)]"
    >
      {(["2d", "3d"] as const).map((v) => (
        // biome-ignore lint/a11y/useSemanticElements: segmented control; role + aria-checked convey the state
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={view === v}
          onClick={() => onChange(v)}
          className={cn(
            "h-7 min-w-11 cursor-pointer rounded-full px-3 text-xs font-bold transition-[background-color,color,transform] duration-200 active:scale-95 focus-visible:ring-3 focus-visible:ring-[#b8860b]/30 focus-visible:outline-none",
            view === v ? "bg-[#111318] text-white" : "text-[#667085] hover:text-[#111318]",
          )}
        >
          {v.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/**
 * Live tank visualisation fed by the same calculation state as the volume engine.
 * 2D is the engineering profile; 3D is the same dimensions on a tanker truck (all 11 profiles).
 */
export const Preview = memo(function Preview({
  model,
  shapeName,
}: {
  model: SceneModel;
  shapeName: string;
}) {
  const [view, setView] = useState<View>("2d");
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#150f26]">{shapeName}</p>
          <p className="mt-0.5 text-[11px] text-[#667085]">
            {view === "2d" ? "Live 2D profile" : "Live 3D model · drag to rotate"}
          </p>
        </div>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div
        key={view}
        className="relative mt-3 animate-in fade-in duration-300 motion-reduce:animate-none"
      >
        {view === "2d" ? (
          <div className="grid aspect-[4/3] w-full place-items-center sm:aspect-[16/11]">
            <Preview2D model={model} />
          </div>
        ) : (
          // keep the 3D colours as authored when the page is in dark mode
          <div data-keep-colors className="overflow-hidden rounded-2xl border border-[#e7e9ed] bg-white">
            <Viewer3D model={model} />
          </div>
        )}
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed text-[#667085]">
        {model.valid
          ? "Proportional engineering illustration. Not a fabrication drawing."
          : "Reference outline. Enter dimensions to see your live tank."}
      </p>
    </div>
  );
});
