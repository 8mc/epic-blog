export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "Epic Blog",
  description: process.env.NEXT_PUBLIC_SITE_DESCRIPTION ?? "关于技术、设计与创造的独立博客。",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  author: {
    name: "8mc",
    url: "https://github.com/8mc",
  },
  locale: "zh-CN",
  navigation: [
    { href: "/", label: "首页" },
    { href: "/posts", label: "文章" },
    { href: "/about", label: "关于" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

export function absoluteUrl(path: string) {
  const basePath =
    process.env.STATIC_EXPORT === "1" ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(`${basePath}${normalizedPath}`, siteConfig.url).toString();
}
