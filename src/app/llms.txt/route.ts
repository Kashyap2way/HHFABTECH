import { getBlogSitemap } from "@/lib/blog/data";
import { blogPath } from "@/lib/blog/format";
import { products } from "@/lib/products";
import {
  contact,
  HH_ENGITECH,
  SITE_NAME,
  SITE_URL,
  toolLinks,
} from "@/lib/site";

/** Plain-text map of the site for AI crawlers: tools (calculators), articles and products. */
export async function GET() {
  const blog = await getBlogSitemap();
  const lines = [
    `# ${SITE_NAME}`,
    "",
    "> Tanker manufacturer in Ahmedabad, Gujarat: petroleum, chemical, SS and water tankers, fuel bowsers and storage tanks. Free engineering calculators and a knowledge centre of articles.",
    "",
    "## Company",
    `- [About Us](${SITE_URL}/about): Fabrication group heritage since 1967 (HH Brothers); HH FABTECH is the dedicated tanker division. Group company: ${HH_ENGITECH.name} (${HH_ENGITECH.url}).`,
    `- [Contact Us](${SITE_URL}/contact): ${contact.addressLines.join(" ")}. Email ${contact.email}. Phone ${contact.people.map((p) => `${p.display} (${p.name})`).join(", ")}. ${contact.hours.days}, ${contact.hours.time} IST.`,
    `- [Careers](${SITE_URL}/career)`,
    "",
    "## Calculators and tools",
    ...toolLinks
      .filter((t) => t.status === "live")
      .map((t) => `- [${t.label}](${SITE_URL}${t.href}): ${t.description}`),
    `- [All tools](${SITE_URL}/tools)`,
    "",
    "## Articles",
    `- [Knowledge Centre](${SITE_URL}/blog)`,
    ...blog.posts.map((p) => `- [${p.slug}](${SITE_URL}${blogPath(p.slug)})`),
    "",
    "## Products",
    ...products.map((p) => `- [${p.name}](${SITE_URL}/${p.slug})`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
