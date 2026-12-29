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
