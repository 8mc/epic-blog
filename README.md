# Epic Blog

一个为长期写作而生的现代博客系统，基于 Next.js App Router、TypeScript、MDX 与 Tailwind CSS 构建，支持 Node.js / Docker 与 GitHub Pages 双模式部署。

同一套代码同时提供两个站点：

| 站点     | 路径    | 说明                                                            |
| -------- | ------- | --------------------------------------------------------------- |
| 项目官网 | `/`     | 介绍项目特性、设计取舍、部署方式与路线图                        |
| 演示博客 | `/demo` | 由仓库内 MDX 文章驱动的完整博客，官网的「在线演示」入口指向这里 |

- 项目官网：<https://8mc.github.io/epic-blog/>
- 演示博客：<https://8mc.github.io/epic-blog/demo/>
- 源码仓库：<https://github.com/8mc/epic-blog>

## 特性

- MDX 内容工作流，支持 frontmatter、GFM、代码高亮与自定义组件
- 内容层按目录指纹缓存解析结果，文章增删改后自动失效，避免重复读取与解析 MDX
- 精选文章、文章归档、标签筛选与模糊搜索（`Ctrl/Cmd + K`，支持键盘导航、焦点管理与 ARIA 语义）；归档页支持 `?tag=` 与 `?q=` 分享筛选状态并响应浏览器前进/后退
- 跳转正文链接、深浅色主题、阅读进度、文章目录与相邻文章导航
- 完整的 SEO：Metadata、Open Graph、安全转义的 JSON-LD、RSS 自动发现、Sitemap、Robots
- MDX 链接按语义区分页内锚点、站内路由、外链与联系链接；外链提供 `noopener noreferrer` 与读屏提示，并拦截不安全协议
- 项目官网与演示博客共用一套设计令牌，演示页顶部带有返回官网的提示条
- TypeScript、ESLint、Prettier、Vitest 质量门禁
- Docker 多阶段构建与 GitHub Actions 持续集成

## 快速开始

要求 Node.js 22+。

```bash
npm install
cp .env.example .env.local
npm run dev
```

- 项目官网：<http://localhost:3000>
- 演示博客：<http://localhost:3000/demo>

## 路由结构

| 路由                                                   | 页面                           |
| ------------------------------------------------------ | ------------------------------ |
| `/`                                                    | 项目官网首页                   |
| `/demo`                                                | 演示博客首页                   |
| `/demo/posts`                                          | 全部文章，支持搜索与标签筛选   |
| `/demo/posts/[slug]`                                   | 文章详情                       |
| `/demo/about`                                          | 关于演示博客                   |
| `/feed.xml`                                            | RSS 订阅（内容为演示博客文章） |
| `/sitemap.xml`、`/robots.txt`、`/manifest.webmanifest` | 站点级元数据                   |

所有演示博客路由统一由 `lib/site.ts` 中的 `demoRoutes` 构造，站内图片路径通过 `assetPath()` 在静态导出时补齐 `basePath`。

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

| 命令                      | 说明                                         |
| ------------------------- | -------------------------------------------- |
| `npm run dev`             | 启动开发服务器                               |
| `npm run build`           | 生产构建（Node.js standalone）               |
| `npm run start`           | 启动生产服务器                               |
| `npm run build:static`    | 静态导出到 `out/`（GitHub Pages）            |
| `npm run check`           | 类型检查、Lint、测试与默认构建               |
| `npm run check:static`    | 类型检查、Lint、测试、静态构建与进化质量门禁 |
| `npm run check:evolution` | 校验本次进化是否具备实质改动与真实记录       |
| `npm run post -- <slug>`  | 创建新文章                                   |
| `npm run log:evolution`   | 将 `EVOLUTION.md` 同步为演示站文章           |

## 自动进化与日志同步

项目配置了每天凌晨 02:30 的自动进化任务：每次完成一项改进后，会在 `EVOLUTION.md` 追加记录，并运行 `npm run log:evolution` 将每条记录同步生成 `content/posts/evolution-*.mdx` 文章。因此演示博客的文章列表、标签筛选与 RSS 会持续呈现项目的真实演进轨迹。

命名规范：`EVOLUTION.md` 条目标题为 `YYYY-MM-DD HH:MM CST · <主题>`（主题须具体，不能以「进化日志」开头或只写版本号）；生成的文章文件名为 `evolution-YYYY-MM-DD-NN.mdx`（NN 为当日第几条），文章标题为 `进化日志 YYYY-MM-DD #NN：<主题>`。

该同步是幂等的：已存在的文章会在记录更新时被覆盖，过期或非规范命名的产物会自动清理；`lib/evolution-sync.test.ts` 会校验每条进化记录都有对应的演示站文章且命名规范一致。

### 进化质量门禁

为避免自动进化出现空泛描述、无实质改动或与代码不一致的记录，`npm run check:evolution` 已接入 `check:static` 与 CI / Pages 工作流，逐项机械校验：

1. **标题与结构**：时间格式、主题具体程度、日期顺序，以及「改进点 / 变更内容 / 兼容性 / 验证结果」四要素的完整度。
2. **实质性改动**：相对上一次提交必须修改真实功能代码（累计增删不少于 5 行），且必须新增或扩充至少 3 行测试代码；仅改文档、日志或生成的文章会被拒绝。
3. **记录与 diff 一致**：「变更内容」引用的文件路径必须真实存在且确实在本次改动中，所有功能与测试改动也必须在记录中点名。
4. **验证结果可核对**：实际执行测试并比对记录中声明的测试文件数与用例数，同时确认 `out/demo/posts/index.html`、本次文章页、`out/feed.xml` 与 `out/sitemap.xml` 均已包含新文章。

因此每次自动进化必须先实现功能、补齐测试、跑完双模式检查，再据实填写进化记录，任何虚构或敷衍的内容都会在提交前被拦截。CI 与 Pages 工作流均已设置 `fetch-depth: 2`，以便门禁在已提交状态下对比 `HEAD~1` 与 `HEAD`。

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
- 关闭 Next.js 图片优化，并为内容图片补齐 base path
- 将 RSS 等路由处理程序生成为静态文件
- 写入 `.nojekyll`

部署后官网位于 `/epic-blog/`，演示博客位于 `/epic-blog/demo/`。

### 静态环境变量

| 变量                           | 默认值                           | 说明                                                     |
| ------------------------------ | -------------------------------- | -------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`         | `http://localhost:3000`          | 站点根地址，影响 canonical、RSS、Sitemap 与 Open Graph   |
| `NEXT_PUBLIC_SITE_NAME`        | `Epic Blog`                      | 站点名称                                                 |
| `NEXT_PUBLIC_BLOG_DESCRIPTION` | 关于技术、设计与创造的独立博客。 | 演示博客描述（兼容旧的 `NEXT_PUBLIC_SITE_DESCRIPTION`）  |
| `NEXT_PUBLIC_BASE_PATH`        | 空                               | 静态部署时的子路径，GitHub Pages 工作流使用 `/epic-blog` |

GitHub Pages 工作流已预设 `NEXT_PUBLIC_SITE_URL=https://8mc.github.io/epic-blog`。

## 目录结构

```text
app/
  (marketing)/    项目官网（路由组，不影响 URL）
  demo/           演示博客（首页、文章、关于）
  feed.xml/       RSS 路由
components/       官网组件、博客 UI、搜索、主题与文章组件
content/posts/    MDX 文章
lib/              内容模型、站点配置、路由工具与工具函数
public/           静态资源
scripts/          内容创建与构建辅助脚本
```

## 路线图

- Git 支持的可视化编辑器与草稿工作流
- 评论系统与 Webmention
- 多语言内容与系列文章
- 正文全文索引与阅读数据
- 更丰富的可交互 MDX 组件库

## License

MIT
