import { describe, expect, it } from "vitest";
import { formatDate, slugify, truncate } from "@/lib/utils";

describe("utils", () => {
  it("formats an ISO date for Chinese readers", () => {
    expect(formatDate("2026-12-29")).toBe("2026年12月29日");
  });

  it("creates URL-friendly slugs", () => {
    expect(slugify("Hello, Epic Blog!")).toBe("hello-epic-blog");
    expect(slugify("你好 世界")).toBe("你好-世界");
  });

  it("truncates long text without breaking the limit", () => {
    expect(truncate("short", 10)).toBe("short");
    expect(truncate("a very long sentence", 8)).toBe("a very l…");
  });
});
