import { ArrowUpRight, GitBranch, Rss } from "lucide-react";
import Link from "next/link";
import { demoRoutes, siteConfig } from "@/lib/site";

const columns = [
  {
    title: "项目",
    links: [
      { label: "GitHub 仓库", href: siteConfig.repository.url },
      { label: "进化记录", href: `${siteConfig.repository.url}/blob/main/EVOLUTION.md` },
      { label: "更新日志 · Issues", href: `${siteConfig.repository.url}/issues` },
    ],
  },
  {
    title: "演示博客",
    links: [
      { label: "博客首页", href: demoRoutes.home },
      { label: "全部文章", href: demoRoutes.posts },
      { label: "关于作者", href: demoRoutes.about },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-base font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              E
            </span>
            {siteConfig.name}
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            {siteConfig.description}
          </p>
          <p className="mt-6 text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.author.name}. 以{" "}
            <a
              href={`${siteConfig.repository.url}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              MIT
            </a>{" "}
            协议开源。
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                    {link.href.startsWith("http") && <ArrowUpRight className="h-3 w-3" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-muted-foreground sm:px-8">
          <span className="font-mono">Next.js · TypeScript · MDX · Tailwind CSS</span>
          <div className="flex items-center gap-4">
            <a
              href={siteConfig.repository.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <GitBranch className="h-3.5 w-3.5" /> GitHub
            </a>
            <a
              href="/feed.xml"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
            >
              <Rss className="h-3.5 w-3.5" /> RSS
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
