import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Command,
  Feather,
  FileText,
  GitBranch,
  Globe,
  Layers,
  Minus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { DemoPreview } from "@/components/demo-preview";
import { getAllPosts } from "@/lib/posts";
import { demoRoutes, siteConfig } from "@/lib/site";

const heroTitle = `${siteConfig.name} — ${siteConfig.tagline}`;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${siteConfig.url}/feed.xml` },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: "/",
    siteName: siteConfig.name,
    title: heroTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: heroTitle,
    description: siteConfig.description,
  },
};

const stats = [
  { value: "0", label: "数据库依赖", note: "内容即文件，无需后端服务" },
  { value: "2", label: "部署模式", note: "Node / Docker 与 GitHub Pages" },
  { value: "100%", label: "静态可导出", note: "任意 CDN 与静态托管可用" },
  { value: "4", label: "质量门禁", note: "类型 · Lint · 测试 · 构建" },
];

const features = [
  {
    icon: FileText,
    title: "MDX 内容引擎",
    text: "Frontmatter 管理元数据，GFM、代码高亮与自定义组件让文章既能写作也能交互。",
  },
  {
    icon: Command,
    title: "命令式搜索",
    text: "演示博客内 Ctrl / ⌘ + K 随时唤起，模糊匹配标题、摘要与标签，长文库也能快速定位。",
  },
  {
    icon: Globe,
    title: "完整 SEO 套件",
    text: "Metadata、Open Graph、JSON-LD、Sitemap、Robots 与 RSS 一次到位，默认就是最佳实践。",
  },
  {
    icon: Feather,
    title: "沉浸式阅读",
    text: "阅读进度、文章目录、相邻文章导航与一键分享，让读者只专注于内容本身。",
  },
  {
    icon: Rocket,
    title: "双模式部署",
    text: "默认 standalone 与 Docker；设置 STATIC_EXPORT=1 即可导出 GitHub Pages 静态站点。",
  },
  {
    icon: ShieldCheck,
    title: "工程质量门禁",
    text: "TypeScript、ESLint、Vitest 与 GitHub Actions 在每次提交时自动把关，Prettier 统一代码风格。",
  },
];

const keepList = [
  "文件即内容：Markdown / MDX 加 frontmatter，随时可以迁走",
  "静态优先：构建期生成全部页面，天然适合 CDN 与静态托管",
  "完整的阅读体验：目录、阅读进度、标签归档、RSS 与 SEO",
  "可扩展的主题与组件：MDX 组件映射加 CSS 变量令牌",
  "开箱即用：一条命令本地启动，一条命令部署上线",
];

const dropList = [
  "数据库与后台账号系统：没有需要备份、迁移和升级的运行时",
  "插件市场：没有兼容性地狱与无休止的安全补丁",
  "页面构建器与私有短代码：内容不被锁进专有语法",
  "平台锁定：Node、Docker、GitHub Pages 或其他静态托管都能运行",
];

const pipeline = [
  {
    step: "01",
    title: "写作",
    tag: "content/posts/*.mdx",
    text: "用 Markdown 与 MDX 写作，frontmatter 描述标题、日期、标签与封面。",
  },
  {
    step: "02",
    title: "构建",
    tag: "npm run build",
    text: "Next.js 在构建期生成页面、RSS、Sitemap 与结构化数据。",
  },
  {
    step: "03",
    title: "产物",
    tag: ".next/standalone · out/",
    text: "同一份代码输出服务端产物或纯静态文件，按需选择。",
  },
  {
    step: "04",
    title: "上线",
    tag: "Node · Docker · Pages",
    text: "部署到自有服务器、容器平台，或推送分支自动发布到 GitHub Pages。",
  },
];

const deployModes = [
  {
    icon: Terminal,
    title: "Node.js / Docker",
    text: "Next.js standalone 输出，保留图片优化与完整服务端能力，适合自有服务器、容器平台与 Node 托管环境。",
    primary: "npm run build && npm run start",
    secondary: "docker compose up --build -d",
  },
  {
    icon: Layers,
    title: "GitHub Pages / 静态托管",
    text: "静态导出 out/ 目录，零运行时成本；推送到 preview 分支由 GitHub Actions 自动构建并发布。",
    primary: "npm run build:static",
    secondary: "out/ → 任意 CDN 或静态托管",
  },
];

const roadmap = [
  "Git 支持的可视化编辑器与草稿工作流",
  "评论系统与 Webmention",
  "多语言内容与系列文章",
  "正文全文索引与阅读数据",
  "更丰富的交互式 MDX 组件库",
];

const frontmatterSample = `---
title: "写下第一篇"
summary: "一句话说清这篇文章的价值。"
date: "2026-12-29"
tags: ["写作", "工程"]
featured: true
cover: "/covers/orbit.svg"
---

在这里开始写作。`;

const terminalLines: Array<{ prompt: string; command: string } | { comment: string }> = [
  { prompt: "$", command: "git clone https://github.com/8mc/epic-blog.git" },
  { prompt: "$", command: "cd epic-blog && npm install" },
  { prompt: "$", command: "npm run dev" },
  { comment: "# 打开 http://localhost:3000/demo" },
  { prompt: "$", command: "npm run post -- my-first-post" },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: siteConfig.name,
  description: siteConfig.description,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Node.js 22+",
  url: `${siteConfig.url}/`,
  codeRepository: siteConfig.repository.url,
  license: "https://opensource.org/licenses/MIT",
  author: { "@type": "Person", name: siteConfig.author.name, url: siteConfig.author.url },
};

function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-8 text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const posts = getAllPosts();

  return (
    <div className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="relative pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div className="grid-paper pointer-events-none absolute inset-0 -z-10 opacity-70" />
        <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[420px] w-[860px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-enter">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Next.js 16 · MDX · 双模式部署 · MIT 开源</span>
            </div>
            <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              把博客，做成一件
              <span className="text-primary">可以传世的作品。</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              {siteConfig.name} 取各家之长：像 Hexo、Hugo 一样内容即文件、静态生成；像 WordPress
              一样开箱即用、可扩展；却不必背负数据库、插件与运行时。
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={demoRoutes.home}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
              >
                进入在线演示 <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={siteConfig.repository.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium transition-colors hover:bg-accent"
              >
                <GitBranch className="h-4 w-4" /> 查看源码
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            </div>
            <p className="mt-5 font-mono text-xs text-muted-foreground">
              $ npm run dev <span className="text-border">→</span> 30 秒启动你的第一个博客
            </p>
          </div>

          <div className="animate-enter lg:pl-4">
            <DemoPreview posts={posts} />
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-background px-5 py-6">
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="mt-2 font-mono text-3xl font-semibold tracking-tight text-primary">
                {stat.value}
              </dd>
              <dd className="mt-2 text-[11px] leading-5 text-muted-foreground">{stat.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 py-16 sm:py-24">
        <SectionIntro
          eyebrow="Features"
          title="写作需要的都在，写作不需要的都不在。"
          description="从内容到分发，Epic Blog 把博客最核心的能力做成默认配置，而不是需要反复拼装的插件。"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-base font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo entry */}
      <section id="demo" className="scroll-mt-24 py-8 sm:py-12">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-card to-card p-8 sm:p-12">
          <div className="grid-paper pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.35fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Live demo
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                先看看它真正长什么样。
              </h2>
              <p className="mt-4 max-w-xl text-base leading-8 text-muted-foreground">
                演示博客与官网同仓库、同构建：精选文章、标签归档、模糊搜索、阅读目录、RSS
                与深浅色主题全部可用，内容就是仓库里的真实 MDX 文件。
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={demoRoutes.home}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  进入演示博客 <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={demoRoutes.posts}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-background/70 px-6 text-sm font-medium backdrop-blur transition-colors hover:bg-accent"
                >
                  直接浏览全部文章
                </Link>
              </div>
            </div>
            <ul className="space-y-3 rounded-2xl border border-border bg-background/80 p-5 text-sm backdrop-blur">
              {[
                "首页精选与最新文章流",
                "标签筛选与 Ctrl / ⌘ + K 搜索",
                "文章目录、阅读进度与相邻导航",
                "RSS、Sitemap 与结构化数据",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="leading-6 text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section id="principles" className="scroll-mt-24 py-16 sm:py-24">
        <SectionIntro
          eyebrow="Design principles"
          title="为什么还要再造一个博客系统？"
          description="我们长期使用 WordPress、Hexo、Hugo 与 Typecho，把真正耐用的部分留下，把拖累写作的部分去掉。"
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Check className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-semibold tracking-tight">我们保留的</h3>
            </div>
            <ul className="mt-6 space-y-4">
              {keepList.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-7">
                  <Check className="mt-1.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-background p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                <Minus className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-semibold tracking-tight">我们舍弃的</h3>
            </div>
            <ul className="mt-6 space-y-4">
              {dropList.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-7 text-muted-foreground"
                >
                  <Minus className="mt-1.5 h-4 w-4 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="scroll-mt-24 py-16 sm:py-24">
        <SectionIntro
          eyebrow="How it works"
          title="从一行命令，到线上站点。"
          description="内容是一组文件，构建是一次确定性的转换，部署只是把产物放到它该在的地方。"
        />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pipeline.map((item) => (
            <li
              key={item.step}
              className="flex flex-col rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-primary">{item.step}</span>
                <span className="h-px flex-1 mx-3 bg-border" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-7 text-muted-foreground">{item.text}</p>
              <p className="mt-4 truncate rounded-md bg-muted px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">
                {item.tag}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {deployModes.map(({ icon: Icon, title, text, primary, secondary }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{text}</p>
              <div className="mt-5 space-y-2 font-mono text-xs">
                <p className="rounded-lg bg-muted px-3 py-2">
                  <span className="text-primary">$</span> {primary}
                </p>
                <p className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">{secondary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quickstart */}
      <section id="quickstart" className="scroll-mt-24 py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionIntro
              eyebrow="Quick start"
              title="十分钟内，发布你的第一篇文章。"
              description="只需要 Node.js 22 及以上版本。没有数据库要装，没有账号要注册，也没有后台要学。"
            />
            <ul className="mt-8 space-y-3 text-sm">
              {[
                "克隆仓库，npm install 安装依赖",
                "在 content/posts 写 MDX，或运行 npm run post",
                "npm run dev 本地预览，npm run build 产物验证",
                "推送到 main 自动跑 CI，推送 preview 自动发布 Pages",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 leading-7">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <a
              href={`${siteConfig.repository.url}#readme`}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              阅读完整文档 <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#1f2937] bg-[#0b1220] shadow-xl shadow-black/10">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                </div>
                <span className="ml-2 font-mono text-[11px] text-slate-400">bash</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-7 sm:text-[13px]">
                <code>
                  {terminalLines.map((line, index) =>
                    "comment" in line ? (
                      <span key={index} className="block text-slate-500">
                        {line.comment}
                      </span>
                    ) : (
                      <span key={index} className="block text-slate-200">
                        <span className="select-none text-emerald-400">{line.prompt} </span>
                        {line.command}
                      </span>
                    ),
                  )}
                </code>
              </pre>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-muted/60 px-4 py-3">
                <span className="font-mono text-[11px] text-muted-foreground">
                  content/posts/my-first-post.mdx
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
                  MDX
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-foreground/90">
                <code>{frontmatterSample}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="scroll-mt-24 py-16 sm:py-24">
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-12">
          <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-start">
            <div>
              <SectionIntro
                eyebrow="Roadmap"
                title="它不是一次性的作品，而是一个持续进化的项目。"
                description="项目由定时任务驱动，每天凌晨 02:30 完成一项改进：功能、性能、SEO、可访问性、测试或文档，每次变更都记录在 EVOLUTION.md 并同步到演示博客文章列表。"
              />
              <a
                href={`${siteConfig.repository.url}/blob/main/EVOLUTION.md`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                查看进化记录 <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <ul className="space-y-3">
              {roadmap.map((item, index) => (
                <li
                  key={item}
                  className="flex items-center gap-4 rounded-xl border border-border bg-background px-4 py-3.5"
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-sm">{item}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    计划中
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-8 pt-4 sm:pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-14 text-center text-primary-foreground sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white,transparent_45%),radial-gradient(circle_at_80%_0%,white,transparent_40%)]"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              准备好写下第一篇了吗？
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 opacity-85 sm:text-base">
              先逛逛在线演示，感受完整的阅读、搜索与主题体验；或者直接克隆仓库，让第一个想法在今天上线。
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href={demoRoutes.home}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary-foreground px-6 text-sm font-medium text-primary shadow-sm transition-transform hover:-translate-y-0.5"
              >
                进入在线演示 <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={siteConfig.repository.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-primary-foreground/40 px-6 text-sm font-medium transition-colors hover:bg-primary-foreground/10"
              >
                <GitBranch className="h-4 w-4" /> 在 GitHub 查看源码
              </a>
            </div>
            <p className="mt-6 font-mono text-xs opacity-75">
              git clone https://github.com/8mc/epic-blog.git
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
