import type { Metadata } from "next";
import { ComingSoon } from "@/components/tools/ComingSoon";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pressure Tank Designer (Coming Soon)",
  description:
    "A tool to calculate and design a tank for a given gas, pressure and temperature. Coming soon from HH FABTECH.",
  alternates: { canonical: "/tools/pressure" },
  // Not built yet: keep it out of search until it is.
  robots: { index: false, follow: true },
  openGraph: { title: `Pressure Tank Designer | ${SITE_NAME}`, url: "/tools/pressure" },
};

export default function PressureToolPage() {
  return (
    <ComingSoon
      name="Pressure Tank Designer"
      headline="Engineering tool · pressure"
      summary="Calculate and design the tank you need to hold a specific gas at a specific pressure and temperature."
      planned={[
        "Choose the gas, working pressure and operating temperature",
        "Size the tank for the stored quantity at those conditions",
        "Design the shell for that pressure",
      ]}
    />
  );
}
