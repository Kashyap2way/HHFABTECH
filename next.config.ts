import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  images: {
    // 70 for the large hero slides (lighter), 75 is the default for everything else.
    qualities: [70, 75],
  },
  partialPrefetching: true,
  async redirects() {
    // The legacy static site used .html URLs that Google has indexed.
    // Permanent (308) redirects pass their ranking to the new URLs.
    const pages = [
      "about",
      "products",
      "calculator",
      "career",
      "contact",
      "quote",
      "petroleum-tanker",
      "chemical-tanker",
      "ss-tanker",
      "fuel-bowser",
      "storage-tank",
      "water-tanker",
    ];
    return [
      { source: "/index.html", destination: "/", permanent: true },
      ...pages.map((page) => ({
        source: `/${page}.html`,
        destination: `/${page}`,
        permanent: true,
      })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // Netlify's Next.js runtime injects its own `frame-ancestors https://*.netlify.com`
    // CSP by default, which blocks embedding the site anywhere except Netlify's own
    // tooling. Setting it explicitly here overrides that default. 'self' keeps the
    // clickjacking protection (no third-party site can iframe the live/production
    // domain) while still allowing /studio to be opened directly and allowing this one
    // override to take effect on Netlify. Add specific origins here (not a wildcard) if
    // you need the site embeddable elsewhere, e.g. "frame-ancestors 'self' https://your-dashboard.example.com".
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
