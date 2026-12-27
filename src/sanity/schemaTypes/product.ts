import { PackageIcon } from "@sanity/icons/Package";
import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Icon names available on cards/features. Matches the lucide-react icons already
 * imported in src/lib/product-details.ts — add to both places together.
 */
export const ICON_NAMES = [
  "AlarmSmoke",
  "BadgeCheck",
  "Brush",
  "Building",
  "Cog",
  "Construction",
  "Droplet",
  "Factory",
  "Flame",
  "FlaskConical",
  "Fuel",
  "Gauge",
  "Lock",
  "Milk",
  "Mountain",
  "OctagonAlert",
  "Pickaxe",
  "PlugZap",
  "Route",
  "ShieldCheck",
  "Sparkles",
  "SprayCan",
  "Sprout",
  "Tractor",
  "Trees",
  "Truck",
  "Waves",
  "Wrench",
  "Zap",
] as const;

const iconField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "string",
    options: { list: [...ICON_NAMES] },
  });

const image = (name: string, title: string, required = false) =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alt text",
        type: "string",
        validation: (r) => (required ? r.required() : r),
      }),
    ],
    validation: (r) => (required ? r.required() : r),
  });

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  icon: PackageIcon,
  groups: [
    { name: "card", title: "Card & listing", default: true },
    { name: "detail", title: "Detail page" },
    { name: "specs", title: "Specs & comparison" },
    { name: "faqs", title: "FAQs" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Product name",
      type: "string",
      group: "card",
      validation: (r) => r.required().min(3).max(80),
    }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      group: "card",
      options: { source: "name", maxLength: 60 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "order",
      title: "Display order",
      description: "Lower numbers show first on the home page and /products.",
      type: "number",
      group: "card",
      initialValue: 0,
    }),
    defineField({
      name: "tag",
      title: "Capacity tag",
      description: "Short tag on the card, e.g. “12 – 40 KL”.",
      type: "string",
      group: "card",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "blurb",
      title: "Card description",
      description: "One line shown on the home page product card.",
      type: "text",
      rows: 2,
      group: "card",
      validation: (r) => r.required().max(180),
    }),
    defineField({
      name: "listBlurb",
      title: "Listing description",
      description: "Longer description shown on the /products listing page.",
      type: "text",
      rows: 3,
      group: "card",
      validation: (r) => r.required().max(280),
    }),
    image("cardImage", "Card image", true),

    defineField({
      name: "gallery",
      title: "Gallery (detail page)",
      type: "array",
      group: "detail",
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
    }),
    defineField({
      name: "overview",
      title: "Overview",
      description: "Longer intro paragraph(s) for the top of the detail page.",
      type: "array",
      group: "detail",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "features",
      title: "Features",
      type: "array",
      group: "detail",
      of: [
        defineArrayMember({
          type: "object",
          name: "feature",
          fields: [
            iconField("icon", "Icon"),
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "text",
              title: "Text",
              type: "text",
              rows: 2,
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),
    defineField({
      name: "applications",
      title: "Applications grid",
      description: "e.g. “Construction sites”, “Municipal water supply”.",
      type: "array",
      group: "detail",
      of: [
        defineArrayMember({
          type: "object",
          name: "application",
          fields: [
            iconField("icon", "Icon"),
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "title" } },
        }),
      ],
    }),

    defineField({
      name: "specGroups",
      title: "Spec chips",
      description: "Grouped spec chips, e.g. “Capacities”: 5, 8, 10, 16 KL.",
      type: "array",
      group: "specs",
      of: [
        defineArrayMember({
          type: "object",
          name: "specGroup",
          fields: [
            defineField({
              name: "title",
              title: "Group title",
              type: "string",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "items",
              title: "Items",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: { select: { title: "title" } },
        }),
      ],
    }),
    defineField({
      name: "comparison",
      title: "Comparison table",
      description: "Optional: compares two grades/options (e.g. MS vs SS).",
      type: "object",
      group: "specs",
      fields: [
        defineField({ name: "title", title: "Title", type: "string" }),
        defineField({
          name: "columnA",
          title: "Column A heading",
          type: "string",
        }),
        defineField({
          name: "columnB",
          title: "Column B heading",
          type: "string",
        }),
        defineField({
          name: "rows",
          title: "Rows",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "row",
              fields: [
                defineField({
                  name: "feature",
                  title: "Feature",
                  type: "string",
                }),
                defineField({ name: "a", title: "Column A", type: "string" }),
                defineField({ name: "b", title: "Column B", type: "string" }),
              ],
              preview: {
                select: { title: "feature", subtitle: "a" },
              },
            }),
          ],
        }),
      ],
    }),

    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "faqs",
      of: [
        defineArrayMember({
          type: "object",
          name: "productFaq",
          fields: [
            defineField({
              name: "q",
              title: "Question",
              type: "string",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "a",
              title: "Answer",
              type: "text",
              rows: 3,
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "q", subtitle: "a" } },
        }),
      ],
    }),

    defineField({
      name: "ctaTitle",
      title: "CTA title",
      type: "string",
      group: "detail",
    }),
    defineField({
      name: "ctaText",
      title: "CTA text",
      type: "text",
      rows: 2,
      group: "detail",
    }),
    defineField({
      name: "related",
      title: "Related products",
      type: "array",
      group: "detail",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "product" }],
        }),
      ],
      validation: (r) => r.max(4),
    }),

    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      group: "seo",
    }),
    defineField({
      name: "seoDescription",
      title: "Meta description",
      type: "text",
      rows: 2,
      group: "seo",
      validation: (r) => r.max(160),
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "name", subtitle: "tag", media: "cardImage" },
  },
});
