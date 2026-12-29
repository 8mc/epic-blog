# Epic Blog

一个为长期写作而生的现代博客系统，基于 Next.js App Router、TypeScript、MDX 与 Tailwind CSS 构建。

## 特性

- MDX 内容工作流，支持 frontmatter、GFM、代码高亮与自定义组件
- 首页精选、文章归档、标签筛选与模糊搜索
- `Ctrl/Cmd + K` 命令式搜索（支持键盘导航、焦点管理与 ARIA 语义）
- 跳转正文链接、深浅色主题、阅读进度、文章目录与相邻文章导航
- 完整的 SEO：Metadata、Open Graph、JSON-LD、Sitemap、Robots、RSS
- TypeScript、ESLint、Prettier、Vitest 质量门禁
- Docker 多阶段构建与 GitHub Actions 持续集成

## 快速开始

要求 Node.js 22+。

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开 <http://localhost:3000>。

## 写作

在 `content/posts` 中新建 `.mdx` 文件，或运行：

```bash
npm run post -- my-first-post
```

文章元数据示例：

```mdx
---
title: "文章标题"
summary: "一句话摘要。"
date: "2026-12-29"
tags: ["工程", "设计"]
featured: true
cover: "/covers/orbit.svg"
---

正文内容。
```

## 常用命令

| 命令                     | 说明                       |
| ------------------------ | -------------------------- |
| `npm run dev`            | 启动开发服务器             |
| `npm run build`          | 生产构建                   |
| `npm run start`          | 启动生产服务器             |
| `npm run check`          | 类型检查、Lint、测试与构建 |
| `npm run post -- <slug>` | 创建新文章                 |

## 部署

项目支持两种部署模式。

### Node.js / Docker

默认模式使用 Next.js standalone 输出，适合 Node.js 服务器、Docker 或支持完整 Next.js 的平台。

```bash
npm run build
npm run start
```

或使用 Docker：

```bash
docker compose up --build -d
```

### GitHub Pages

`preview` 分支推送后，GitHub Actions 会自动执行静态导出并部署到 GitHub Pages。

```bash
npm run check:static
```

静态模式会：

- 设置 `output: "export"` 并生成 `out/`
- 使用 `/epic-blog` 作为 base path
- 关闭 Next.js 图片优化
- 将 RSS 等路由处理程序生成为静态文件
- 写入 `.nojekyll`

线上地址：<https://8mc.github.io/epic-blog/>

### 静态环境变量

部署前设置 `NEXT_PUBLIC_SITE_URL` 为正式域名，以保证 canonical、RSS、Sitemap 与 Open Graph 使用正确地址。GitHub Pages 工作流已预设为 `https://8mc.github.io/epic-blog`。

## 目录结构

```text
app/             路由、页面、RSS、Sitemap 与全局样式
components/      UI、搜索、主题、目录与文章组件
content/posts/   MDX 文章
lib/             内容模型、站点配置与工具函数
public/          静态资源
scripts/         内容创建工具
```

## 路线图

- Git 支持的可视化编辑器与草稿工作流
- 评论系统与 Webmention
- 多语言内容与系列文章
- 全文搜索索引与阅读数据
- 更丰富的可交互 MDX 组件库

## License

MIT
