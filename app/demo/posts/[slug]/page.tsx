import type { Metadata } from "next";
import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { PostNavigation } from "@/components/post-navigation";
import { ReadingProgress } from "@/components/reading-progress";
import { ShareButton } from "@/components/share-button";
import { TableOfContents } from "@/components/table-of-contents";
import { getMDXComponents } from "@/mdx-components";
import { getAllPosts, getAdjacentPosts, getPostBySlug } from "@/lib/posts";
import { absoluteUrl, assetPath, demoRoutes, pageUrl, rssAlternates, siteConfig } from "@/lib/site";
import { serializeJsonLd } from "@/lib/json-ld";
import { extractHeadings } from "@/lib/toc";
import { formatDate } from "@/lib/utils";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";

type PostPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) return {};

  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: pageUrl(demoRoutes.post(post.slug)), ...rssAlternates },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url: pageUrl(demoRoutes.post(post.slug)),
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [siteConfig.author.name],
      tags: post.tags,
      images: post.cover ? [{ url: absoluteUrl(post.cover) }] : undefined,
    },
    twitter: {
      card: post.cover ? "summary_large_image" : "summary",
      title: post.title,
      description: post.summary,
      images: post.cover ? [absoluteUrl(post.cover)] : undefined,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) notFound();

  const headings = extractHeadings(post.content);
  const { previous, next } = getAdjacentPosts(post.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    image: post.cover ? absoluteUrl(post.cover) : undefined,
    author: { "@type": "Person", name: siteConfig.author.name, url: siteConfig.author.url },
    publisher: { "@type": "Organization", name: siteConfig.demo.name },
    mainEntityOfPage: pageUrl(demoRoutes.post(post.slug)),
    keywords: post.tags.join(", "),
  };

  return (
    <article>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <header className="mx-auto max-w-3xl pb-10 pt-14 sm:pt-20">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={demoRoutes.tag(tag)}
              className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              {tag}
            </Link>
          ))}
        </div>
        <h1 className="mt-6 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">{post.summary}</p>
        <div className="mt-7 flex flex-wrap items-center gap-4 border-b border-border pb-7 text-xs text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {post.readingTime}
          </span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>约 {post.wordCount} 字</span>
          <span className="ml-auto">
            <ShareButton title={post.title} />
          </span>
        </div>
      </header>

      {post.cover && (
        <div className="relative mx-auto mb-12 aspect-[16/9] max-w-5xl overflow-hidden rounded-2xl border border-border">
          <Image
            src={assetPath(post.cover)}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-8 prose-li:leading-7">
          <MDXRemote
            source={post.content}
            components={getMDXComponents()}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm],
                rehypePlugins: [
                  rehypeSlug,
                  [rehypeAutolinkHeadings, { behavior: "wrap" }],
                  [rehypePrettyCode, { theme: "github-dark", keepBackground: true }],
                ],
              },
            }}
          />
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-3xl">
        <PostNavigation previous={previous} next={next} />
      </div>
    </article>
  );
}
