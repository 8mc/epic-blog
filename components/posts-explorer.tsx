"use client";

import Fuse from "fuse.js";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import type { Post } from "@/lib/posts";
import { cn } from "@/lib/utils";

const ALL_TAG = "全部";

function readFilterParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get("q") ?? "",
    tag: params.get("tag") ?? ALL_TAG,
  };
}

function writeFilterParams(query: string, tag: string, mode: "push" | "replace") {
  const url = new URL(window.location.href);
  if (query.trim()) url.searchParams.set("q", query.trim());
  else url.searchParams.delete("q");
  if (tag !== ALL_TAG) url.searchParams.set("tag", tag);
  else url.searchParams.delete("tag");
  window.history[mode === "push" ? "pushState" : "replaceState"](
    null,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

export function PostsExplorer({
  posts,
  tags,
  initialTag = ALL_TAG,
}: {
  posts: Post[];
  tags: string[];
  initialTag?: string;
}) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState(initialTag);

  useEffect(() => {
    const sync = () => {
      // 静态导出无法在服务端读取查询参数，水合后与浏览器地址（含前进/后退）保持同步。
      const params = readFilterParams();
      setActiveTag(params.tag !== ALL_TAG && tags.includes(params.tag) ? params.tag : ALL_TAG);
      setQuery(params.query);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [tags]);

  const selectTag = (tag: string) => {
    setActiveTag(tag);
    writeFilterParams(query, tag, "push");
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    writeFilterParams(value, activeTag, "replace");
  };

  const fuse = useMemo(
    () =>
      new Fuse(posts, {
        keys: ["title", "summary", "tags"],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [posts],
  );

  const filtered = useMemo(() => {
    const searched = query.trim() ? fuse.search(query).map((item) => item.item) : posts;
    return activeTag === "全部"
      ? searched
      : searched.filter((post) => post.tags.includes(activeTag));
  }, [activeTag, fuse, posts, query]);

  return (
    <div>
      <div className="relative mb-8">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
          placeholder="搜索文章标题、摘要或标签…"
          aria-label="搜索文章"
          className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-11 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => updateQuery("")}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="清空搜索"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="标签筛选">
        {[ALL_TAG, ...tags].map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={activeTag === tag}
            onClick={() => selectTag(tag)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              activeTag === tag
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      <p className="mb-4 text-xs text-muted-foreground" role="status" aria-live="polite">
        {filtered.length === posts.length
          ? `显示全部 ${posts.length} 篇文章`
          : `筛选出 ${filtered.length} / ${posts.length} 篇文章`}
      </p>

      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <p className="font-medium">没有找到匹配的文章</p>
          <p className="mt-2 text-sm text-muted-foreground">试试其他关键词或标签。</p>
        </div>
      )}
    </div>
  );
}
