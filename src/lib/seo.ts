import { products } from "./products";
import {
  contact,
  HH_ENGITECH,
  SITE_NAME,
  SITE_URL,
  sameAsProfiles,
} from "./site";

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/logo.png`,
      logo: `${SITE_URL}/images/logo.png`,
      telephone: "+91-9879111233",
      email: contact.email,
      description:
        "Manufacturer of Petroleum, Diesel, Chemical, SS, Water Tankers, Fuel Bowsers and Storage Tanks in Ahmedabad, Gujarat. Part of a fabrication group with roots in 1967.",
      address: { "@type": "PostalAddress", ...contact.postal },
      geo: { "@type": "GeoCoordinates", ...contact.geo },
      hasMap: contact.mapsUrl,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:00",
        closes: "19:00",
      },
      contactPoint: contact.people.map((p) => ({
        "@type": "ContactPoint",
        contactType: "sales",
        name: p.name,
        telephone: p.tel.replace(/^\+91/, "+91-"),
        areaServed: "IN",
        availableLanguage: ["en", "hi", "gu"],
      })),
      areaServed: [
        { "@type": "Country", name: "India" },
        { "@type": "AdministrativeArea", name: "Gujarat" },
      ],
      knowsAbout: [
        "Petroleum tankers",
        "Chemical tankers",
        "Stainless steel tankers",
        "Water tankers",
        "Fuel bowsers",
        "Storage tanks",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "HH FABTECH tankers and storage tanks",
        itemListElement: products.map((p) => ({
          "@type": "OfferCatalog",
          name: p.name,
          url: `${SITE_URL}/${p.slug}`,
        })),
      },
      parentOrganization: {
        "@type": "Organization",
        name: HH_ENGITECH.name,
        url: HH_ENGITECH.url,
      },
      ...(sameAsProfiles.length ? { sameAs: sameAsProfiles } : {}),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#business` },
    },
  ],
};

export function breadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
