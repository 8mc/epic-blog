import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { PostsExplorer } from "@/components/posts-explorer";
import type { Post } from "@/lib/posts";

const posts: Post[] = [
  {
    slug: "engineering",
    title: "Next.js 构建实践",
    summary: "静态导出与性能优化",
    date: "2026-12-29",
    tags: ["工程"],
    featured: false,
    draft: false,
    content: "",
    readingTime: "1 分钟阅读",
    wordCount: 10,
  },
  {
    slug: "design",
    title: "为阅读而设计",
    summary: "排版与留白",
    date: "2026-12-20",
    tags: ["设计"],
    featured: false,
    draft: false,
    content: "",
    readingTime: "1 分钟阅读",
    wordCount: 10,
  },
  {
    slug: "writing",
    title: "长期写作笔记",
    summary: "如何保持输出",
    date: "2026-12-10",
    tags: ["写作"],
    featured: false,
    draft: false,
    content: "",
    readingTime: "1 分钟阅读",
    wordCount: 10,
  },
];
const tags = ["工程", "设计", "写作"];

describe("PostsExplorer", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/demo/posts");
  });

  it("exposes accessible tag group and result status", () => {
    render(<PostsExplorer posts={posts} tags={tags} />);

    expect(screen.getByRole("group", { name: "标签筛选" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "全部" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("searchbox", { name: "搜索文章" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("显示全部 3 篇文章");
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("filters by tag, announces results and keeps the tag in the URL", () => {
    render(<PostsExplorer posts={posts} tags={tags} />);

    fireEvent.click(screen.getByRole("button", { name: "工程" }));

    expect(screen.getByRole("button", { name: "工程" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "全部" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("筛选出 1 / 3 篇文章");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("Next.js 构建实践")).toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("tag")).toBe("工程");
  });

  it("filters by keyword, syncs q to the URL and clears it", () => {
    render(<PostsExplorer posts={posts} tags={tags} />);
    const input = screen.getByRole("searchbox", { name: "搜索文章" });

    fireEvent.change(input, { target: { value: "排版" } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("为阅读而设计")).toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("q")).toBe("排版");

    fireEvent.click(screen.getByRole("button", { name: "清空搜索" }));
    expect(input).toHaveValue("");
    expect(window.location.search).toBe("");
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("restores tag and query from URL and follows history navigation", () => {
    window.history.replaceState(
      null,
      "",
      "/demo/posts?tag=%E8%AE%BE%E8%AE%A1&q=%E6%8E%92%E7%89%88",
    );
    render(<PostsExplorer posts={posts} tags={tags} />);

    expect(screen.getByRole("button", { name: "设计" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("searchbox", { name: "搜索文章" })).toHaveValue("排版");
    expect(screen.getAllByRole("article")).toHaveLength(1);

    window.history.replaceState(null, "", "/demo/posts?tag=%E5%B7%A5%E7%A8%8B");
    fireEvent.popState(window);
    expect(screen.getByRole("button", { name: "工程" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("searchbox", { name: "搜索文章" })).toHaveValue("");
    expect(screen.getByText("Next.js 构建实践")).toBeInTheDocument();
  });

  it("ignores unknown tags and renders an empty state for unmatched queries", () => {
    window.history.replaceState(null, "", "/demo/posts?tag=unknown");
    render(<PostsExplorer posts={posts} tags={tags} />);

    expect(screen.getByRole("button", { name: "全部" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("article")).toHaveLength(3);

    fireEvent.change(screen.getByRole("searchbox", { name: "搜索文章" }), {
      target: { value: "不存在的关键词xyz" },
    });
    expect(screen.getByText("没有找到匹配的文章")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("筛选出 0 / 3 篇文章");
  });
});
