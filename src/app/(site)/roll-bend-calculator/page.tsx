import type { Metadata } from "next";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { RollBendTool } from "@/components/rollbend/RollBendTool";
import { ToolThemeRoot } from "@/components/tools/ToolThemeRoot";
import { Container } from "@/components/sections/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQS, HOW_TO, SOURCES } from "@/lib/rollbend/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

const title = "Roll Bend Offset Calculator for 3-Roller Machines";
const description =
  "Free roll bending calculator with springback and sheet width. Enter radius, thickness, material and width to get the top roller offset height reading for a 3-roller pyramid plate bending machine.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/roll-bend-calculator" },
  openGraph: {
    url: "/roll-bend-calculator",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [{ url: "/images/og-banner.png", alt: "HH FABTECH roll bend calculator" }],
  },
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Roll Bend Offset Calculator",
  url: "/roll-bend-calculator",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  description,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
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

export default function RollBendPage() {
  return (
    <ToolThemeRoot>
      <section className="relative isolate overflow-hidden pt-16 pb-10 md:pt-24 md:pb-14">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 ${grid} [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]`} />
        <div aria-hidden="true" className="absolute -top-40 left-1/4 -z-10 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(124_92_255/0.45),transparent_65%)] blur-3xl" />
        <div aria-hidden="true" className="absolute -top-24 right-0 -z-10 size-[30rem] rounded-full bg-[radial-gradient(circle,rgb(47_139_255/0.35),transparent_65%)] blur-3xl" />
        <Container>
          <p className="font-mono text-xs tracking-[0.24em] text-[#8f7dff] uppercase">
            Engineering tool · 3-roller pyramid plate bender
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">
            Roll bend{" "}
            <span className="bg-linear-to-r from-[#b9a8ff] via-[#8fa8ff] to-[#5cc8ff] bg-clip-text text-transparent">
              offset height
            </span>{" "}
            calculator
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-[#b9b4dd]">
            Radius, thickness, material and sheet width in. The top roller offset reading for your machine out, with springback and width worked in.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2.5 font-mono text-xs text-[#d5d0f5]">
            {["Kalpakjian springback", "Plane-strain width model", "Roller travel 55 to 250 mm c-c", "Live side-view animation"].map((c) => (
              <li key={c} className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur">
                {c}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="relative pb-16 md:pb-24">
        <Container>
          <RollBendTool />
        </Container>
      </section>

      <section aria-labelledby="rb-howto" className="relative border-t border-white/10 py-16 md:py-24">
        <Container>
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">How it works</p>
          <h2 id="rb-howto" className="mt-1 mb-8 text-3xl font-semibold">
            From drawing radius to scale reading
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_TO.map((h, i) => (
              <li key={h.title} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
                <span className="font-mono text-xs text-[#8f7dff]">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{h.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#b9b4dd]">{h.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="rb-faq" className="border-t border-white/10 py-16 md:py-24">
        <Container className="max-w-4xl">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">FAQ</p>
          <h2 id="rb-faq" className="mt-1 mb-8 text-3xl font-semibold">
            Roll bend calculator FAQ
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

          <h3 className="mt-14 font-mono text-[11px] tracking-[0.2em] text-[#8f7dff] uppercase">References</h3>
          <ul className="mt-3 grid gap-2 text-sm text-[#9b94cc]">
            {SOURCES.map((s) => (
              <li key={s.label}>
                <span className="text-[#d5d0f5]">{s.label}.</span> {s.note}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div data-on-dark className="relative isolate overflow-hidden rounded-[2rem] border border-white/15 bg-linear-to-br from-[#1b1147] via-[#2a1a78] to-[#0f3f8f] px-6 py-12 text-center md:px-12 md:py-16">
            <div aria-hidden="true" className="absolute -top-20 left-1/3 -z-10 size-72 rounded-full bg-[radial-gradient(circle,rgb(167_139_250/0.5),transparent_65%)] blur-2xl" />
            <h2 className="text-3xl font-semibold text-balance">Need a tank rolled and fabricated?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">
              HH FABTECH rolls, welds and finishes tankers and storage tanks to your drawing. Send us the dimensions.
            </p>
            <TrackedLink
              href="/contact#inquiry"
              event={{ name: "cta_click", label: "Get a quote", location: "rollbend_cta" }}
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
          { name: "Roll bend calculator", path: "/roll-bend-calculator" },
        ])}
      />
    </ToolThemeRoot>
  );
}
