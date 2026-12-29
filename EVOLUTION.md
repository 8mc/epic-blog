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
