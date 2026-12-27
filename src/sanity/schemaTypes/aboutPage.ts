import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ICON_NAMES } from "./product";

/** Singleton: About page story, timeline, values, capabilities intro and visit strip. */
export const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  icon: InfoOutlineIcon,
  groups: [
    { name: "story", title: "Story", default: true },
    { name: "timeline", title: "Timeline" },
    { name: "values", title: "Values" },
    { name: "capabilities", title: "Capabilities" },
  ],
  fields: [
    defineField({
      name: "storyHeading",
      title: "Heading",
      type: "string",
      group: "story",
    }),
    defineField({
      name: "storyBody",
      title: "Story",
      type: "array",
      group: "story",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "storyImage",
      title: "Story image",
      type: "image",
      group: "story",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
      ],
    }),
    defineField({
      name: "facts",
      title: "Fact strip",
      description: "e.g. “1967 — Fabrication roots as HH Brothers”.",
      type: "array",
      group: "story",
      of: [
        defineArrayMember({
          type: "object",
          name: "fact",
          fields: [
            defineField({ name: "value", title: "Value", type: "string" }),
            defineField({ name: "label", title: "Label", type: "string" }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),

    defineField({
      name: "milestones",
      title: "Timeline milestones",
      type: "array",
      group: "timeline",
      of: [
        defineArrayMember({
          type: "object",
          name: "milestone",
          fields: [
            defineField({
              name: "year",
              title: "Display year",
              description: "e.g. “1990s”",
              type: "string",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "dateTime",
              title: "Machine year",
              description: "e.g. “1990”, used for the <time> attribute.",
              type: "string",
              validation: (r) => r.required(),
            }),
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
              rows: 3,
              validation: (r) => r.required(),
            }),
            defineField({
              name: "linkLabel",
              title: "Link label (optional)",
              type: "string",
            }),
            defineField({
              name: "linkHref",
              title: "Link URL (optional)",
              type: "url",
            }),
          ],
          preview: { select: { title: "year", subtitle: "title" } },
        }),
      ],
    }),

    defineField({
      name: "values",
      title: "Values",
      type: "array",
      group: "values",
      of: [
        defineArrayMember({
          type: "object",
          name: "value",
          fields: [
            defineField({
              name: "icon",
              title: "Icon",
              type: "string",
              options: { list: [...ICON_NAMES] },
            }),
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
      name: "capabilitiesHeading",
      title: "Heading",
      type: "string",
      group: "capabilities",
    }),
    defineField({
      name: "capabilitiesEyebrow",
      title: "Eyebrow",
      description: "Small label above the heading, e.g. “What we build”.",
      type: "string",
      group: "capabilities",
    }),

    defineField({
      name: "visitHeading",
      title: "Visit strip heading",
      type: "string",
      group: "capabilities",
    }),
    defineField({
      name: "visitText",
      title: "Visit strip text",
      type: "text",
      rows: 2,
      group: "capabilities",
    }),
  ],
  preview: {
    prepare: () => ({ title: "About page" }),
  },
});
