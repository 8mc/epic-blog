import type { Metadata } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

const originalStaticExport = process.env.STATIC_EXPORT;
const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

async function loadSeo() {
  vi.resetModules();
  const [
    { default: sitemap },
    { GET },
    { metadata: rootMetadata },
    { metadata: demoMetadata },
    { metadata: demoHomeMetadata },
    { metadata: demoPostsMetadata },
    { metadata: demoAboutMetadata },
    { generateMetadata: generatePostMetadata },
  ] = await Promise.all([
    import("@/app/sitemap"),
    import("@/app/feed.xml/route"),
    import("@/app/layout"),
    import("@/app/demo/layout"),
    import("@/app/demo/page"),
    import("@/app/demo/posts/page"),
    import("@/app/demo/about/page"),
    import("@/app/demo/posts/[slug]/page"),
  ]);
  const postMetadata = await generatePostMetadata({
    params: Promise.resolve({ slug: "evolution-2026-12-29-04" }),
  });
  const rssOf = (metadata?: Metadata | null) =>
    String(metadata?.alternates?.types?.["application/rss+xml"] ?? "");
  return {
    sitemap: sitemap(),
    feed: await GET().text(),
    rssLinks: [
      rssOf(rootMetadata),
      rssOf(demoMetadata),
      rssOf(demoHomeMetadata),
      rssOf(demoPostsMetadata),
      rssOf(demoAboutMetadata),
      rssOf(postMetadata),
    ],
  };
}

afterEach(() => {
  if (originalStaticExport === undefined) delete process.env.STATIC_EXPORT;
  else process.env.STATIC_EXPORT = originalStaticExport;
  if (originalBasePath === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;
  else process.env.NEXT_PUBLIC_BASE_PATH = originalBasePath;
  if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
});

describe("sitemap and RSS URL consistency", () => {
  it("uses slash-free URLs in server mode", async () => {
    process.env.STATIC_EXPORT = "0";
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const { sitemap, feed, rssLinks } = await loadSeo();

    const postUrl = "https://example.com/demo/posts/evolution-2026-12-29-04";
    expect(sitemap.some((entry) => entry.url === postUrl)).toBe(true);
    expect(feed).toContain(`<link>${postUrl}</link>`);
    expect(feed).toContain(`<guid isPermaLink="true">${postUrl}</guid>`);
    expect(feed).toContain('<atom:link href="https://example.com/feed.xml"');
    expect(rssLinks).toEqual(Array(6).fill("https://example.com/feed.xml"));
  });

  it("uses base path and trailing slashes in GitHub Pages static mode", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    process.env.NEXT_PUBLIC_SITE_URL = "https://8mc.github.io/epic-blog";
    const { sitemap, feed, rssLinks } = await loadSeo();

    const postUrl = "https://8mc.github.io/epic-blog/demo/posts/evolution-2026-12-29-04/";
    expect(sitemap.some((entry) => entry.url === postUrl)).toBe(true);
    expect(sitemap.some((entry) => entry.url === "https://8mc.github.io/epic-blog/demo/")).toBe(
      true,
    );
    expect(feed).toContain(`<link>${postUrl}</link>`);
    expect(feed).toContain(`<guid isPermaLink="true">${postUrl}</guid>`);
    expect(feed).toContain('<atom:link href="https://8mc.github.io/epic-blog/feed.xml"');
    expect(rssLinks).toEqual(Array(6).fill("https://8mc.github.io/epic-blog/feed.xml"));
  });
});
