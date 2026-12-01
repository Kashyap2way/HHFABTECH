import type { Metadata } from "next";
import { BendPlanView } from "@/components/rollbend/BendPlanView";
import { Container } from "@/components/sections/Container";
import { ToolThemeRoot } from "@/components/tools/ToolThemeRoot";

export const metadata: Metadata = {
  title: "Bend sheet plan",
  description: "Guided roll-bending plan for your tank: radii, sheet positions and offset height readings.",
  alternates: { canonical: "/calculator/bend" },
  robots: { index: false, follow: true },
};

export default function BendPage() {
  return (
    <ToolThemeRoot className="min-h-screen">
      <section className="relative isolate overflow-hidden pt-16 pb-16 md:pt-24 md:pb-24">
        <div
          aria-hidden="true"
          className="absolute -top-40 left-1/4 -z-10 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.4),transparent_65%)] blur-3xl"
        />
        <Container>
          <p className="font-mono text-xs tracking-[0.24em] text-[#8f7dff] uppercase">
            Engineering tool · 3-roller pyramid plate bender
          </p>
          <h1 className="mt-4 mb-8 max-w-4xl text-3xl leading-[1.08] font-semibold tracking-tight text-balance md:text-5xl">
            Guided bend sheet
          </h1>
          <BendPlanView />
        </Container>
      </section>
    </ToolThemeRoot>
  );
}
