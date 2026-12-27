/**
 * Import the legacy site content — logo, hero images, products, About page text —
 * into Sanity as DRAFTS. Drafts are not public: review each document in /studio,
 * then press Publish. Safe to re-run (createOrReplace on fixed draft IDs).
 *
 *   NEXT_PUBLIC_SANITY_PROJECT_ID=… SANITY_API_WRITE_TOKEN=… pnpm sanity:seed:content
 *
 * Uploads each local /public image once (by file path) and reuses the resulting
 * asset reference everywhere that image is used, so re-running the script does not
 * create duplicate assets for the home hero / product cards.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { FALLBACK_ABOUT_PAGE, FALLBACK_HOME_PAGE } from "../src/lib/content/fallback.ts";
import { products as legacyProducts } from "../src/lib/products.ts";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const token = process.env.SANITY_API_WRITE_TOKEN;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-11-01";

if (!projectId || !token) {
  console.error(
    "Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (Editor) first.",
  );
  process.exit(1);
}

const base = `https://${projectId}.api.sanity.io/v${apiVersion}`;
const publicDir = path.join(import.meta.dirname, "..", "public");

/** Uploads a /public-relative image path once per script run and returns an image field value. */
const assetCache = new Map<string, string>(); // localPath -> asset _id
async function imageField(localPath: string, alt: string) {
  let assetId = assetCache.get(localPath);
  if (!assetId) {
    const bytes = await readFile(path.join(publicDir, localPath));
    const res = await fetch(
      `${base}/assets/images/${dataset}?filename=${encodeURIComponent(path.basename(localPath))}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/octet-stream",
        },
        body: bytes,
      },
    );
    const body = await res.json();
    if (!res.ok) throw new Error(`Asset upload failed for ${localPath}: ${JSON.stringify(body)}`);
    assetId = body.document._id as string;
    assetCache.set(localPath, assetId);
    console.log(`Uploaded ${localPath} -> ${assetId}`);
  }
  return {
    _type: "image",
    asset: { _type: "reference", _ref: assetId },
    alt,
  };
}

async function mutate(mutations: unknown[]) {
  const res = await fetch(
    `${base}/data/mutate/${dataset}?returnIds=true`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mutations }),
    },
  );
  const body = await res.text();
  if (!res.ok) throw new Error(`Mutate failed (${res.status}): ${body}`);
  return JSON.parse(body);
}

// ---- Site settings (singleton: fixed id so re-running updates the same draft) ----
const logo = await imageField("images/logo-transparent.webp", "HH FABTECH");
const logoLight = await imageField("images/logo-light.webp", "HH FABTECH");
await mutate([
  {
    createOrReplace: {
      _id: "drafts.siteSettings",
      _type: "siteSettings",
      logo,
      logoLight,
      phone: "+91 98791 11233",
      whatsapp: "919879111233",
      email: "hhfabtech@gmail.com",
      address: {
        streetAddress:
          "Final Plot No.18/2 TP No.403/A, Survey No.329B/1 Paiky 2-2387, Near Sanathal Circle Road, Fatewadi Canal, Sanathal, Sanand",
        locality: "Ahmedabad",
        region: "Gujarat",
        postalCode: "382210",
        mapUrl: "https://maps.app.goo.gl/byFU6Hq3dxLh6ciT8",
      },
    },
  },
]);
console.log("Seeded site settings draft.");

// ---- Home page (singleton) ----
const heroSlides = await Promise.all(
  FALLBACK_HOME_PAGE.heroSlides.map((s) =>
    imageField(s!.url.replace(/^\//, ""), s!.alt),
  ),
);
const heroSlideMobile = FALLBACK_HOME_PAGE.heroSlideMobile
  ? await imageField(
      FALLBACK_HOME_PAGE.heroSlideMobile.url.replace(/^\//, ""),
      FALLBACK_HOME_PAGE.heroSlideMobile.alt,
    )
  : undefined;
await mutate([
  {
    createOrReplace: {
      _id: "drafts.homePage",
      _type: "homePage",
      heroSlides,
      heroSlideMobile,
      heroHeading: FALLBACK_HOME_PAGE.heroHeading,
      heroSubheading: FALLBACK_HOME_PAGE.heroSubheading,
      brands: FALLBACK_HOME_PAGE.brands,
      trustPoints: FALLBACK_HOME_PAGE.trustPoints,
    },
  },
]);
console.log("Seeded home page draft.");

// ---- About page (singleton, text only — add a story image and timeline in /studio) ----
await mutate([
  {
    createOrReplace: {
      _id: "drafts.aboutPage",
      _type: "aboutPage",
      storyHeading: FALLBACK_ABOUT_PAGE.storyHeading,
      facts: FALLBACK_ABOUT_PAGE.facts,
      values: FALLBACK_ABOUT_PAGE.values,
      capabilitiesHeading: FALLBACK_ABOUT_PAGE.capabilitiesHeading,
      capabilitiesEyebrow: FALLBACK_ABOUT_PAGE.capabilitiesEyebrow,
    },
  },
]);
console.log("Seeded about page draft.");

// ---- Products ----
const productMutations = await Promise.all(
  legacyProducts.map(async (p, i) => ({
    createOrReplace: {
      _id: `drafts.product-${p.slug}`,
      _type: "product",
      name: p.name,
      slug: { _type: "slug", current: p.slug },
      order: i,
      tag: p.tag,
      blurb: p.blurb,
      listBlurb: p.listBlurb,
      cardImage: await imageField(p.image.src.replace(/^\//, ""), p.name),
    },
  })),
);
await mutate(productMutations);
console.log(
  `Seeded ${productMutations.length} product draft(s). Review and publish all drafts in /studio — ` +
    "note: each product's detail-page content (features, FAQs, comparison table) still needs to be " +
    "filled in on its Product document; the site keeps using the existing hardcoded detail pages until then.",
);
