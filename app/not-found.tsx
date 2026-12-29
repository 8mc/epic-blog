import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";
import { demoRoutes, siteConfig } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-5 py-20 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">
        E
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-primary">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">这一页还没有被写下</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
        链接可能已经失效，或者这篇文章仍在草稿箱中。可以回到项目官网，或前往演示博客继续浏览。
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> 返回 {siteConfig.name} 官网
        </Link>
        <Link
          href={demoRoutes.home}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium transition-colors hover:bg-accent"
        >
          <Compass className="h-4 w-4" /> 进入演示博客
        </Link>
      </div>
    </div>
  );
}
