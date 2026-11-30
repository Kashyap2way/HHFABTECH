"use client";

import { LayersIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { track } from "@/lib/analytics/events";
import { isBendUnlocked, savePlanInput, type StoredPlanInput } from "@/lib/rollbend/unlock";
import { BendPasswordForm } from "./BendPasswordForm";

/** "Bend sheet" in the calculator's sheet panel: password, then the animated bend plan. */
export function BendSheetButton({
  plan,
  disabled,
}: {
  plan: Omit<StoredPlanInput, "savedAt"> | null;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const go = () => {
    if (!plan) return;
    savePlanInput(plan);
    track({ name: "custom", eventName: "bend_sheet_open", params: { shape: plan.shape } });
    router.push("/calculator/bend");
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled || !plan}
        onClick={() => (isBendUnlocked() ? go() : setOpen(true))}
        className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-md transition hover:brightness-110 focus-visible:ring-3 focus-visible:ring-gold/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LayersIcon aria-hidden="true" className="size-4" />
        Bend sheet
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-white/10 bg-[#0b0a16] text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Bend sheet plan</DialogTitle>
            <DialogDescription className="text-[#a8a2d4]">
              Roll-bending steps, radii and offset readings for this tank.
            </DialogDescription>
          </DialogHeader>
          <BendPasswordForm
            onUnlocked={() => {
              setOpen(false);
              go();
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
