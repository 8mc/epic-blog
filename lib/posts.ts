import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

const POSTS_DIRECTORY = path.join(process.cwd(), "content", "posts");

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

export function getAllPosts(options: { includeDrafts?: boolean } = {}): Post[] {
  if (!fs.existsSync(POSTS_DIRECTORY)) return [];

  return fs
    .readdirSync(POSTS_DIRECTORY)
    .map(readPostFile)
    .filter((post): post is Post => Boolean(post))
    .filter((post) => options.includeDrafts || !post.draft)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        Number(b.featured) - Number(a.featured) ||
        b.slug.localeCompare(a.slug),
    );
}

export function getPostBySlug(slug: string): Post | undefined {
  const fullPath = path.join(POSTS_DIRECTORY, `${slug}.mdx`);
  if (!fs.existsSync(fullPath)) return undefined;
  return readPostFile(`${slug}.mdx`) ?? undefined;
}

export function getFeaturedPost(): Post | undefined {
  return getAllPosts().find((post) => post.featured) ?? getAllPosts()[0];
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
