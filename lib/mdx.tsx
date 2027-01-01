import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Callout } from "@/components/callout";

export type HrefKind = "hash" | "internal" | "external" | "contact" | "plain" | "unsafe";

const UNSAFE_PROTOCOL = /^(?:javascript|data|vbscript|file):/i;
const URI_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * 区分 MDX 链接的语义：页内锚点（如标题自动链接）、站内路由、外链与联系链接。
 * 此前仅按「是否以 / 开头」判断，导致 `#heading` 与 `mailto:` 被当成外链在新窗口打开。
 */
export function classifyHref(rawHref?: string): { kind: HrefKind; href: string } {
  const href = (rawHref ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!href || UNSAFE_PROTOCOL.test(href)) return { kind: "unsafe", href: "" };
  if (href.startsWith("#")) return { kind: "hash", href };
  if (href.startsWith("/") && !href.startsWith("//")) return { kind: "internal", href };
  if (/^(?:mailto|tel):/i.test(href)) return { kind: "contact", href };
  if (/^https?:\/\//i.test(href) || href.startsWith("//")) {
    return { kind: "external", href };
  }
  if (URI_SCHEME.test(href)) return { kind: "unsafe", href: "" };
  return { kind: "plain", href };
}

export function createMDXComponents(components: MDXComponents): MDXComponents {
  return {
    a: ({ href, children, ...props }) => {
      const { kind, href: safeHref } = classifyHref(href);

      if (kind === "unsafe") return <span>{children}</span>;
      if (kind === "internal") {
        return (
          <Link {...props} href={safeHref}>
            {children}
          </Link>
        );
      }
      if (kind === "external") {
        return (
          <a {...props} href={safeHref} target="_blank" rel="noopener noreferrer">
            {children}
            <span className="sr-only">（在新窗口打开）</span>
          </a>
        );
      }
      return (
        <a {...props} href={safeHref}>
          {children}
        </a>
      );
    },
    Callout,
    ...components,
  };
}
