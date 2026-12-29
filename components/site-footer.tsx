import { ArrowUpRight, GitBranch, Rss } from "lucide-react";
import Link from "next/link";
import { demoRoutes, siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <Link href={demoRoutes.home} className="text-base font-semibold">
            {siteConfig.demo.name}
          </Link>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {siteConfig.demo.description}
          </p>
          <p className="mt-5 text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.author.name}. 由 {siteConfig.name} 驱动 ·{" "}
            <Link href="/" className="underline-offset-4 hover:text-foreground hover:underline">
              项目官网
            </Link>
          </p>
        </div>
        <div className="flex gap-2 md:items-start">
          <Link
            href="/feed.xml"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Rss className="h-4 w-4" /> RSS
          </Link>
          <a
            href={siteConfig.repository.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <GitBranch className="h-4 w-4" /> GitHub <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
