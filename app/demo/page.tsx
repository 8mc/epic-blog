import type { Metadata } from "next";
import { ArrowRight, Feather, Gauge, Layers, Rss, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { getAllPosts, getAllTags, getFeaturedPost } from "@/lib/posts";
import { assetPath, demoRoutes, pageUrl, rssAlternates, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: pageUrl(demoRoutes.home), ...rssAlternates },
};

export default function HomePage() {
  const featured = getFeaturedPost();
  const posts = getAllPosts();
  const tags = getAllTags();
  const latest = posts.filter((post) => post.slug !== featured?.slug).slice(0, 4);

  return (
    <div>
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="grid-paper pointer-events-none absolute inset-0 -z-10 opacity-60" />
        <div className="max-w-3xl animate-enter">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            为长期写作而生
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-[1.12] tracking-tight sm:text-6xl">
            写下值得留下的
            <span className="text-primary">想法。</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            {siteConfig.demo.description} 这里记录工程、设计与创造，也记录那些值得反复思考的问题。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={demoRoutes.posts}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              开始阅读 <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/feed.xml"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Rss className="h-4 w-4" /> 订阅 RSS
            </Link>
          </div>
        </div>
      </section>

      <section
        className="grid gap-4 border-y border-border py-6 sm:grid-cols-3"
        aria-label="博客特点"
      >
        {[
          { icon: Feather, title: "内容优先", text: "MDX 让文字与交互自然共存" },
          { icon: Gauge, title: "性能默认", text: "静态生成与现代渲染架构" },
          { icon: Layers, title: "持续演进", text: "模块化设计与自动化质量门禁" },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3 px-2 py-3">
            <span className="rounded-lg bg-secondary p-2 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {featured && (
        <section className="py-16 sm:py-20">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Featured
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">精选文章</h2>
            </div>
            <span className="hidden text-sm text-muted-foreground sm:block">
              编辑推荐 · {featured.readingTime}
            </span>
          </div>
          <PostCard post={featured} featured />
        </section>
      )}

      <section className="py-8 sm:py-12">
        <div className="mb-7 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">最新文章</h2>
          <Link
            href={demoRoutes.posts}
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            查看全部 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {latest.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-12">
          <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Explore topics
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">从一个主题开始</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                沿着兴趣深入，比随机浏览更容易发现有价值的内容。
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {tags.map((tag) => {
                const count = posts.filter((post) => post.tags.includes(tag)).length;
                return (
                  <Link
                    key={tag}
                    href={demoRoutes.tag(tag)}
                    className="group inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-primary hover:bg-accent"
                  >
                    {tag}
                    <span className="text-xs text-muted-foreground group-hover:text-primary">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {featured?.cover && (
        <section
          className="relative mb-8 hidden overflow-hidden rounded-3xl border border-border md:block"
          aria-hidden="true"
        >
          <Image
            src={assetPath(featured.cover)}
            alt=""
            width={1200}
            height={360}
            className="h-64 w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/20 to-transparent" />
          <div className="absolute inset-y-0 left-0 flex max-w-md flex-col justify-center p-12">
            <p className="text-sm text-muted-foreground">Keep writing. Keep building.</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight">
              让每一次表达，都成为下一次成长的起点。
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
