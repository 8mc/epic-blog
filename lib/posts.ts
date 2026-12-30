import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

const POSTS_DIRECTORY = path.join(process.cwd(), "content", "posts");

type PostsCache = { signature: string; posts: Post[] };
let postsCache: PostsCache | undefined;

export type Post = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  updated?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  cover?: string;
  content: string;
  readingTime: string;
  wordCount: number;
};

type Frontmatter = {
  title: string;
  summary: string;
  date: string;
  updated?: string;
  tags?: string[];
  featured?: boolean;
  draft?: boolean;
  cover?: string;
};

function normalizeDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? new Date().toISOString().slice(0, 10));
}

/** 中文按字数、英文按单词数统计，避免把中文文章标成「N 词」。 */
function countContentUnits(content: string): number {
  const cjkCharacters = content.match(/[\u3400-\u9fff\uf900-\ufaff]/g)?.length ?? 0;
  const latinWords = content.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length ?? 0;
  return cjkCharacters + latinWords;
}

function readPostFile(fileName: string): Post | null {
  if (!fileName.endsWith(".mdx")) return null;

  const slug = fileName.replace(/\.mdx$/, "");
  const fullPath = path.join(POSTS_DIRECTORY, fileName);
  const source = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(source);
  const frontmatter = data as Frontmatter;
  const stats = readingTime(content);

  return {
    slug,
    title: frontmatter.title ?? slug,
    summary: frontmatter.summary ?? "",
    date: normalizeDate(frontmatter.date),
    updated: frontmatter.updated ? normalizeDate(frontmatter.updated) : undefined,
    tags: frontmatter.tags ?? [],
    featured: frontmatter.featured ?? false,
    draft: frontmatter.draft ?? false,
    cover: frontmatter.cover,
    content,
    readingTime: stats.text.replace("min read", "分钟阅读"),
    wordCount: countContentUnits(content),
  };
}

/**
 * 用文件名、大小与修改时间作为缓存指纹：新增、删除、重命名或编辑文章后自动失效，
 * 避免每次渲染都重复读取并解析全部 MDX 文件（Node 模式下单次请求会多次调用内容层）。
 */
function directorySignature(fileNames: string[]): string {
  return fileNames
    .map((fileName) => {
      try {
        const stat = fs.statSync(path.join(POSTS_DIRECTORY, fileName));
        return `${fileName}:${stat.size}:${stat.mtimeMs}`;
      } catch {
        return `${fileName}:missing`;
      }
    })
    .join("|");
}

function loadPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIRECTORY)) return [];

  const fileNames = fs
    .readdirSync(POSTS_DIRECTORY)
    .filter((name) => name.endsWith(".mdx"))
    .sort();
  const signature = directorySignature(fileNames);
  if (postsCache?.signature === signature) return postsCache.posts;

  const posts = fileNames
    .map(readPostFile)
    .filter((post): post is Post => Boolean(post))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        Number(b.featured) - Number(a.featured) ||
        b.slug.localeCompare(a.slug),
    );
  postsCache = { signature, posts };
  return posts;
}

export function getAllPosts(options: { includeDrafts?: boolean } = {}): Post[] {
  return loadPosts().filter((post) => options.includeDrafts || !post.draft);
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts({ includeDrafts: true }).find((post) => post.slug === slug);
}

export function getFeaturedPost(): Post | undefined {
  const posts = getAllPosts();
  return posts.find((post) => post.featured) ?? posts[0];
}

export function getAllTags(): string[] {
  return Array.from(new Set(getAllPosts().flatMap((post) => post.tags))).sort((a, b) =>
    a.localeCompare(b, "zh-CN"),
  );
}

export function getAdjacentPosts(slug: string): { previous?: Post; next?: Post } {
  const posts = getAllPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  return {
    previous: index > 0 ? posts[index - 1] : undefined,
    next: index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}
