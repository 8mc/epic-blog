import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalCwd = process.cwd();
let tempRoot: string;
let postsDir: string;
let posts: typeof import("@/lib/posts");
let mtime = Date.parse("2026-12-30T00:00:00Z");

function writePost(slug: string, frontmatter: Record<string, unknown>, body = "正文内容") {
  const lines = [
    "---",
    ...Object.entries(frontmatter).map(([key, value]) => `${key}: ${JSON.stringify(value)}`),
    "---",
    "",
    body,
    "",
  ];
  const target = path.join(postsDir, `${slug}.mdx`);
  fs.writeFileSync(target, lines.join("\n"), "utf8");
  mtime += 1000;
  fs.utimesSync(target, new Date(mtime), new Date(mtime));
}

describe("content cache", () => {
  beforeEach(async () => {
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "epic-blog-posts-"));
    postsDir = path.join(tempRoot, "content", "posts");
    fs.mkdirSync(postsDir, { recursive: true });
    process.chdir(tempRoot);
    writePost("alpha", {
      title: "Alpha",
      summary: "摘要",
      date: "2026-12-30",
      tags: ["工程"],
    });
    vi.resetModules();
    posts = await import("@/lib/posts");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.chdir(originalCwd);
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it("reads MDX files once until the directory signature changes", () => {
    const readSpy = vi.spyOn(fs, "readFileSync");
    const mdxReads = () =>
      readSpy.mock.calls.filter(([target]) => String(target).endsWith(".mdx")).length;

    expect(posts.getAllPosts()).toHaveLength(1);
    const firstPass = mdxReads();
    expect(firstPass).toBe(1);

    posts.getAllPosts();
    posts.getAllPosts({ includeDrafts: true });
    posts.getAllTags();
    posts.getAdjacentPosts("alpha");
    posts.getPostBySlug("alpha");
    expect(mdxReads()).toBe(firstPass);
  });

  it("invalidates on edits, additions and removals", () => {
    expect(posts.getPostBySlug("alpha")?.title).toBe("Alpha");

    writePost("alpha", {
      title: "Alpha 修订",
      summary: "摘要",
      date: "2026-12-30",
      tags: ["设计"],
    });
    expect(posts.getPostBySlug("alpha")?.title).toBe("Alpha 修订");
    expect(posts.getAllTags()).toContain("设计");

    writePost("beta", {
      title: "Beta",
      summary: "草稿",
      date: "2026-12-31",
      tags: ["工程"],
      draft: true,
    });
    expect(posts.getAllPosts().map((post) => post.slug)).toEqual(["alpha"]);
    expect(posts.getAllPosts({ includeDrafts: true }).map((post) => post.slug)).toContain("beta");

    fs.unlinkSync(path.join(postsDir, "beta.mdx"));
    expect(posts.getPostBySlug("beta")).toBeUndefined();
  });

  it("only resolves slugs from the posts directory", () => {
    expect(posts.getPostBySlug("../package")).toBeUndefined();
    expect(posts.getPostBySlug("alpha")).toBeDefined();
  });
});
