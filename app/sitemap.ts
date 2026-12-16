import type { MetadataRoute } from "next";
import { listPosts } from "@/lib/api/posts";
import { apiPostSlug, getAllPosts } from "@/lib/blog";
import { listTours } from "@/lib/api/tours";
import { getAllTours } from "@/lib/tours";
import { toCardTour } from "@/lib/tour-adapters";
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

  // Add content published from the admin panel when the API is available.
  try {
    const posts = await listPosts();
    entries.push(...posts.filter((post) => post.published).map((post) => ({
      url: canonicalUrl(`/blog/${apiPostSlug(post)}`),
      lastModified: new Date(post.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })));
  } catch {
    // Keep the public sitemap useful when the content API is temporarily down.
  }

  try {
    const tours = await listTours();
    entries.push(...tours.filter((tour) => tour.active).map((tour) => ({
      url: canonicalUrl(`/tours/${toCardTour(tour).slug}`),
      lastModified: new Date(tour.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })));
  } catch {
    // Static tours remain listed if the API is unavailable.
  }

  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
