import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CommandMenu, type SearchPost } from "@/components/command-menu";
import { SiteHeader } from "@/components/site-header";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/",
}));

const posts: SearchPost[] = [
  {
    slug: "nextjs",
    title: "Next.js 构建实践",
    summary: "静态导出与性能优化",
    tags: ["工程"],
    date: "2026-12-29",
  },
  {
    slug: "reading",
    title: "为阅读而设计",
    summary: "排版与留白",
    tags: ["设计"],
    date: "2026-12-20",
  },
  {
    slug: "writing",
    title: "长期写作笔记",
    summary: "如何保持输出",
    tags: ["写作"],
    date: "2026-12-10",
  },
];

describe("CommandMenu", () => {
  beforeEach(() => {
    push.mockClear();
    document.body.style.overflow = "";
  });

  it("exposes combobox/listbox semantics and focuses the search input", async () => {
    render(<CommandMenu onClose={vi.fn()} posts={posts} />);

    const input = screen.getByRole("combobox", { name: "搜索关键词" });
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "搜索文章" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("listbox", { name: "搜索结果" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await waitFor(() => expect(input).toHaveFocus());
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("filters posts by keyword and renders an empty state", () => {
    render(<CommandMenu onClose={vi.fn()} posts={posts} />);
    const input = screen.getByRole("combobox", { name: "搜索关键词" });

    fireEvent.change(input, { target: { value: "排版" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("为阅读而设计")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-expanded", "true");

    fireEvent.change(input, { target: { value: "不存在的关键词xyz" } });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByText("没有找到相关文章。")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-activedescendant");
  });

  it("navigates options with keyboard and opens the active post on Enter", () => {
    render(<CommandMenu onClose={vi.fn()} posts={posts} />);
    const input = screen.getByRole("combobox", { name: "搜索关键词" });
    const options = screen.getAllByRole("option");

    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0].id);

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(options[2]).toHaveAttribute("aria-selected", "true");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[2].id);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "End" });
    expect(options[2]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "Home" });
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/demo/posts/reading");
  });

  it("closes on Escape even when focus is outside the input", () => {
    const onClose = vi.fn();
    render(<CommandMenu onClose={onClose} posts={posts} />);

    const option = screen.getAllByRole("option")[1];
    option.focus();
    fireEvent.keyDown(option, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("traps Tab focus inside the dialog", () => {
    render(<CommandMenu onClose={vi.fn()} posts={posts} />);
    const dialog = screen.getByRole("dialog", { name: "搜索文章" });
    const input = screen.getByRole("combobox", { name: "搜索关键词" });
    const options = screen.getAllByRole("option");
    const last = options[options.length - 1];

    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(input).toHaveFocus();

    input.focus();
    fireEvent.keyDown(input, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();

    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    fireEvent.keyDown(outside, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    outside.remove();
  });

  it("restores focus and body scroll when closed", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(<CommandMenu onClose={vi.fn()} posts={posts} />);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    expect(document.body.style.overflow).toBe("hidden");

    rerender(<div />);
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
    trigger.remove();
  });

  it("toggles the command menu with Ctrl+K", async () => {
    render(<SiteHeader posts={posts} />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "搜索文章" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog", { name: "搜索文章" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "搜索文章" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "搜索文章" })).toBeInTheDocument(),
    );
  });
});
