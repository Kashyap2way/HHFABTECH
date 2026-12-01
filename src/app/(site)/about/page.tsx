import type { Metadata } from "next";
import { CapabilitiesSection } from "@/components/about/CapabilitiesSection";
import { StorySection } from "@/components/about/StorySection";
import { milestones, Timeline } from "@/components/about/Timeline";
import { ValuesSection } from "@/components/about/ValuesSection";
import { VisitStrip } from "@/components/about/VisitStrip";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { HH_ENGITECH, SITE_URL } from "@/lib/site";

const title = "About Us";
const description =
  "HH FABTECH is the tanker division of a fabrication group with roots in 1967. We build petroleum, chemical, SS and water tankers in Sanathal, Ahmedabad, Gujarat.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    url: "/about",
    title: `${title} | HH FABTECH`,
    description,
    images: [
      { url: "/images/hero/hero3.webp", alt: "HH FABTECH chemical tanker" },
    ],
  },
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About HH FABTECH",
  url: `${SITE_URL}/about`,
  description,
  mainEntity: {
    "@id": `${SITE_URL}/#business`,
    parentOrganization: {
      "@type": "Organization",
      name: HH_ENGITECH.name,
      url: HH_ENGITECH.url,
      foundingDate: "2021",
    },
  },
  hasPart: milestones.map((m) => ({
    "@type": "Event",
    name: m.title,
    startDate: m.dateTime,
    description: m.text,
  })),
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About HH FABTECH"
        title="Six decades of fabrication. One focused tanker builder."
        description="A family legacy of heavy fabrication, now focused on petroleum, chemical, stainless steel and water tankers, built in Ahmedabad and supplied across India."
        image="/images/hero/hero3.webp"
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "About Us" }]}
      />
      <StorySection />
      <Timeline />
      <ValuesSection />
      <CapabilitiesSection />
      <VisitStrip />
      <CtaBand
        location="about_cta"
        title="Let's build your next tanker together"
        text="Share your capacity, product and chassis details. Our team will respond with specifications and a quotation."
      />
      <JsonLd data={aboutJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
    </>
  );
}
