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

  it("keeps navigation and author configuration stable", async () => {
    const { siteConfig } = await loadSite();
    expect(siteConfig.navigation.map((item) => item.href)).toEqual(["/", "/posts", "/about"]);
    expect(siteConfig.author.url).toBe("https://github.com/8mc");
  });
});
