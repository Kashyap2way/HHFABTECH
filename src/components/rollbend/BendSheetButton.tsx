"use client";

import { LayersIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics/events";
import { savePlanInput, type StoredPlanInput } from "@/lib/rollbend/unlock";

/** "Bend sheet" in the calculator's sheet panel: saves the tank values and opens the guided bend plan. */
export function BendSheetButton({
  plan,
  disabled,
}: {
  plan: Omit<StoredPlanInput, "savedAt"> | null;
  disabled?: boolean;
}) {
  const router = useRouter();

  // warm the route so the hand-off from the volume calculator is instant
  useEffect(() => {
    router.prefetch("/calculator/bend");
  }, [router]);

  const go = () => {
    if (!plan) return;
    savePlanInput(plan);
    track({ name: "custom", eventName: "bend_sheet_open", params: { shape: plan.shape } });
    router.push("/calculator/bend");
  };

  return (
    <button
      type="button"
      disabled={disabled || !plan}
      onClick={go}
      className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-md transition hover:brightness-110 focus-visible:ring-3 focus-visible:ring-gold/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      <LayersIcon aria-hidden="true" className="size-4" />
      Bend sheet
    </button>
  );
}
