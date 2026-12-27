/** A Sanity image resolved to everything a component needs, or null if unset. */
export type ResolvedImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
  lqip: string | null;
  hotspot: { x: number; y: number } | null;
} | null;

export type IconName = string;

export type SiteSettings = {
  logo: ResolvedImage;
  logoLight: ResolvedImage;
  favicon: ResolvedImage;
  tagline: string | null;
  phone: string;
  whatsapp: string | null;
  email: string;
  address: {
    streetAddress: string;
    locality: string;
    region: string;
    postalCode: string | null;
    mapUrl: string | null;
  };
  socialLinks: { platform: string; url: string }[];
};

export type HomePage = {
  heroSlides: ResolvedImage[];
  heroSlideMobile: ResolvedImage;
  heroHeading: string | null;
  heroSubheading: string | null;
  brands: string[];
  trustPoints: string[];
};

export type Fact = { value: string; label: string };

export type Milestone = {
  year: string;
  dateTime: string;
  title: string;
  text: string;
  linkLabel: string | null;
  linkHref: string | null;
};

export type ValueItem = { icon: IconName | null; title: string; text: string };

export type AboutPage = {
  storyHeading: string | null;
  storyBody: unknown[] | null;
  storyImage: ResolvedImage;
  facts: Fact[];
  milestones: Milestone[];
  values: ValueItem[];
  capabilitiesHeading: string | null;
  capabilitiesEyebrow: string | null;
  visitHeading: string | null;
  visitText: string | null;
};

export type Faq = { question: string; answer: string; page: string };

export type ProductFeature = { icon: IconName | null; title: string; text: string };
export type ProductApplication = { icon: IconName | null; title: string };
export type SpecGroup = { title: string; items: string[] };
export type ComparisonRow = { feature: string; a: string; b: string };
export type Comparison = {
  title: string | null;
  columnA: string | null;
  columnB: string | null;
  rows: ComparisonRow[];
} | null;
export type ProductFaqItem = { q: string; a: string };

export type ProductCard = {
  id: string;
  slug: string;
  name: string;
  order: number;
  tag: string;
  blurb: string;
  listBlurb: string;
  cardImage: ResolvedImage;
};

export type ProductDetail = ProductCard & {
  gallery: ResolvedImage[];
  overview: unknown[] | null;
  features: ProductFeature[];
  applications: ProductApplication[];
  specGroups: SpecGroup[];
  comparison: Comparison;
  faqs: ProductFaqItem[];
  ctaTitle: string | null;
  ctaText: string | null;
  related: { slug: string; name: string; tag: string; cardImage: ResolvedImage }[];
  seoTitle: string | null;
  seoDescription: string | null;
};
