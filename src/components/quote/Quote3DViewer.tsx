"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  LazyThreeCanvas,
  type SceneLoader,
} from "@/components/three/LazyThreeCanvas";
import { fmt } from "@/lib/calculator/units";
import type { QuoteSceneState } from "./quote-model";
import type { QuoteSceneHandle } from "./quote-scene";

/**
 * Full-width live 3D tanker. three.js is downloaded only when this stage nears the viewport.
 * Accessory toggles rebuild the model through `state`; orbit state is kept between updates.
 */
export function Quote3DViewer({ state }: { state: QuoteSceneState | null }) {
  const handle = useRef<QuoteSceneHandle | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const load = useCallback<SceneLoader<QuoteSceneHandle>>(
    () => import("./quote-scene").then((m) => m.mountQuoteScene),
    [],
  );
  const onHandle = useCallback((h: QuoteSceneHandle | null) => {
    handle.current = h;
    h?.update(stateRef.current);
  }, []);

  useEffect(() => {
    handle.current?.update(state);
  }, [state]);

  const s = state?.size;
  return (
    <div className="relative h-[clamp(340px,52vh,560px)] min-h-[340px] touch-none overflow-hidden rounded-[1.25rem] border border-brand/15 bg-[radial-gradient(80%_90%_at_50%_20%,#fbfaff,#ebe7f4)] shadow-[0_18px_40px_-26px_rgb(21_15_38/0.35)]">
      <LazyThreeCanvas<QuoteSceneHandle>
        load={load}
        onHandle={onHandle}
        rootMargin="200px"
        allowReducedMotion
        label="Interactive 3D preview of your tanker. Drag to rotate, scroll to zoom, right-drag to pan."
        className="size-full"
        fallback={
          <p className="absolute inset-0 grid place-items-center p-6 text-center text-[15px] text-[#5d566b]">
            Loading 3D preview…
          </p>
        }
      />
      {s ? (
        <p
          aria-live="polite"
          className="pointer-events-none absolute top-3.5 left-4 rounded-full bg-white/85 px-3 py-1.5 text-[13px] font-semibold text-brand shadow-sm backdrop-blur"
        >
          {fmt(s.W, 0)} wide × {fmt(s.H, 0)} high × {fmt(Math.round(s.L), 0)} mm
          long
        </p>
      ) : (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-[15px] text-[#5d566b]">
          Enter a capacity below to see your tanker here.
        </p>
      )}
      <p className="pointer-events-none absolute inset-x-0 bottom-2.5 text-center text-xs text-[#7a7389]">
        Drag to rotate · scroll to zoom · right-drag to pan
      </p>
    </div>
  );
}
