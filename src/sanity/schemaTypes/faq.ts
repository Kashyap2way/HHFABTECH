import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineField, defineType } from "sanity";

/**
 * A single FAQ entry, reusable across pages via the `page` field. Product-specific FAQs
 * are better kept on the product document itself (see product.ts); this type is for
 * FAQs that live on the home page, About page, careers page, etc.
 */
export const PAGES = [
  { title: "Home", value: "home" },
  { title: "About", value: "about" },
  { title: "Careers", value: "careers" },
  { title: "Contact", value: "contact" },
  { title: "Calculator", value: "calculator" },
  { title: "General (shown everywhere)", value: "general" },
] as const;

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (r) => r.required().min(5).max(160),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "text",
      rows: 4,
      validation: (r) => r.required().min(10),
    }),
    defineField({
      name: "page",
      title: "Shown on",
      type: "string",
      options: { list: [...PAGES] },
      initialValue: "general",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "order",
      title: "Order",
      description: "Lower numbers show first within the same page.",
      type: "number",
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: "Page, then order",
      name: "pageOrder",
      by: [
        { field: "page", direction: "asc" },
        { field: "order", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "question", subtitle: "page" },
  },
});
