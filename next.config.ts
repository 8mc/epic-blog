import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = staticExport ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "/epic-blog") : "";

const nextConfig: NextConfig = {
  output: staticExport ? "export" : "standalone",
  basePath,
  trailingSlash: staticExport,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  experimental: {
    mdxRs: true,
  },
  images: {
    unoptimized: staticExport,
    formats: staticExport ? [] : ["image/avif", "image/webp"],
  },
  ...(staticExport
    ? {}
    : {
        async redirects() {
          return [{ source: "/rss.xml", destination: "/feed.xml", permanent: true }];
        },
      }),
};

export default nextConfig;
