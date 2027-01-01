import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { classifyHref, createMDXComponents } from "@/lib/mdx";

const Anchor = createMDXComponents({}).a as React.ComponentType<
  React.ComponentPropsWithoutRef<"a">
>;

function renderLink(href: string, label = "示例链接") {
  return render(<Anchor href={href}>{label}</Anchor>);
}

describe("classifyHref", () => {
  it("distinguishes hash, internal, external, contact and unsafe links", () => {
    expect(classifyHref("#section-1")).toEqual({ kind: "hash", href: "#section-1" });
    expect(classifyHref("/demo/posts")).toEqual({ kind: "internal", href: "/demo/posts" });
    expect(classifyHref("https://example.com")).toEqual({
      kind: "external",
      href: "https://example.com",
    });
    expect(classifyHref("//example.com")).toEqual({ kind: "external", href: "//example.com" });
    expect(classifyHref("mailto:hi@example.com")).toEqual({
      kind: "contact",
      href: "mailto:hi@example.com",
    });
    expect(classifyHref("tel:+8613800138000")).toEqual({
      kind: "contact",
      href: "tel:+8613800138000",
    });
    expect(classifyHref("docs/guide")).toEqual({ kind: "plain", href: "docs/guide" });
    expect(classifyHref("javascript:alert(1)")).toEqual({ kind: "unsafe", href: "" });
    expect(classifyHref("  JaVaScRiPt:alert(1)  ")).toEqual({ kind: "unsafe", href: "" });
    expect(classifyHref("data:text/html,<script>")).toEqual({ kind: "unsafe", href: "" });
    expect(classifyHref(undefined)).toEqual({ kind: "unsafe", href: "" });
  });
});

describe("MDX anchor component", () => {
  it("keeps heading anchors on the same page without opening a new tab", () => {
    renderLink("#2027-01-02-0231-cst--主题", "章节标题");
    const link = screen.getByRole("link", { name: "章节标题" });

    expect(link).toHaveAttribute("href", "#2027-01-02-0231-cst--主题");
    expect(link).not.toHaveAttribute("target");
    expect(link.textContent).toBe("章节标题");
  });

  it("keeps internal links as client-side links", () => {
    renderLink("/demo/posts", "全部文章");
    const link = screen.getByRole("link", { name: "全部文章" });

    expect(link).toHaveAttribute("href", "/demo/posts");
    expect(link).not.toHaveAttribute("target");
  });

  it("opens external links safely and announces the new window to screen readers", () => {
    renderLink("https://example.com/guide", "外部指南");
    const link = screen.getByRole("link", { name: "外部指南（在新窗口打开）" });

    expect(link).toHaveAttribute("href", "https://example.com/guide");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not allow custom props to weaken external link rel", () => {
    render(
      <Anchor href="https://example.com" rel="opener" target="_self">
        外部链接
      </Anchor>,
    );
    const link = screen.getByRole("link", { name: "外部链接（在新窗口打开）" });

    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("does not open mailto or tel links in a new tab", () => {
    renderLink("mailto:hi@example.com", "发送邮件");
    expect(screen.getByRole("link", { name: "发送邮件" })).not.toHaveAttribute("target");
  });

  it("renders unsafe protocols as plain text without an href", () => {
    const { container } = renderLink("javascript:alert(1)", "危险链接");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.textContent).toBe("危险链接");
  });
});
