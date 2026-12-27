"use client";

/**
 * Sanity Studio, embedded in the site at /studio (src/app/studio/[[...tool]]/page.tsx).
 * Editors sign in with their Sanity account; add the site origin under
 * sanity.io/manage → API → CORS origins (with credentials) for each environment.
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, SINGLETON_TYPES } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

/** Documents created only by website forms, never from the Studio "+" menu. */
const FORM_TYPES = new Set(["jobApplication", "inquiry"]);
/** Singletons (site settings, home page, about page) hide "Create" / "Duplicate" too. */
const NO_CREATE_TYPES = new Set([...FORM_TYPES, ...SINGLETON_TYPES]);

export default defineConfig({
  name: "hhfabtech",
  title: "HH FABTECH",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Applications/inquiries are only created by the website; singletons have exactly
    // one instance. Neither should appear in the "+" menu.
    templates: (prev) => prev.filter((t) => !NO_CREATE_TYPES.has(t.schemaType)),
  },
  document: {
    // Hide "Duplicate" for applications/inquiries, and "Duplicate" + "Delete" for
    // singletons (there's always exactly one site settings / home page / about page).
    actions: (prev, ctx) =>
      FORM_TYPES.has(ctx.schemaType)
        ? prev.filter((a) => a.action !== "duplicate")
        : SINGLETON_TYPES.has(ctx.schemaType)
          ? prev.filter((a) => !["duplicate", "delete"].includes(a.action ?? ""))
          : prev,
    newDocumentOptions: (prev) =>
      prev.filter((item) => !NO_CREATE_TYPES.has(item.templateId)),
  },
  plugins: [
    structureTool({ structure }),
    // GROQ playground for admins. Pinned to the same API version as the site.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
