import { afterEach, describe, expect, it, vi } from "vitest";

const originalStaticExport = process.env.STATIC_EXPORT;
const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

async function loadSeo() {
  vi.resetModules();
  const [{ default: sitemap }, { GET }] = await Promise.all([
    import("@/app/sitemap"),
    import("@/app/feed.xml/route"),
  ]);
  return { sitemap: sitemap(), feed: await GET().text() };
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
    const { sitemap, feed } = await loadSeo();

    const postUrl = "https://example.com/demo/posts/evolution-2026-12-29-04";
    expect(sitemap.some((entry) => entry.url === postUrl)).toBe(true);
    expect(feed).toContain(`<link>${postUrl}</link>`);
    expect(feed).toContain(`<guid isPermaLink="true">${postUrl}</guid>`);
    expect(feed).toContain('<atom:link href="https://example.com/feed.xml"');
  });

  it("uses base path and trailing slashes in GitHub Pages static mode", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    process.env.NEXT_PUBLIC_SITE_URL = "https://8mc.github.io/epic-blog";
    const { sitemap, feed } = await loadSeo();

    const postUrl = "https://8mc.github.io/epic-blog/demo/posts/evolution-2026-12-29-04/";
    expect(sitemap.some((entry) => entry.url === postUrl)).toBe(true);
    expect(sitemap.some((entry) => entry.url === "https://8mc.github.io/epic-blog/demo/")).toBe(
      true,
    );
    expect(feed).toContain(`<link>${postUrl}</link>`);
    expect(feed).toContain(`<guid isPermaLink="true">${postUrl}</guid>`);
    expect(feed).toContain(
      '<atom:link href="https://8mc.github.io/epic-blog/feed.xml"',
    );
  });
});
