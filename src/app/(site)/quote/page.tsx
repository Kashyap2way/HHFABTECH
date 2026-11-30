import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteBuilder } from "@/components/quote/QuoteBuilder";
import { Container } from "@/components/sections/Container";
import { PageHero } from "@/components/sections/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Skeleton } from "@/components/ui/skeleton";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

const title = "Get a Tanker Quote";
const description =
  "Build an instant tanker quote: choose capacity, material and accessories, see a live 3D model, GST-inclusive total and estimated delivery.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/quote" },
  // Same as the static site: the builder is a tool, not a landing page.
  robots: { index: false, follow: true },
  openGraph: {
    url: "/quote",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [
      { url: "/images/og-banner.png", alt: "HH FABTECH tanker manufacturer" },
    ],
  },
};

function BuilderSkeleton() {
  return (
    <output aria-busy="true" className="grid gap-5">
      <span className="sr-only">Loading quote builder…</span>
      <Skeleton className="h-[420px] w-full rounded-[1.25rem]" />
      <Skeleton className="h-40 w-full rounded-[1.25rem]" />
    </output>
  );
}

export default function QuotePage() {
  return (
    <>
      <PageHero
        eyebrow="Instant quote"
        title="Get your tanker quote"
        description="Choose capacity, material and accessories. Your selections are saved as you go, so you can jump to the calculator and come back."
        image="/images/hero/hero4.webp"
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "Get a quote" }]}
      />
      <section className="bg-[#faf9fd] py-10 md:py-14">
        <Container>
          <Suspense fallback={<BuilderSkeleton />}>
            <QuoteBuilder />
          </Suspense>
        </Container>
      </section>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Get a quote", path: "/quote" },
        ])}
      />
    </>
  );
}
