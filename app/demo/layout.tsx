import type { Metadata } from "next";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAllPosts } from "@/lib/posts";
import { serializeJsonLd } from "@/lib/json-ld";
import { demoRoutes, pageUrl, rssAlternates, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.demo.name} — ${siteConfig.demo.description}`,
    template: `%s | ${siteConfig.demo.name}`,
  },
  description: siteConfig.demo.description,
  alternates: rssAlternates,
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: siteConfig.demo.name,
    description: siteConfig.demo.description,
  },
  twitter: {
    card: "summary_large_image",
    description: siteConfig.demo.description,
  },
};

export default function DemoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const posts = getAllPosts().map(({ slug, title, summary, tags, date }) => ({
    slug,
    title,
    summary,
    tags,
    date,
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: siteConfig.demo.name,
    description: siteConfig.demo.description,
    url: pageUrl(demoRoutes.home),
    author: { "@type": "Person", name: siteConfig.author.name, url: siteConfig.author.url },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <DemoBanner />
      <SiteHeader posts={posts} />
      <main id="main-content" className="mx-auto max-w-6xl px-5 sm:px-8">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
