import type { Metadata } from "next";
import { Code2, Feather, GitBranch, Rss } from "lucide-react";
import Link from "next/link";
import { demoRoutes, pageUrl, rssAlternates, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于",
  description: "关于 Epic Blog 演示博客的定位与技术栈。",
  alternates: { canonical: pageUrl(demoRoutes.about), ...rssAlternates },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl py-16 sm:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">About</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">关于这个博客</h1>
      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none prose-p:leading-8">
        <p>
          这里是 Epic Blog
          项目的在线演示博客，内容围绕技术、设计与创造展开。我们相信，高质量的内容仍然值得被认真书写、被慢慢阅读。
        </p>
        <p>
          这个站点使用 Next.js、TypeScript、MDX 与 Tailwind CSS
          构建。内容以文件形式保存，兼顾性能、可维护性与长期可迁移性。
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Feather, title: "认真写作", text: "记录经过验证的经验" },
          { icon: Code2, title: "持续构建", text: "把想法变成可运行的产品" },
          { icon: Rss, title: "开放分享", text: "通过 RSS 自由订阅" },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border border-border bg-card p-5">
            <Icon className="h-5 w-5 text-primary" />
            <h2 className="mt-4 text-sm font-semibold">{title}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={siteConfig.author.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:bg-accent"
        >
          <GitBranch className="h-4 w-4" /> GitHub
        </a>
        <Link
          href="/feed.xml"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:bg-accent"
        >
          <Rss className="h-4 w-4" /> RSS 订阅
        </Link>
      </div>
    </div>
  );
}
