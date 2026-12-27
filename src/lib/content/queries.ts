import { defineQuery } from "next-sanity";

/** Resolves a Sanity image field to everything a component needs, or null if unset. */
export const IMAGE = (field: string) => `select(defined(${field}.asset) => {
    "url": ${field}.asset->url,
    "alt": coalesce(${field}.alt, ""),
    "width": ${field}.asset->metadata.dimensions.width,
    "height": ${field}.asset->metadata.dimensions.height,
    "lqip": ${field}.asset->metadata.lqip,
    "hotspot": select(defined(${field}.hotspot) => {"x": ${field}.hotspot.x, "y": ${field}.hotspot.y}, null)
  }, null)`;

/** Same as IMAGE(), for use inside an array projection (`items[]{ ...ARRAY_IMAGE }`),
 * where fields are addressed directly rather than through a parent path. */
export const ARRAY_IMAGE = `{
  "url": asset->url,
  "alt": coalesce(alt, ""),
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip,
  "hotspot": select(defined(hotspot) => {"x": hotspot.x, "y": hotspot.y}, null)
}`;

export const SITE_SETTINGS_QUERY = defineQuery(`*[_type == "siteSettings"][0]{
  "logo": ${IMAGE("logo")},
  "logoLight": ${IMAGE("logoLight")},
  "favicon": ${IMAGE("favicon")},
  "tagline": coalesce(tagline, null),
  phone,
  "whatsapp": coalesce(whatsapp, null),
  email,
  "address": {
    "streetAddress": address.streetAddress,
    "locality": coalesce(address.locality, "Ahmedabad"),
    "region": coalesce(address.region, "Gujarat"),
    "postalCode": coalesce(address.postalCode, null),
    "mapUrl": coalesce(address.mapUrl, null)
  },
  "socialLinks": coalesce(socialLinks[]{platform, url}, [])
}`);

export const HOME_PAGE_QUERY = defineQuery(`*[_type == "homePage"][0]{
  "heroSlides": coalesce(heroSlides[]${ARRAY_IMAGE}, []),
  "heroSlideMobile": ${IMAGE("heroSlideMobile")},
  "heroHeading": coalesce(heroHeading, null),
  "heroSubheading": coalesce(heroSubheading, null),
  "brands": coalesce(brands, []),
  "trustPoints": coalesce(trustPoints, [])
}`);

export const ABOUT_PAGE_QUERY = defineQuery(`*[_type == "aboutPage"][0]{
  "storyHeading": coalesce(storyHeading, null),
  "storyBody": coalesce(storyBody, null),
  "storyImage": ${IMAGE("storyImage")},
  "facts": coalesce(facts[]{value, label}, []),
  "milestones": coalesce(milestones[]{
    year, dateTime, title, text,
    "linkLabel": coalesce(linkLabel, null),
    "linkHref": coalesce(linkHref, null)
  }, []),
  "values": coalesce(values[]{"icon": coalesce(icon, null), title, text}, []),
  "capabilitiesHeading": coalesce(capabilitiesHeading, null),
  "capabilitiesEyebrow": coalesce(capabilitiesEyebrow, null),
  "visitHeading": coalesce(visitHeading, null),
  "visitText": coalesce(visitText, null)
}`);

export const FAQS_QUERY = defineQuery(
  `*[_type == "faq"] | order(page asc, order asc) {question, answer, page}`,
);

export const FAQS_BY_PAGE_QUERY = defineQuery(
  `*[_type == "faq" && (page == $page || page == "general")] | order(order asc) {question, answer, page}`,
);

const PRODUCT_CARD_FIELDS = `
  "id": _id,
  "slug": slug.current,
  name,
  "order": coalesce(order, 0),
  tag,
  blurb,
  listBlurb,
  "cardImage": ${IMAGE("cardImage")}
`;

export const PRODUCTS_QUERY = defineQuery(
  `*[_type == "product" && defined(slug.current)] | order(order asc) { ${PRODUCT_CARD_FIELDS} }`,
);

export const PRODUCT_SLUGS_QUERY = defineQuery(
  `*[_type == "product" && defined(slug.current)].slug.current`,
);

export const PRODUCT_BY_SLUG_QUERY = defineQuery(`*[_type == "product" && slug.current == $slug][0]{
  ${PRODUCT_CARD_FIELDS},
  "gallery": coalesce(gallery[]${ARRAY_IMAGE}, []),
  "overview": coalesce(overview, null),
  "features": coalesce(features[]{"icon": coalesce(icon, null), title, text}, []),
  "applications": coalesce(applications[]{"icon": coalesce(icon, null), title}, []),
  "specGroups": coalesce(specGroups[]{title, items}, []),
  "comparison": select(defined(comparison) => {
    "title": coalesce(comparison.title, null),
    "columnA": coalesce(comparison.columnA, null),
    "columnB": coalesce(comparison.columnB, null),
    "rows": coalesce(comparison.rows[]{feature, a, b}, [])
  }, null),
  "faqs": coalesce(faqs[]{q, a}, []),
  "ctaTitle": coalesce(ctaTitle, null),
  "ctaText": coalesce(ctaText, null),
  "related": coalesce(related[]->{"slug": slug.current, name, tag, "cardImage": ${IMAGE("cardImage")}}, []),
  "seoTitle": coalesce(seoTitle, null),
  "seoDescription": coalesce(seoDescription, null)
}`);
