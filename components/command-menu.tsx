"use client";

import Fuse from "fuse.js";
import { ArrowUpRight, FileText, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type SearchPost = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  date: string;
};

type CommandMenuProps = {
  onClose: () => void;
  posts: SearchPost[];
};

export function CommandMenu({ onClose, posts }: CommandMenuProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const fuse = useMemo(
    () =>
      new Fuse(posts, {
        keys: [
          { name: "title", weight: 0.5 },
          { name: "summary", weight: 0.25 },
          { name: "tags", weight: 0.25 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [posts],
  );

  const results = useMemo(() => {
    const matched = query.trim() ? fuse.search(query).map((item) => item.item) : posts;
    return matched.slice(0, 8);
  }, [fuse, posts, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, []);

  const goToPost = (slug: string) => {
    onClose();
    router.push(`/posts/${slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="搜索文章"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex((index) => Math.min(index + 1, results.length - 1));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              }
              if (event.key === "Enter" && results[activeIndex]) {
                event.preventDefault();
                goToPost(results[activeIndex].slug);
              }
            }}
            placeholder="搜索标题、摘要或标签…"
            className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="搜索关键词"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-muted-foreground">
              没有找到相关文章。
            </div>
          ) : (
            results.map((post, index) => (
              <button
                key={post.slug}
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => goToPost(post.slug)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                  index === activeIndex ? "bg-accent" : "hover:bg-muted",
                )}
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{post.title}</span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {post.summary}
                  </span>
                </span>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
          <span>↑↓ 选择 · Enter 打开</span>
          <span>{posts.length} 篇文章</span>
        </div>
      </div>
    </div>
  );
}
