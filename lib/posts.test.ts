import { describe, expect, it } from "vitest";
import {
  getAllPosts,
  getAllTags,
  getAdjacentPosts,
  getFeaturedPost,
  getPostBySlug,
} from "@/lib/posts";

describe("content posts", () => {
  it("returns published posts sorted by date descending", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((post) => !post.draft)).toBe(true);
    expect(posts.map((post) => post.date)).toEqual(
      [...posts.map((post) => post.date)].sort().reverse(),
    );
    expect(posts[0].slug).toMatch(/^evolution-\d{4}-\d{2}-\d{2}-\d{2}$/);
  });

  it("exposes structured reading metadata", () => {
    const post = getPostBySlug("hello-epic-blog");
    expect(post).toBeDefined();
    expect(post?.title).toContain("Epic Blog");
    expect(post?.tags).toContain("公告");
    expect(post?.cover).toBe("/covers/orbit.svg");
    expect(post?.readingTime).toMatch(/分钟阅读/);
    expect(post?.wordCount).toBeGreaterThan(0);
  });

  it("returns undefined for unknown slugs", () => {
    expect(getPostBySlug("does-not-exist")).toBeUndefined();
    expect(getAdjacentPosts("does-not-exist")).toEqual({});
  });

  it("selects the featured post and falls back to the latest post", () => {
    expect(getFeaturedPost()?.featured).toBe(true);
  });

  it("collects unique sorted tags", () => {
    const tags = getAllTags();
    expect(tags).toEqual(Array.from(new Set(tags)));
    expect(tags).toContain("架构");
    expect([...tags].sort((a, b) => a.localeCompare(b, "zh-CN"))).toEqual(tags);
  });

  it("resolves adjacent posts in chronological reading order", () => {
    const posts = getAllPosts();
    const index = posts.findIndex((post) => post.slug === "designing-for-reading");
    const { previous, next } = getAdjacentPosts("designing-for-reading");
    expect(previous?.slug).toBe(posts[index - 1]?.slug);
    expect(next?.slug).toBe(posts[index + 1]?.slug);
    expect(next?.slug).toBe("building-with-nextjs");
  });
});
