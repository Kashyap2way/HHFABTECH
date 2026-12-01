import { Container } from "@/components/sections/Container";
import { PlanSkeleton } from "@/components/rollbend/BendPlanView";
import { ToolThemeRoot } from "@/components/tools/ToolThemeRoot";

export default function Loading() {
  return (
    <ToolThemeRoot className="min-h-screen">
      <section className="pt-16 pb-16 md:pt-24 md:pb-24">
        <Container>
          <div className="mb-8 h-12 max-w-md animate-pulse rounded-2xl bg-white/10" />
          <PlanSkeleton />
        </Container>
      </section>
    </ToolThemeRoot>
  );
}
