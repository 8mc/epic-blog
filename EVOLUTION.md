# 进化记录

## 2026-12-29 · v0.1.0

- 初始化 Next.js 16 + TypeScript + MDX 博客架构。
- 实现首页、文章归档、标签筛选、模糊搜索与命令式搜索。
- 实现深浅色主题、阅读进度、文章目录、分享与相邻文章导航。
- 增加 RSS、Sitemap、Robots、Manifest、JSON-LD 与 Open Graph。
- 增加 Vitest、ESLint、Prettier、GitHub Actions 与 Docker 部署配置。
- 验证：类型检查、Lint、5 项测试与生产构建全部通过；生产依赖审计为 0 漏洞。
- 冒烟测试：首页、文章页、关于页、RSS、Sitemap、Robots、封面图与 CSS 均返回 200。
- 视觉检查：完成桌面端与移动端首页、桌面端文章页截图检查，并优化标题换行。
- CI 修复：日期格式化固定使用 Asia/Shanghai，并在 UTC 环境下复现验证通过。
- 双模式部署：默认保留 Node.js/Docker standalone 模式，新增 `STATIC_EXPORT=1` 静态导出模式。
- GitHub Pages：新增 `/epic-blog` base path、静态 Metadata 路由、`.nojekyll` 与 preview 分支自动部署工作流。
- 双模式验证：默认 standalone 构建与静态导出构建均通过；模拟 `/epic-blog/` 子路径的页面、RSS、Sitemap、Robots、图片与 CSS 均返回 200。

## 2026-12-29 18:07 CST · 搜索对话框无障碍与测试覆盖增强

- 改进点：可访问性与测试覆盖。命令式搜索此前仅支持在输入框内按 Esc、缺少焦点约束与 ARIA 列表语义，键盘与读屏用户体验不完整；同时缺少组件与内容层自动化测试。
- 变更内容：
  - `components/command-menu.tsx`：补充 `dialog` 焦点陷阱、关闭后焦点归还、打开时锁定背景滚动、全局 Esc 关闭、combobox/listbox/option ARIA 语义与 `aria-activedescendant`、上下键循环及 Home/End 导航、结果收缩时的安全索引计算。
  - `components/site-header.tsx`：`Ctrl/Cmd + K` 改为开关式切换。
  - `app/layout.tsx`：新增「跳到正文」跳转链接与 `main#main-content` 锚点。
  - `app/posts/[slug]/page.tsx`：草稿文章不再生成 Metadata，避免为 404 页面输出文章 SEO 信息。
  - `vitest.setup.ts`：加入 RTL 自动清理，避免测试用例间 DOM 泄漏。
  - 新增 `components/command-menu.test.tsx`、`lib/posts.test.ts`、`lib/site.test.ts`，测试覆盖键盘交互、焦点管理、ARIA 语义、内容排序/相邻文章与静态 base path URL。
  - `README.md`、`EVOLUTION.md`：同步无障碍特性说明与本次记录。
- 兼容性：无破坏性变更，现有 URL、构建模式与文章格式保持不变，无需迁移。
- 验证结果：`npm run typecheck`、`npm run lint`、`npm run test`（5 个测试文件 / 22 项测试）、`npm run build`、`npm run check:static` 全部通过；静态产物中确认包含跳转链接与 `.nojekyll`。

## 2026-12-29 · v0.3.0

- 站点结构升级：GitHub Pages 根路径改为项目官网，演示博客整体迁移到 `/demo`，官网提供多入口进入在线演示。
- 新增项目官网：Hero 与真实文章数据驱动的浏览器预览、数据指标、六大特性、在线演示入口、设计取舍、工作流程、快速开始（终端与 MDX 示例）、路线图与底部 CTA。
- 新增官网组件：`MarketingHeader`、`MarketingFooter`、`DemoPreview`；演示博客新增 `DemoBanner`，可一键返回官网或查看源码。
- 路由收口：`lib/site.ts` 新增 `demoRoutes` 与 `assetPath()`，统一构造演示站链接并修复静态导出时 `next/image` 图片缺少 `/epic-blog` 前缀导致封面 404 的问题。
- 元数据拆分：根布局只保留站点级信息，演示博客独立维护标题模板、Open Graph、JSON-LD 与 canonical；RSS、Sitemap（含结尾斜杠）与 Manifest 同步更新。
- 兼容合并：完整保留同日自动进化提交带来的搜索弹窗无障碍增强、跳转正文链接与草稿元数据修复，并将搜索跳转与相关测试同步到 `/demo` 前缀；补齐演示站、资产路径与站点 URL 测试，合并后共 5 个测试文件 / 25 项测试。
- 验证：类型检查、Lint、25 项测试、默认 standalone 构建与静态导出构建全部通过；Node 模式与模拟 `/epic-blog/` 子路径下官网、演示博客、文章页、RSS 与 Sitemap 均返回 200。
- 视觉检查：完成官网桌面长图、移动端 390px（无横向溢出）、暗色模式与演示博客页面的截图检查。

## 2026-12-29 18:56 CST · 进化日志自动同步到演示站文章列表

- 改进点：让每天自动进化的内容直接出现在演示博客的文章列表中，形成可阅读、可搜索、可订阅的项目演进时间线。
- 变更内容：
  - 新增 `scripts/sync-evolution-posts.mjs` 与 `npm run log:evolution`：从 `EVOLUTION.md` 幂等解析每条进化记录，自动生成或更新 `content/posts/evolution-*.mdx`，补齐 frontmatter、摘要、「进化日志」标签与原文内容，并清理过期产物。
  - 新增 `lib/evolution-sync.test.ts`：确保 `EVOLUTION.md` 的每条进化记录都在演示站有对应文章，防止自动进化漏发。
  - `lib/posts.ts`：文章排序增加 featured 优先与 slug 次级键，避免同日多篇进化日志造成构建结果不确定。
  - 更新每天凌晨 02:30 的自动化流程：追加 `EVOLUTION.md` 后立即执行 `npm run log:evolution`，再运行双模式质量检查并同步 `main`、`preview` 与 GitHub Pages。
  - 一次性补齐此前全部进化记录对应的演示站文章。
- 兼容性：仅新增文章与同步脚本，现有路由、URL 与内容格式不变，无需迁移。
- 验证结果：类型检查、Lint、全部单元测试、默认 standalone 构建与 GitHub Pages 静态导出构建全部通过；演示站文章列表、进化日志文章页、标签筛选与 RSS 均正常生成。
