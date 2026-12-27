import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: hero slides, trusted-brand strip and trust points on the home page. */
export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "trust", title: "Brands & trust points" },
  ],
  fields: [
    defineField({
      name: "heroSlides",
      title: "Hero slides",
      description:
        "First slide is shown largest (desktop + mobile crop); the rest rotate alongside it.",
      type: "array",
      group: "hero",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              validation: (r) => r.required(),
            }),
          ],
        }),
      ],
      validation: (r) => r.min(1),
    }),
    defineField({
      name: "heroSlideMobile",
      title: "First hero slide (mobile crop)",
      description: "Portrait crop of the first slide, shown on phones only.",
      type: "image",
      group: "hero",
    }),
    defineField({
      name: "heroHeading",
      title: "Hero heading",
      type: "string",
      group: "hero",
    }),
    defineField({
      name: "heroSubheading",
      title: "Hero subheading",
      type: "text",
      rows: 2,
      group: "hero",
    }),

    defineField({
      name: "brands",
      title: "Trusted brand logos",
      description: "Short names shown as a logo/wordmark strip, e.g. IOCL, HPCL.",
      type: "array",
      group: "trust",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "trustPoints",
      title: "Trust points",
      description:
        "Short checklist under the hero, e.g. “Hydro & leakage tested”.",
      type: "array",
      group: "trust",
      of: [defineArrayMember({ type: "string" })],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home page" }),
  },
});
