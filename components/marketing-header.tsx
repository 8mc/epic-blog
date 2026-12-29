import { ArrowRight, GitBranch } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { demoRoutes, siteConfig } from "@/lib/site";
import { version } from "@/package.json";

const anchors = [
  { href: "#features", label: "特性" },
  { href: "#demo", label: "在线演示" },
  { href: "#principles", label: "设计取舍" },
  { href: "#architecture", label: "工作方式" },
  { href: "#quickstart", label: "快速开始" },
  { href: "#roadmap", label: "路线图" },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3"
          aria-label={`${siteConfig.name} 官网首页`}
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
            <span className="text-lg font-bold">E</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              {siteConfig.name}
            </span>
            <span className="hidden rounded-full border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
              v{version}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="官网导航">
          {anchors.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href={siteConfig.repository.url}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
            aria-label="在 GitHub 查看源码"
          >
            <GitBranch className="h-4 w-4" />
            <span className="hidden xl:inline">源码</span>
          </a>
          <ThemeToggle />
          <Link
            href={demoRoutes.home}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            在线演示
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
