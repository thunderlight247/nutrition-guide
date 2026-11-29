import type { MetadataRoute } from "next";
import { client } from "@/sanity/client";
import { postsSitemapQuery } from "@/sanity/queries";

// Revalidate every hour so Googlebot gets instant cached XML
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://nutritionguide.xyz";

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  try {
    const posts = await client.fetch(postsSitemapQuery);

    if (Array.isArray(posts) && posts.length > 0) {
      const blogPages: MetadataRoute.Sitemap = posts
        .filter((post) => Boolean(post?.slug))
        .map((post: { slug: string; publishedAt?: string }) => ({
          url: `${baseUrl}/blog/${post.slug}`,
          ...(post.publishedAt && { lastModified: new Date(post.publishedAt) }),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        }));

      return [...staticPages, ...blogPages];
    }
  } catch (error) {
    console.error("Sitemap Sanity fetch error (falling back to static pages):", error);
  }

  return staticPages;
}
