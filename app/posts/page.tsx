import type { Metadata } from "next";
import { PostsExplorer } from "@/components/posts-explorer";
import { getAllPosts, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "全部文章",
  description: "浏览全部文章，按关键词搜索或按主题筛选。",
};

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const posts = getAllPosts();
  const tags = getAllTags();
  const initialTag = tag && tags.includes(tag) ? tag : "全部";

  return (
    <div className="py-14 sm:py-20">
      <header className="mb-12 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Archive</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">全部文章</h1>
        <p className="mt-4 text-base leading-8 text-muted-foreground">
          共 {posts.length} 篇文章。按主题探索，或搜索你感兴趣的关键词。
        </p>
      </header>
      <PostsExplorer posts={posts} tags={tags} initialTag={initialTag} />
    </div>
  );
}
