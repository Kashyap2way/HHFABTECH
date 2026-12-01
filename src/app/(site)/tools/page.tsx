import type { Metadata } from "next";
import { ArrowRightIcon, ClockIcon } from "lucide-react";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Container } from "@/components/sections/Container";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { toolLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Engineering Tools",
  description:
    "Free engineering tools from HH FABTECH — tank volume calculator, roll-bend offset calculator, and more coming soon.",
  alternates: { canonical: "/tools" },
};

const icons: Record<string, string> = {
  volume: "📐",
  bend: "🔩",
  pressure: "🧪",
  structure: "🏗️",
};

export default function ToolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Engineering Tools"
        title="Precision tools for fabricators"
        description="Free, browser-based calculators built for tanker and vessel fabrication. No login, no downloads."
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "Tools" }]}
      />

      <section aria-labelledby="tools-title" className="bg-white py-16 md:py-24">
        <Container>
          <h2 id="tools-title" className="sr-only">All tools</h2>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {toolLinks.map((tool) => {
              const live = tool.status === "live";
              return (
                <li key={tool.id}>
                  {live ? (
                    <TrackedLink
                      href={tool.href}
                      event={{ name: "cta_click", label: tool.label, location: "tools_page" }}
                      className="group flex h-full flex-col rounded-2xl border border-brand/10 bg-gradient-to-br from-[#f8f7fb] to-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-[0_24px_48px_-24px_rgb(67_35_111/0.35)]"
                    >
                      <span className="mb-5 text-4xl" aria-hidden="true">{icons[tool.id]}</span>
                      <span className="text-[17px] font-bold text-brand">{tool.label}</span>
                      <span className="mt-2 flex-1 text-[14px] leading-relaxed text-muted-foreground">
                        {tool.description}
                      </span>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-gold-dark">
                        Open tool
                        <ArrowRightIcon aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </TrackedLink>
                  ) : (
                    <div className="flex h-full flex-col rounded-2xl border border-brand/10 bg-gradient-to-br from-[#f8f7fb] to-white p-7 opacity-70">
                      <span className="mb-5 text-4xl" aria-hidden="true">{icons[tool.id]}</span>
                      <span className="text-[17px] font-bold text-brand">{tool.label}</span>
                      <span className="mt-2 flex-1 text-[14px] leading-relaxed text-muted-foreground">
                        {tool.description}
                      </span>
                      <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-brand/[0.04] px-3 py-1.5 text-[12px] font-semibold text-muted-foreground w-fit">
                        <ClockIcon aria-hidden="true" className="size-3.5" />
                        Coming soon
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <CtaBand
        location="tools_cta"
        title="Need a custom calculation?"
        text="Our engineering team can run detailed calculations for your specific tank, vessel or chassis requirements."
      />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ])}
      />
    </>
  );
}
