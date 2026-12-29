import { afterEach, describe, expect, it, vi } from "vitest";

const originalStaticExport = process.env.STATIC_EXPORT;
const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

async function loadSite() {
  vi.resetModules();
  return import("@/lib/site");
}

afterEach(() => {
  if (originalStaticExport === undefined) delete process.env.STATIC_EXPORT;
  else process.env.STATIC_EXPORT = originalStaticExport;
  if (originalBasePath === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;
  else process.env.NEXT_PUBLIC_BASE_PATH = originalBasePath;
  if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
});

describe("site URLs", () => {
  it("builds absolute URLs without a base path in server mode", async () => {
    process.env.STATIC_EXPORT = "0";
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const { absoluteUrl } = await loadSite();
    expect(absoluteUrl("/feed.xml")).toBe("https://example.com/feed.xml");
    expect(absoluteUrl("posts/hello")).toBe("https://example.com/posts/hello");
  });

  it("prefixes the base path in static export mode without doubling it", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    process.env.NEXT_PUBLIC_SITE_URL = "https://8mc.github.io/epic-blog";
    const { absoluteUrl } = await loadSite();
    expect(absoluteUrl("/feed.xml")).toBe("https://8mc.github.io/epic-blog/feed.xml");
    expect(absoluteUrl("/covers/orbit.svg")).toBe(
      "https://8mc.github.io/epic-blog/covers/orbit.svg",
    );
  });

  it("uses base path when site URL points to a domain root", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const { absoluteUrl } = await loadSite();
    expect(absoluteUrl("/feed.xml")).toBe("https://example.com/epic-blog/feed.xml");
  });
});

describe("page URLs", () => {
  it("omits trailing slashes in server mode", async () => {
    process.env.STATIC_EXPORT = "0";
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    const { pagePath, pageUrl } = await loadSite();
    expect(pagePath("/demo/posts/hello/")).toBe("/demo/posts/hello");
    expect(pagePath("/")).toBe("/");
    expect(pageUrl("/demo/posts/hello")).toBe("https://example.com/demo/posts/hello");
  });

  it("applies base path and trailing slashes in static export mode", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    process.env.NEXT_PUBLIC_SITE_URL = "https://8mc.github.io/epic-blog";
    const { pagePath, pageUrl } = await loadSite();
    expect(pagePath("/")).toBe("/epic-blog/");
    expect(pagePath("/demo")).toBe("/epic-blog/demo/");
    expect(pagePath("/demo/posts/hello/")).toBe("/epic-blog/demo/posts/hello/");
    expect(pageUrl("/demo/posts/hello")).toBe(
      "https://8mc.github.io/epic-blog/demo/posts/hello/",
    );
  });
});

describe("content asset paths", () => {
  it("leaves assets untouched in server mode", async () => {
    process.env.STATIC_EXPORT = "0";
    const { assetPath } = await loadSite();
    expect(assetPath("/covers/orbit.svg")).toBe("/covers/orbit.svg");
    expect(assetPath("https://example.com/cover.png")).toBe("https://example.com/cover.png");
  });

  it("prefixes root-relative assets with the base path in static export mode", async () => {
    process.env.STATIC_EXPORT = "1";
    process.env.NEXT_PUBLIC_BASE_PATH = "/epic-blog";
    const { assetPath } = await loadSite();
    expect(assetPath("/covers/orbit.svg")).toBe("/epic-blog/covers/orbit.svg");
    expect(assetPath("https://example.com/cover.png")).toBe("https://example.com/cover.png");
  });
});

describe("demo blog routes", () => {
  it("keeps every demo route under /demo", async () => {
    process.env.STATIC_EXPORT = "0";
    const { demoRoutes } = await loadSite();
    expect(demoRoutes.home).toBe("/demo");
    expect(demoRoutes.posts).toBe("/demo/posts");
    expect(demoRoutes.about).toBe("/demo/about");
    expect(demoRoutes.post("hello-epic-blog")).toBe("/demo/posts/hello-epic-blog");
    expect(demoRoutes.tag("设计")).toBe("/demo/posts?tag=%E8%AE%BE%E8%AE%A1");
  });

  it("keeps navigation and author configuration stable", async () => {
    process.env.STATIC_EXPORT = "0";
    const { siteConfig } = await loadSite();
    expect(siteConfig.navigation.map((item) => item.href)).toEqual([
      "/demo",
      "/demo/posts",
      "/demo/about",
    ]);
    expect(siteConfig.author.url).toBe("https://github.com/8mc");
  });
});
