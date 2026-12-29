import { ArrowUpRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/posts";
import { assetPath, demoRoutes } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

type PostCardProps = {
  post: Post;
  featured?: boolean;
  className?: string;
};

export function PostCard({ post, featured = false, className }: PostCardProps) {
  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5",
        featured && "md:grid md:grid-cols-[1.05fr_1fr]",
        className,
      )}
    >
      {post.cover && (
        <Link
          href={demoRoutes.post(post.slug)}
          className={cn(
            "relative block overflow-hidden",
            featured ? "aspect-[16/10] md:aspect-auto md:h-full" : "aspect-[16/9]",
          )}
          tabIndex={-1}
          aria-hidden="true"
        >
          <Image
            src={assetPath(post.cover)}
            alt=""
            fill
            sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      )}
      <div className={cn("flex flex-col justify-center p-6 sm:p-8", !post.cover && "min-h-64")}>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {post.tags.slice(0, featured ? 3 : 2).map((tag) => (
            <Link
              key={tag}
              href={demoRoutes.tag(tag)}
              className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-accent"
            >
              {tag}
            </Link>
          ))}
        </div>
        <h2
          className={cn(
            "font-semibold tracking-tight text-foreground",
            featured ? "text-2xl leading-tight sm:text-3xl" : "text-xl leading-snug",
          )}
        >
          <Link
            href={demoRoutes.post(post.slug)}
            className="decoration-primary/40 underline-offset-4 hover:underline"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">{post.summary}</p>
        <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatDate(post.date)}</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {post.readingTime}
          </span>
        </div>
        <Link
          href={demoRoutes.post(post.slug)}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          aria-label={`阅读 ${post.title}`}
        >
          阅读文章{" "}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
