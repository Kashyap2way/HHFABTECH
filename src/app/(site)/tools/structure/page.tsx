import type { Metadata } from "next";
import { ComingSoon } from "@/components/tools/ComingSoon";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chassis Structure Analysis (Coming Soon)",
  description:
    "Structural analysis for custom multi-axle chassis on special-purpose vehicles. Coming soon from HH FABTECH.",
  alternates: { canonical: "/tools/structure" },
  robots: { index: false, follow: true },
  openGraph: { title: `Chassis Structure Analysis | ${SITE_NAME}`, url: "/tools/structure" },
};

export default function StructureToolPage() {
  return (
    <ComingSoon
      name="Chassis Structure Analysis"
      headline="Engineering tool · structure"
      summary="Structural analysis for custom chassis with multiple axles, built for special-purpose vehicles."
      planned={[
        "Define a custom chassis layout with any number of axles",
        "Apply the loads of a special-purpose body",
        "Check the structure under those loads",
      ]}
    />
  );
}
