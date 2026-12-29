import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Post } from "@/lib/posts";
import { demoRoutes } from "@/lib/site";

export function PostNavigation({ previous, next }: { previous?: Post; next?: Post }) {
  if (!previous && !next) return null;

  return (
    <nav
      className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
      aria-label="相邻文章"
    >
      {previous ? (
        <Link
          href={demoRoutes.post(previous.slug)}
          className="group rounded-xl border border-border p-5 hover:bg-muted"
        >
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> 上一篇
          </span>
          <span className="mt-2 block font-medium group-hover:text-primary">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link
          href={demoRoutes.post(next.slug)}
          className="group rounded-xl border border-border p-5 text-right hover:bg-muted sm:col-start-2"
        >
          <span className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
            下一篇 <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="mt-2 block font-medium group-hover:text-primary">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
