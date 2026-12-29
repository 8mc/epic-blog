import { ArrowLeft, GitBranch } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

/** 演示博客顶部的提示条：说明当前是演示站点，并提供返回项目官网与源码的入口。 */
export function DemoBanner() {
  return (
    <div className="border-b border-border bg-secondary/70 text-secondary-foreground">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 text-xs sm:px-8">
        <p className="flex items-center gap-2">
          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
            Demo
          </span>
          <span className="text-muted-foreground">这是 Epic Blog 的在线演示博客</span>
        </p>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3 w-3" /> 返回项目官网
          </Link>
          <a
            href={siteConfig.repository.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-primary"
          >
            <GitBranch className="h-3 w-3" /> 源码
          </a>
        </div>
      </div>
    </div>
  );
}
