import { products as legacyProducts } from "@/lib/products";
import { contact } from "@/lib/site";
import type {
  AboutPage,
  Faq,
  HomePage,
  ProductCard,
  ProductDetail,
  ResolvedImage,
  SiteSettings,
} from "./types";

/** Wraps a local /public image path as a ResolvedImage, so fallback data matches the
 * Sanity-fetched shape exactly and components never need an "is this from Sanity" branch. */
const localImage = (
  src: string,
  width: number,
  height: number,
  alt: string,
): ResolvedImage => ({ url: src, alt, width, height, lqip: null, hotspot: null });

export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  logo: localImage("/images/logo-transparent.webp", 432, 240, "HH FABTECH"),
  logoLight: localImage("/images/logo-light.webp", 432, 240, "HH FABTECH"),
  favicon: null,
  tagline: null,
  phone: contact.people[0]?.display ?? "",
  whatsapp: contact.whatsappNumber,
  email: contact.email,
  address: {
    streetAddress: contact.postal.streetAddress,
    locality: contact.postal.addressLocality,
    region: contact.postal.addressRegion,
    postalCode: contact.postal.postalCode,
    mapUrl: contact.mapsUrl,
  },
  socialLinks: [],
};

export const FALLBACK_HOME_PAGE: HomePage = {
  heroSlides: [
    localImage("/images/hero/hero1.webp", 1658, 640, "Petroleum tanker manufactured by HH FABTECH"),
    localImage("/images/hero/hero2.webp", 1658, 640, "Stainless steel tanker"),
    localImage("/images/hero/hero3.webp", 1658, 640, "Chemical tanker"),
    localImage("/images/hero/hero4.webp", 1658, 640, "Vertical storage tanks"),
  ],
  heroSlideMobile: localImage(
    "/images/hero/hero1-mobile.webp",
    560,
    640,
    "Petroleum tanker manufactured by HH FABTECH",
  ),
  heroHeading: "Petroleum, chemical & water tankers engineered to last",
  heroSubheading:
    "HH FABTECH builds petroleum, diesel, chemical, stainless steel and water tankers, fuel bowsers and storage tanks to your capacity, compartment and branding needs.",
  brands: ["IOCL", "HPCL", "Jio-bp", "Nayara", "Essar"],
  trustPoints: [
    "Hydro & leakage tested",
    "Custom compartments",
    "Pan-India delivery",
  ],
};

export const FALLBACK_ABOUT_PAGE: AboutPage = {
  storyHeading: "Our story",
  storyBody: null,
  storyImage: null,
  facts: [
    { value: "1967", label: "Fabrication roots as HH Brothers" },
    { value: "6", label: "Tanker and tank product lines" },
    { value: "304 / 316", label: "Stainless steel grades fabricated" },
    { value: "Pan India", label: "Supply and customer support" },
  ],
  milestones: [],
  values: [
    {
      icon: "BadgeCheck",
      title: "Quality",
      text: "Premium raw materials and inspection at every stage of production.",
    },
  ],
  capabilitiesHeading: "What we build",
  capabilitiesEyebrow: "What we build",
  visitHeading: null,
  visitText: null,
};

export const FALLBACK_FAQS: Faq[] = [];

export const FALLBACK_PRODUCT_CARDS: ProductCard[] = legacyProducts.map(
  (p, i) => ({
    id: `fallback-${p.slug}`,
    slug: p.slug,
    name: p.name,
    order: i,
    tag: p.tag,
    blurb: p.blurb,
    listBlurb: p.listBlurb,
    cardImage: localImage(p.image.src, p.image.width, p.image.height, p.name),
  }),
);

/**
 * Full product detail fallback. The existing, richer `getProductDetail()` in
 * product-details.ts (features, comparison table, FAQs with icon components) stays the
 * source of truth until each product is migrated into Sanity — see `pnpm sanity:seed:content`.
 * This fallback only fills the fields the new `ProductDetail` type needs when Sanity has no
 * document yet, so a product page never 404s while migration is in progress.
 */
export function fallbackProductDetail(slug: string): ProductDetail | null {
  const card = FALLBACK_PRODUCT_CARDS.find((p) => p.slug === slug);
  if (!card) return null;
  return {
    ...card,
    gallery: [],
    overview: null,
    features: [],
    applications: [],
    specGroups: [],
    comparison: null,
    faqs: [],
    ctaTitle: null,
    ctaText: null,
    related: [],
    seoTitle: null,
    seoDescription: null,
  };
}
