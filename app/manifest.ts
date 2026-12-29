import type { MetadataRoute } from "next";
import { demoRoutes, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath =
    process.env.STATIC_EXPORT === "1" ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";

  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: `${basePath}/`,
    display: "standalone",
    background_color: "#f7f7f2",
    theme_color: "#315c46",
    lang: "zh-CN",
    icons: [{ src: `${basePath}/icon.svg`, sizes: "any", type: "image/svg+xml" }],
    shortcuts: [
      {
        name: "在线演示",
        url: `${basePath}${demoRoutes.home}`,
      },
      {
        name: "全部文章",
        url: `${basePath}${demoRoutes.posts}`,
      },
    ],
  };
}
