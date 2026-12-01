import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/sections/Container";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { products } from "@/lib/products";

/** Internal links from About to every product line, as premium cards. */
export function CapabilitiesSection() {
  return (
    <section
      aria-labelledby="capabilities-title"
      className="bg-[#f8f7fb] py-16 md:py-24"
    >
      <Container>
        <SectionHeading
          id="capabilities-title"
          eyebrow="What we build"
          title="Six product lines, one engineering standard"
          description="Each tanker is built to your capacity, material and chassis, then hydro and leakage tested before it leaves the Ahmedabad facility."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/${p.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-brand/10 bg-white p-6 shadow-[0_18px_40px_-28px_rgb(21_15_38/0.35)] transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_34px_60px_-30px_rgb(67_35_111/0.45)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="w-fit rounded-full bg-brand/[0.07] px-3 py-1 text-xs font-semibold text-brand">
                  {p.tag}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-brand">
                  {p.name}
                </h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">
                  {p.blurb}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark">
                  View specifications
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
