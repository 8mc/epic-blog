import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/posts";
import { assetPath, demoRoutes, siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/utils";

/**
 * 官网首屏里的浏览器预览：用真实文章数据拼出演示博客的缩略画面，
 * 整体是一个指向 /demo 的链接，充当最直观的演示入口。
 */
export function DemoPreview({ posts }: { posts: Post[] }) {
  const [featured, ...rest] = posts;
  if (!featured) return null;
  const cards = rest.slice(0, 2);
  const address = `${siteConfig.url.replace(/^https?:\/\//, "")}${demoRoutes.home}`;

  return (
    <Link href={demoRoutes.home} aria-label="打开在线演示博客" className="group relative block">
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/10 blur-2xl transition-opacity group-hover:opacity-80 sm:-inset-8"
      />
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/10 transition-transform duration-500 group-hover:-translate-y-1">
        <div className="flex items-center gap-2 border-b border-border bg-muted/70 px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
          </div>
          <div className="ml-2 flex-1 truncate rounded-md border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground">
            {address}
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">
                E
              </span>
              <span className="text-xs font-semibold tracking-tight">{siteConfig.demo.name}</span>
            </div>
            <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
              {["首页", "文章", "关于"].map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted-foreground"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background p-4 sm:p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" /> 为长期写作而生
            </span>
            <p className="mt-3 text-balance text-base font-semibold leading-snug tracking-tight sm:text-lg">
              {featured.title}
            </p>
            <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted-foreground">
              {featured.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-medium text-primary-foreground">
                开始阅读 <ArrowRight className="h-3 w-3" />
              </span>
              <span className="rounded-full border border-border px-3 py-1 text-[10px] text-muted-foreground">
                订阅 RSS
              </span>
            </div>
          </div>

          {cards.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {cards.map((post) => (
                <div
                  key={post.slug}
                  className="overflow-hidden rounded-xl border border-border bg-card"
                >
                  {post.cover && (
                    <div className="relative aspect-[16/9]">
                      <Image
                        src={assetPath(post.cover)}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 40vw, 240px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-2.5">
                    <p className="line-clamp-1 text-[11px] font-medium">{post.title}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {formatDate(post.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <span className="mt-4 flex items-center justify-end gap-1.5 text-xs font-medium text-primary">
        点击画面进入在线演示
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
