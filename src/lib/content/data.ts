import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readClient } from "@/sanity/client";
import {
  FALLBACK_ABOUT_PAGE,
  FALLBACK_FAQS,
  FALLBACK_HOME_PAGE,
  FALLBACK_PRODUCT_CARDS,
  FALLBACK_SITE_SETTINGS,
  fallbackProductDetail,
} from "./fallback";
import {
  ABOUT_PAGE_QUERY,
  FAQS_BY_PAGE_QUERY,
  FAQS_QUERY,
  HOME_PAGE_QUERY,
  PRODUCT_BY_SLUG_QUERY,
  PRODUCT_SLUGS_QUERY,
  PRODUCTS_QUERY,
  SITE_SETTINGS_QUERY,
} from "./queries";
import type {
  AboutPage,
  Faq,
  HomePage,
  ProductCard,
  ProductDetail,
  SiteSettings,
} from "./types";

/**
 * Site content, cached with Cache Components. Each getter falls back to the content
 * that used to be hardcoded (see fallback.ts) until Sanity has a document and
 * NEXT_PUBLIC_SANITY_PROJECT_ID is configured, so the site never breaks mid-migration.
 * The /api/revalidate webhook purges these tags when an editor publishes in Sanity.
 */
export const SITE_SETTINGS_TAG = "site-settings";
export const HOME_PAGE_TAG = "home-page";
export const ABOUT_PAGE_TAG = "about-page";
export const FAQS_TAG = "faqs";
export const PRODUCTS_TAG = "products";
export const productTag = (slug: string) => `product:${slug}`;

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SITE_SETTINGS_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_SITE_SETTINGS;
  const settings = await readClient.fetch<SiteSettings | null>(
    SITE_SETTINGS_QUERY,
  );
  return settings ?? FALLBACK_SITE_SETTINGS;
}

export async function getHomePage(): Promise<HomePage> {
  "use cache";
  cacheTag(HOME_PAGE_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_HOME_PAGE;
  const home = await readClient.fetch<HomePage | null>(HOME_PAGE_QUERY);
  return home && home.heroSlides.length > 0 ? home : FALLBACK_HOME_PAGE;
}

export async function getAboutPage(): Promise<AboutPage> {
  "use cache";
  cacheTag(ABOUT_PAGE_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_ABOUT_PAGE;
  const about = await readClient.fetch<AboutPage | null>(ABOUT_PAGE_QUERY);
  return about ?? FALLBACK_ABOUT_PAGE;
}

export async function getFaqs(page?: string): Promise<Faq[]> {
  "use cache";
  cacheTag(FAQS_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_FAQS;
  if (page) return readClient.fetch<Faq[]>(FAQS_BY_PAGE_QUERY, { page });
  return readClient.fetch<Faq[]>(FAQS_QUERY);
}

export async function getProductCards(): Promise<ProductCard[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_PRODUCT_CARDS;
  const products = await readClient.fetch<ProductCard[]>(PRODUCTS_QUERY);
  return products.length > 0 ? products : FALLBACK_PRODUCT_CARDS;
}

export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("hours");
  if (!readClient) return FALLBACK_PRODUCT_CARDS.map((p) => p.slug);
  const slugs = await readClient.fetch<string[]>(PRODUCT_SLUGS_QUERY);
  return slugs.length > 0 ? slugs : FALLBACK_PRODUCT_CARDS.map((p) => p.slug);
}

export async function getProductDetail(
  slug: string,
): Promise<ProductDetail | null> {
  "use cache";
  cacheTag(PRODUCTS_TAG, productTag(slug));
  cacheLife("hours");
  if (!readClient) return fallbackProductDetail(slug);
  const product = await readClient.fetch<ProductDetail | null>(
    PRODUCT_BY_SLUG_QUERY,
    { slug },
  );
  return product ?? fallbackProductDetail(slug);
}
