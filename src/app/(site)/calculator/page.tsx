import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/Calculator";
import { ToolThemeRoot } from "@/components/tools/ToolThemeRoot";
import { Container } from "@/components/sections/Container";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQS, HOW_TO } from "@/lib/calculator/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const title = "Free Tank Volume Calculator: All Shapes & Partial Fill";
const description =
  "Free tank volume calculator for horizontal, vertical, oval, cone, capsule and dished-end tanks. Capacity and partial fill in litres, KL, m³ and gallons, with a 3D model.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/calculator" },
  openGraph: {
    url: "/calculator",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [
      {
        url: "/images/og-calculator.jpg",
        alt: "HH FABTECH tank volume calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-calculator.jpg"],
  },
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "HH FABTECH Tank Volume Calculator",
  url: `${SITE_URL}/calculator`,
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

const grid =
  "bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:44px_44px]";

export default function CalculatorPage() {
  return (
    <ToolThemeRoot>
      <section className="relative isolate overflow-hidden pt-10 pb-10 md:pt-14 md:pb-12">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 ${grid} [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]`} />
        <div aria-hidden="true" className="absolute -top-40 left-1/4 -z-10 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.45),transparent_65%)] blur-3xl" />
        <div aria-hidden="true" className="absolute -top-24 right-0 -z-10 size-[30rem] rounded-full bg-[radial-gradient(circle,rgb(47_139_255/0.35),transparent_65%)] blur-3xl" />
        <Container>
          <p className="font-mono text-xs tracking-[0.24em] text-[#8f7dff] uppercase">
            Engineering tool · tank capacity and fill
          </p>
          <h1 className="mt-3 max-w-4xl text-3xl leading-[1.08] font-semibold tracking-tight text-balance md:text-5xl">
            Tank{" "}
            <span className="bg-linear-to-r from-[#b9a8ff] via-[#8fa8ff] to-[#5cc8ff] bg-clip-text text-transparent">
              volume
            </span>{" "}
            calculator
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-pretty text-[#b9b4dd] md:text-lg">
            Total capacity and partial-fill volume for 11 tank shapes, with a live 2D and 3D model of your dimensions. Sheet length, baffles and bend plan under Advanced.
          </p>
          <ul className="mt-5 hidden flex-wrap gap-2.5 sm:flex font-mono text-xs text-[#d5d0f5]">
            {["11 tank shapes", "Litres · KL · m³ · gallons", "Partial fill", "Live 3D model", "Bend sheet plan"].map((c) => (
              <li key={c} className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur">
                {c}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* The calculator keeps its own markup; this scope re-themes it for the dark page. */}
      <div className="calc-dark relative">
        <Calculator />
      </div>

      <section aria-labelledby="howto-title" className="relative border-t border-white/10 py-16 md:py-24">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-[#8f7dff]/60 to-transparent" />
        <Container>
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">The formulas</p>
          <h2 id="howto-title" className="mt-1 text-3xl font-semibold">
            How to calculate tank volume
          </h2>
          <p className="mt-3 mb-8 max-w-3xl text-[#b9b4dd]">
            Choose a shape, enter its internal dimensions and read the capacity in litres, KL, m³ and gallons. These are the standard formulas the calculator uses.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_TO.map((h, i) => (
              <li key={h.title} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_1px_0_rgb(255_255_255/0.08)_inset] backdrop-blur-xl">
                <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.3),transparent_70%)] blur-2xl" />
                <span className="font-mono text-xs text-[#8f7dff]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-lg font-semibold">{h.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#b9b4dd]">{h.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="border-t border-white/10 py-16 md:py-24">
        <Container className="max-w-4xl">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">FAQ</p>
          <h2 id="faq-title" className="mt-1 mb-8 text-3xl font-semibold">
            Tank volume calculator FAQ
          </h2>
          <div className="grid gap-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-white/10 bg-white/[0.04] px-5 backdrop-blur-xl open:bg-white/[0.07]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[16px] font-semibold marker:hidden">
                  {f.q}
                  <span aria-hidden="true" className="font-mono text-xl text-[#8f7dff] transition group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-[#b9b4dd]">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div data-on-dark className="relative isolate overflow-hidden rounded-[2rem] border border-white/15 bg-linear-to-br from-[#1b1147] via-[#2a1a78] to-[#0f3f8f] px-6 py-12 text-center md:px-12 md:py-16">
            <div aria-hidden="true" className="absolute -top-20 left-1/3 -z-10 size-72 rounded-full bg-[radial-gradient(circle,rgb(167_139_250/0.5),transparent_65%)] blur-2xl" />
            <h2 className="text-3xl font-semibold text-balance">Need a tank built to your size?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">
              HH FABTECH manufactures petroleum, chemical, stainless steel and water tankers, fuel bowsers and storage tanks to your exact dimensions.
            </p>
            <TrackedLink
              href="/contact#inquiry"
              event={{ name: "cta_click", label: "Get a quote", location: "calculator_cta" }}
              className="mt-7 inline-flex h-12 items-center rounded-full bg-white px-8 text-base font-semibold text-[#1b1147] transition hover:bg-[#e9e4ff] focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              Get a quote
            </TrackedLink>
          </div>
        </Container>
      </section>

      <JsonLd data={appJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tank Volume Calculator", path: "/calculator" },
        ])}
      />
    </ToolThemeRoot>
  );
}
