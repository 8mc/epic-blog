import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { demoRoutes, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

const pageRoutes = [
  { path: "/", priority: 1 },
  { path: `${demoRoutes.home}/`, priority: 0.8 },
  { path: `${demoRoutes.posts}/`, priority: 0.8 },
  { path: `${demoRoutes.about}/`, priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const siteRoutes = pageRoutes.map(({ path, priority }) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority,
  }));

  const postRoutes = getAllPosts().map((post) => ({
    url: `${siteConfig.url}${demoRoutes.post(post.slug)}/`,
    lastModified: new Date(`${post.updated ?? post.date}T00:00:00+08:00`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...siteRoutes, ...postRoutes];
}
