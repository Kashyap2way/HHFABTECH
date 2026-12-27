import type { SchemaTypeDefinition } from "sanity";
import { aboutPage } from "./aboutPage";
import { author } from "./author";
import { blockContent } from "./blockContent";
import { category } from "./category";
import { faq } from "./faq";
import { homePage } from "./homePage";
import { inquiry } from "./inquiry";
import { jobApplication } from "./jobApplication";
import { jobPosting } from "./jobPosting";
import { post } from "./post";
import { product } from "./product";
import { siteSettings } from "./siteSettings";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Singletons
  siteSettings,
  homePage,
  aboutPage,
  // Catalogue
  product,
  faq,
  // Blog
  post,
  author,
  category,
  blockContent,
  // Forms / careers
  inquiry,
  jobPosting,
  jobApplication,
];

/** Document types with exactly one instance — the Studio structure pins these. */
export const SINGLETON_TYPES = new Set(["siteSettings", "homePage", "aboutPage"]);
