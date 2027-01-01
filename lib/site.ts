const demoBasePath = "/demo";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "Epic Blog",
  tagline: "为长期写作而生的现代博客系统",
  description:
    "Epic Blog 是一个基于 Next.js、TypeScript、MDX 与 Tailwind CSS 的现代博客系统，兼顾 Node.js / Docker 与 GitHub Pages 双模式部署。",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  repository: {
    url: "https://github.com/8mc/epic-blog",
    label: "GitHub",
  },
  author: {
    name: "8mc",
    url: "https://github.com/8mc",
  },
  locale: "zh-CN",
  demo: {
    basePath: demoBasePath,
    name: "Epic Blog 演示博客",
    description:
      process.env.NEXT_PUBLIC_BLOG_DESCRIPTION ??
      process.env.NEXT_PUBLIC_SITE_DESCRIPTION ??
      "关于技术、设计与创造的独立博客。",
  },
  navigation: [
    { href: demoBasePath, label: "首页" },
    { href: `${demoBasePath}/posts`, label: "文章" },
    { href: `${demoBasePath}/about`, label: "关于" },
  ],
} as const;

/** 演示博客（/demo）内部路由，统一在此构造，避免链接前缀散落各处。 */
export const demoRoutes = {
  home: demoBasePath,
  posts: `${demoBasePath}/posts`,
  about: `${demoBasePath}/about`,
  post: (slug: string) => `${demoBasePath}/posts/${slug}`,
  tag: (tag: string) => `${demoBasePath}/posts?tag=${encodeURIComponent(tag)}`,
};

export type SiteConfig = typeof siteConfig;

export function absoluteUrl(path: string) {
  const basePath =
    process.env.STATIC_EXPORT === "1" ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(`${basePath}${normalizedPath}`, siteConfig.url).toString();
}

/**
 * 页面路径：静态导出遵循 trailingSlash 并拼接 basePath，Node 模式保持无结尾斜杠。
 * canonical、Open Graph、JSON-LD、RSS、Sitemap 与 Manifest 均以此为准。
 */
export function pagePath(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const staticExport = process.env.STATIC_EXPORT === "1";
  const basePath = staticExport ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";
  const pathname = staticExport
    ? normalized.endsWith("/")
      ? normalized
      : `${normalized}/`
    : normalized.length > 1
      ? normalized.replace(/\/+$/, "")
      : normalized;
  return `${basePath}${pathname}`;
}

/** 页面绝对 URL，用于 canonical、Open Graph、JSON-LD、RSS 与 Sitemap。 */
export function pageUrl(path: string) {
  return new URL(pagePath(path), siteConfig.url).toString();
}

/**
 * RSS 自动发现元数据。Next.js 会按层级浅合并 `alternates`，
 * 子页面只声明 `canonical` 会覆盖父布局的 `types`，因此各页面需要显式带上。
 */
export const rssAlternates = {
  types: { "application/rss+xml": absoluteUrl("/feed.xml") },
};

/**
 * next/image 在静态导出（unoptimized）时不会自动拼接 basePath，
 * 内容中的站内图片路径需要显式补上前缀，否则 GitHub Pages 子路径下会 404。
 */
export function assetPath(src: string) {
  if (!src.startsWith("/")) return src;
  const basePath =
    process.env.STATIC_EXPORT === "1" ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";
  return `${basePath}${src}`;
}
