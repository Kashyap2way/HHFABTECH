import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Singleton: logo, contact details and social links shared by the header, footer,
 * schema.org Organization JSON-LD and the contact page. Edited at /studio/site-settings
 * (see structure.ts, which pins this to a single document — no "create new" option).
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "branding", title: "Branding", default: true },
    { name: "contact", title: "Contact" },
    { name: "social", title: "Social links" },
  ],
  fields: [
    defineField({
      name: "logo",
      title: "Logo (dark, for light backgrounds)",
      description: "Used in the header. Transparent PNG/WebP recommended.",
      type: "image",
      group: "branding",
      options: { hotspot: false },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
      ],
    }),
    defineField({
      name: "logoLight",
      title: "Logo (light, for dark backgrounds)",
      description: "Used in the footer.",
      type: "image",
      group: "branding",
      options: { hotspot: false },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
      ],
    }),
    defineField({
      name: "favicon",
      title: "Favicon",
      description: "Square image, at least 512×512.",
      type: "image",
      group: "branding",
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      description: "Short line shown under the logo in the footer.",
      type: "string",
      group: "branding",
    }),

    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
      group: "contact",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      description: "Digits only, with country code, e.g. 919876543210.",
      type: "string",
      group: "contact",
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
      validation: (r) => r.required().email(),
    }),
    defineField({
      name: "address",
      title: "Factory address",
      type: "object",
      group: "contact",
      fields: [
        defineField({
          name: "streetAddress",
          title: "Street address",
          type: "string",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "locality",
          title: "City",
          type: "string",
          initialValue: "Ahmedabad",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "region",
          title: "State",
          type: "string",
          initialValue: "Gujarat",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "postalCode",
          title: "PIN code",
          type: "string",
        }),
        defineField({
          name: "mapUrl",
          title: "Google Maps link",
          type: "url",
        }),
      ],
    }),

    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      group: "social",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: [
                  "Facebook",
                  "Instagram",
                  "LinkedIn",
                  "YouTube",
                  "Twitter / X",
                  "IndiaMART",
                ],
              },
              validation: (r) => r.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (r) => r.required(),
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url" },
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
