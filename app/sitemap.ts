import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { getAllTours } from "@/lib/tours";
import { canonicalUrl } from "@/lib/seo";

const staticPages = ["", "/tours", "/cars", "/blog", "/galeria", "/contacto"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    ...staticPages.map((path) => ({
      url: canonicalUrl(path),
      lastModified: now,
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : path === "/tours" || path === "/blog" ? 0.8 : 0.6,
    })),
    ...getAllTours().map((tour) => ({
      url: canonicalUrl(`/tours/${tour.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...getAllPosts().map((post) => ({
      url: canonicalUrl(`/blog/${post.slug}`),
      lastModified: new Date(post.publishedAt),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];

  // Keep sitemap generation independent from the content API, which may be
  // unavailable or slow during a production build.
  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
