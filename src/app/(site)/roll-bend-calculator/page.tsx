import type { Metadata } from "next";
import { RollBendCalc } from "@/components/rollbend/RollBendCalc";
import { ProductFaq } from "@/components/product/ProductFaq";
import { Container } from "@/components/sections/Container";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQS, HOW_IT_WORKS } from "@/lib/rollbend/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const title =
  "Roll Bend Offset Height Calculator — 3-Roller Pyramid Bending Machine";
const description =
  "Free roll bending offset height calculator for 3-roller pyramid machines. Enter your desired inside radius and sheet thickness to get the exact gauge reading needed. Supports custom roller diameters, PCD and reference height.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/roll-bend-calculator" },
  openGraph: {
    url: "/roll-bend-calculator",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [
      {
        url: "/images/og-banner.png",
        alt: "HH FABTECH roll bend offset height calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-banner.png"],
  },
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "HH FABTECH Roll Bend Offset Height Calculator",
  url: `${SITE_URL}/roll-bend-calculator`,
  description,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en-IN",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  publisher: { "@id": `${SITE_URL}/#business` },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function RollBendPage() {
  return (
    <>
      <PageHero
        eyebrow="Free tool"
        title="Roll bend offset height calculator"
        description="Get the exact top-roller gauge reading for your 3-roller pyramid bending machine. Enter your desired inside radius and sheet thickness — the calculator handles the geometry."
        image="/images/hero/hero1.webp"
        breadcrumbs={[
          { name: "Home", href: "/" },
          { name: "Roll Bend Calculator" },
        ]}
      />

      <RollBendCalc />

      {/* How it works */}
      <section
        aria-labelledby="rb-howto-title"
        className="bg-white py-16 md:py-24"
      >
        <Container>
          <SectionHeading
            id="rb-howto-title"
            eyebrow="The geometry"
            title="How roll bending offset is calculated"
            description="A 3-roller pyramid machine bends sheet metal by pressing the top roller down between two fixed bottom rollers. Here is the step-by-step geometry behind every offset reading."
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS.map((h) => (
              <li
                key={h.title}
                className="rounded-2xl border border-brand/10 bg-[#fbfaff] p-6"
              >
                <h3 className="text-lg font-semibold text-brand">{h.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {h.text}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Formula section */}
      <section
        aria-labelledby="rb-formula-title"
        className="bg-[#f8f7fb] py-16 md:py-24"
      >
        <Container className="max-w-4xl">
          <SectionHeading
            id="rb-formula-title"
            eyebrow="The formulas"
            title="Step-by-step derivation"
          />

          <div className="space-y-6">
            {/* Step cards */}
            {[
              {
                step: "1",
                title: "Neutral-axis radius",
                formula: "R_n = R_inside + t / 2",
                desc: "The neutral axis (the layer with zero strain) lies at the mid-thickness of the sheet. So R_n is R_inside plus half the sheet thickness t.",
              },
              {
                step: "2",
                title: "Geometric bending radius",
                formula: "R_bend = R_n + r_top + r_bottom",
                desc: "Add the top-roller radius r_top and the bottom-roller radius r_bottom to reach the distance from the top-roller centre to the sheet contact on each bottom roller.",
              },
              {
                step: "3",
                title: "Vertical roller separation",
                formula: "V = √( R_bend² − a² )",
                desc: "Using Pythagoras: half the bottom-roller PCD gives the horizontal half-span a. The vertical separation V follows from the hypotenuse R_bend and the base a.",
              },
              {
                step: "4",
                title: "Gauge reading (increases as roller descends)",
                formula: "gauge = H_ref + (C_vert_max − V)",
                desc: "H_ref is the gauge when the roller is at its highest (96 mm default). As you press the roller DOWN, V decreases and the gauge reading INCREASES. At the tangent point — rollers just touching the sheet, zero bending force — gauge = H_ref + (C_vert_max − r_top − r_bottom) = 211 mm for the default machine. Press further to bend.",
              },
            ].map(({ step, title, formula, desc }) => (
              <div
                key={step}
                className="relative flex gap-5 rounded-2xl border border-brand/10 bg-white p-6"
              >
                {/* Step badge */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-light text-sm font-bold text-white shadow-sm">
                  {step}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-brand">
                    {title}
                  </h3>
                  {/* Formula pill */}
                  <div className="my-2 inline-block rounded-lg bg-[#150f26] px-4 py-2">
                    <code className="font-mono text-sm font-semibold text-[#f6e7b4] tracking-wide">
                      {formula}
                    </code>
                  </div>
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Variable legend */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-brand/10 bg-white">
            <div className="border-b border-brand/10 bg-[#fbfaff] px-6 py-4">
              <h3 className="text-base font-semibold text-brand">
                Variable reference
              </h3>
            </div>
            <div className="grid divide-y divide-[#f2f4f7] sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
              {[
                [
                  { sym: "R_inside", def: "Desired inside radius of the bent sheet (mm)" },
                  { sym: "t", def: "Sheet thickness (mm)" },
                  { sym: "R_n", def: "Neutral-axis bending radius = R_inside + t/2 (mm)" },
                  { sym: "r_top", def: "Top roller radius = D_top / 2 (mm)" },
                  { sym: "r_bottom", def: "Bottom roller radius = D_bottom / 2 (mm)" },
                ],
                [
                  { sym: "R_bend", def: "Geometric bending radius = R_n + r_top + r_bottom (mm)" },
                  { sym: "a", def: "Half bottom-roller PCD = C_bb / 2 (mm)" },
                  { sym: "V", def: "Vertical centre separation = √(R_bend² − a²) (mm)" },
                  { sym: "C_vert_max", def: "Roller-centre separation at highest position (mm)" },
                  { sym: "H_gauge", def: "Required gauge reading = H_ref + (C_vert_max − V). Increases as roller descends (mm)" },
                ],
              ].map((col, ci) => (
                <ul key={ci} className="divide-y divide-[#f2f4f7]">
                  {col.map(({ sym, def }) => (
                    <li key={sym} className="flex gap-3 px-6 py-3">
                      <code className="shrink-0 rounded bg-[#f3f0ff] px-2 py-0.5 text-[12px] font-bold text-brand">
                        {sym}
                      </code>
                      <span className="text-[13px] leading-relaxed text-muted-foreground">
                        {def}
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section
        aria-labelledby="rb-faq-title"
        className="bg-white py-16 md:py-24"
      >
        <Container className="max-w-4xl">
          <SectionHeading
            id="rb-faq-title"
            eyebrow="FAQ"
            title="Roll bending offset calculator FAQ"
          />
          <ProductFaq faqs={FAQS} product="Roll bend offset calculator" />
        </Container>
      </section>

      <CtaBand
        location="rollbend_cta"
        title="Need a tank or vessel fabricated to a specific radius?"
        text="HH FABTECH manufactures petroleum, chemical, stainless steel and water tankers, and custom pressure vessels — to your exact drawing or specification."
      />

      <JsonLd data={appJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Roll Bend Offset Calculator", path: "/roll-bend-calculator" },
        ])}
      />
    </>
  );
}
