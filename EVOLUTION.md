# 进化记录

> 条目标题统一为 `YYYY-MM-DD HH:MM CST · <主题>`（主题须具体，禁止以「进化日志」开头或只写版本号）；`npm run log:evolution` 按日期与当日顺序生成 `evolution-YYYY-MM-DD-NN.mdx` 文章，标题为 `进化日志 YYYY-MM-DD #NN：<主题>`。每次进化须通过 `npm run check:evolution` 的实质性改动、测试配套、记录与 diff 一致性及产物核验。

## 2026-12-29 12:57 CST · 初始化博客架构（v0.1.0）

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

## 2026-12-29 18:28 CST · 项目官网与演示站分离（v0.3.0）

- 站点结构升级：GitHub Pages 根路径改为项目官网，演示博客整体迁移到 `/demo`，官网提供多入口进入在线演示。
- 新增项目官网：Hero 与真实文章数据驱动的浏览器预览、数据指标、六大特性、在线演示入口、设计取舍、工作流程、快速开始（终端与 MDX 示例）、路线图与底部 CTA。
- 新增官网组件：`MarketingHeader`、`MarketingFooter`、`DemoPreview`；演示博客新增 `DemoBanner`，可一键返回官网或查看源码。
- 路由收口：`lib/site.ts` 新增 `demoRoutes` 与 `assetPath()`，统一构造演示站链接并修复静态导出时 `next/image` 图片缺少 `/epic-blog` 前缀导致封面 404 的问题。
- 元数据拆分：根布局只保留站点级信息，演示博客独立维护标题模板、Open Graph、JSON-LD 与 canonical；RSS、Sitemap（含结尾斜杠）与 Manifest 同步更新。
- 兼容合并：完整保留同日自动进化提交带来的搜索弹窗无障碍增强、跳转正文链接与草稿元数据修复，并将搜索跳转与相关测试同步到 `/demo` 前缀；补齐演示站、资产路径与站点 URL 测试，合并后共 5 个测试文件 / 25 项测试。
- 验证：类型检查、Lint、25 项测试、默认 standalone 构建与静态导出构建全部通过；Node 模式与模拟 `/epic-blog/` 子路径下官网、演示博客、文章页、RSS 与 Sitemap 均返回 200。
- 视觉检查：完成官网桌面长图、移动端 390px（无横向溢出）、暗色模式与演示博客页面的截图检查。

## 2026-12-29 18:56 CST · 自动同步与命名规范

- 改进点：让每天自动进化的内容直接出现在演示博客的文章列表中，形成可阅读、可搜索、可订阅的项目演进时间线，并用统一、可读的命名规则组织历史记录。
- 变更内容：
  - 新增 `scripts/sync-evolution-posts.mjs` 与 `npm run log:evolution`：从 `EVOLUTION.md` 幂等解析每条进化记录，自动生成或更新演示站文章，补齐 frontmatter、摘要、「进化日志」标签与原文内容，并清理过期产物。
  - 统一命名规范：文件名 `evolution-YYYY-MM-DD-NN.mdx`（NN 为当日第几条），文章标题 `进化日志 YYYY-MM-DD #NN：<主题>`，EVOLUTION.md 条目标题 `YYYY-MM-DD [HH:MM CST] · <主题>`；移除原先带哈希的 slug。
  - 新增 `lib/evolution-sync.test.ts`：确保 `EVOLUTION.md` 的每条进化记录都在演示站有对应文章，防止自动进化漏发，并校验命名规范。
  - `lib/posts.ts`：文章排序增加 featured 优先与 slug 次级键，使同日进化日志按序号倒序展示，构建结果确定。
  - 更新每天凌晨 02:30 的自动化流程：追加 `EVOLUTION.md` 后立即执行 `npm run log:evolution`，再运行双模式质量检查并同步 `main`、`preview` 与 GitHub Pages。
  - 一次性补齐并规范化此前全部进化记录对应的演示站文章。
- 兼容性：仅进化日志文章的 URL 由带哈希命名迁移为日期序号命名，旧文件由脚本自动清理，RSS 与 Sitemap 同步更新；其余路由、构建模式与文章格式不变。
- 验证结果：类型检查、Lint、全部单元测试、默认 standalone 构建与 GitHub Pages 静态导出构建全部通过；演示站文章列表、进化日志文章页、标签筛选与 RSS 均正常生成。

## 2026-12-30 02:35 CST · 统一双模式 canonical、RSS 与 Sitemap 页面 URL

- 改进点：SEO 与可维护性。GitHub Pages 静态导出启用了 `trailingSlash` 与 `/epic-blog` 子路径，但文章的 canonical、Open Graph、JSON-LD、RSS 链接和 Manifest 快捷方式仍生成无结尾斜杠的路径，而 Sitemap 带结尾斜杠；这导致搜索引擎收录的 canonical 与实际页面需要一次 301 跳转，且各元数据来源不一致。
- 变更内容：
  - `lib/site.ts`：新增 `pagePath()` 与 `pageUrl()`，按构建模式统一拼接 basePath 与结尾斜杠；保留 `absoluteUrl()` 与 `assetPath()` 处理静态资源、RSS 和 Sitemap 文件路径。
  - `app/sitemap.ts`、`app/feed.xml/route.ts`、`app/robots.ts`：统一使用 `pageUrl()` / `absoluteUrl()` 生成页面与元数据 URL。
  - `app/demo/layout.tsx`、`app/demo/page.tsx`、`app/demo/posts/page.tsx`、`app/demo/about/page.tsx`、`app/demo/posts/[slug]/page.tsx`：canonical、Open Graph、JSON-LD 全部改为 `pageUrl()` 输出。
  - `app/manifest.ts`：快捷方式路径改用 `pagePath()`，在静态导出时指向带 basePath 与结尾斜杠的真实页面。
  - `lib/site.test.ts`：补充 `pagePath` / `pageUrl` 在 Node 与静态模式下的行为测试；新增 `lib/seo.test.ts`，校验 Sitemap 与 RSS 中的文章 URL 在两种模式下完全一致。
- 兼容性：仅修正静态导出下页面 URL 的结尾斜杠与元数据一致性，不改变路由结构、文章格式或构建模式；Node 模式的 URL 输出保持不变，无需迁移。
- 验证结果：`npm run log:evolution` 生成 `evolution-2026-12-30-01.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（7 个测试文件 / 36 项测试）、`npm run build` 与 `npm run check:static` 全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2026-12-30-01/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，且 canonical、RSS 与 Sitemap 的 URL 完全一致。

## 2026-12-31 02:31 CST · 内容层目录指纹缓存与失效机制

- 改进点：性能与安全性。随着每日进化日志持续累积，`getAllPosts()` 每次调用都会同步读取并解析全部 MDX 文件；而单次文章请求中布局（命令式搜索）、页面、元数据、相邻文章等会重复调用内容层多次，在 Node.js 模式下形成线性增长的 I/O 与 frontmatter 解析开销。此外 `getPostBySlug()` 直接按参数拼接文件路径，未限定在文章目录内。
- 变更内容：
  - `lib/posts.ts`：新增按目录指纹（各 `.mdx` 文件名、大小与修改时间）缓存解析结果的 `loadPosts()`；文章新增、删除、重命名或修改时指纹变化并自动重建缓存，重复调用不再读取 MDX 文件。`getAllPosts()` 返回过滤后的新数组，避免调用方意外修改缓存；`getPostBySlug()`、`getFeaturedPost()`、`getAllTags()`、`getAdjacentPosts()` 统一复用缓存。
  - `lib/posts.ts`：`getPostBySlug()` 改为仅在已知文章 slug 中查找，顺带消除按参数拼接路径越界读取的风险。
  - 新增 `lib/posts-cache.test.ts`：在临时内容目录中验证重复读取只解析一次、编辑/新增/删除草稿后缓存及时失效，以及非法 slug 不会读取目录外文件。
  - `README.md`：补充内容缓存特性说明。
- 兼容性：无破坏性变更，文章格式、路由、构建模式与所有导出函数签名保持不变，无需迁移；缓存仅作用于进程内并在文件变化时自动失效。
- 验证结果：`npm run log:evolution` 生成 `evolution-2026-12-31-01.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（8 个测试文件 / 40 项测试）、`npm run build` 与 `npm run check:static` 全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2026-12-31-01/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，且 canonical、RSS 与 Sitemap 的 URL 保持一致。

## 2027-01-01 02:31 CST · 归档页筛选状态可分享与无障碍增强

- 改进点：功能完成度、可访问性与测试覆盖。随着每日进化日志持续累积，归档页成为检索文章的主要入口；但此前只有标签筛选支持 `?tag=` 分享，搜索关键词无法写入地址，标签按钮缺少 `aria-pressed` 选中语义，筛选结果变化也没有面向读屏用户的播报，且浏览器前进/后退不会恢复筛选状态。
- 变更内容：
  - `components/posts-explorer.tsx`：统一解析并同步 `?tag=` 与 `?q=` 两个查询参数；标签切换使用 `pushState` 保留历史记录，关键词输入使用 `replaceState` 避免污染历史；监听 `popstate` 以支持浏览器前进/后退恢复筛选，并忽略未知标签。
  - `components/posts-explorer.tsx`：标签组补充 `role="group"` 与按钮 `aria-pressed`，搜索框改为 `type="search"`（隐藏浏览器原生清除按钮以避免重复），新增 `role="status" aria-live="polite"` 的结果计数提示，让筛选结果对键盘与读屏用户可感知。
  - 新增 `components/posts-explorer.test.tsx`：覆盖标签与关键词筛选、URL 参数同步、地址恢复与历史导航、清空搜索、未知标签与空结果状态。
  - `README.md`：补充归档页可分享筛选链接说明。
- 兼容性：无破坏性变更，原有 `?tag=` 链接、组件 props、路由、文章格式与双模式构建均保持兼容，无需迁移；`q` 为新增的可选查询参数。
- 验证结果：`npm run log:evolution` 生成 `evolution-2027-01-01-01.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（9 个测试文件 / 45 项测试）、`npm run build` 与 `npm run check:static` 全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2027-01-01-01/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，且 canonical、RSS 与 Sitemap 的 URL 保持一致。

## 2027-01-02 02:33 CST · MDX 链接语义与结构化数据安全加固

- 改进点：功能完成度、可访问性与 SEO。此前 `lib/mdx.tsx` 仅按「是否以 `/` 开头」区分站内与外链，导致 `rehype-autolink-headings` 生成的 `#heading` 标题锚点以及 `mailto:` / `tel:` 链接被误判为外链并加上 `target="_blank"`，点击文章内标题会额外打开一个新标签页；外链缺少 `noopener` 与面向读屏用户的新窗口提示，且 `javascript:` / `data:` 等危险协议未被拦截。同时文章 JSON-LD 直接内联 `JSON.stringify` 结果，frontmatter 中的 `</script>` 可能破坏脚本标签；演示博客布局还覆盖了根布局的 RSS `alternates`，导致 `/demo/*` 页面全部缺少 RSS 自动发现链接，根布局的 RSS 地址在静态模式下也未拼接 basePath。
- 变更内容：
  - `lib/mdx.tsx`：新增 `classifyHref()`，按页内锚点、站内路由、外链、联系链接、普通相对链接与不安全协议分类；标题锚点与站内路由保持当前页/客户端跳转，外链固定 `target="_blank" rel="noopener noreferrer"` 并附带 `sr-only` 的「（在新窗口打开）」提示，危险协议降级为纯文本且不输出 `href`，并防止自定义 props 削弱 `rel` / `target`。
  - 新增 `lib/json-ld.ts`：`serializeJsonLd()` 转义 `<`、`>`、`&` 与 Unicode 行分隔符；`app/demo/layout.tsx` 与 `app/demo/posts/[slug]/page.tsx` 改用该函数输出 JSON-LD。
  - `lib/site.ts`：新增 `rssAlternates`，统一由 `absoluteUrl("/feed.xml")` 构造 RSS 自动发现元数据；`app/layout.tsx`、`app/demo/layout.tsx` 及演示站四个页面显式声明，规避 Next.js 按层级浅合并 `alternates` 时 `canonical` 覆盖 `types` 的问题，使官网与演示站在 Node 与静态模式下均输出正确的 `<link rel="alternate" type="application/rss+xml">`。
  - 新增 `lib/mdx.test.tsx` 与 `lib/json-ld.test.ts`，扩展 `lib/seo.test.ts`：覆盖各类链接语义、外链安全属性与读屏提示、危险协议拦截、JSON-LD 转义与 JSON 可解析性，以及双模式下首页与演示站的 RSS 自动发现地址。
  - `README.md`：补充 MDX 链接语义与安全转义 JSON-LD、RSS 自动发现说明。
- 兼容性：无破坏性变更，文章格式、路由、组件 props 与双模式构建均保持不变，无需迁移；仅修正页内锚点误开新标签页、外链安全属性与元数据输出。
- 验证结果：`npm run log:evolution` 生成 `evolution-2027-01-02-01.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（11 个测试文件 / 56 项测试）、`npm run build` 与 `npm run check:static` 全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2027-01-02-01/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，标题锚点不再带 `target="_blank"`，演示站页面包含正确的 RSS 自动发现链接，且 canonical、RSS 与 Sitemap 的 URL 保持一致。

## 2027-01-02 15:08 CST · 自动进化质量门禁与实证校验

- 改进点：功能完成度、开发者体验与流程可靠性。此前自动进化仅靠任务描述约束「不胡言乱语、不假大空」，没有机器可执行的验收标准，容易出现只改文档与日志、记录中引用不存在或未改动的文件、测试数字与实际不符等「假进化」。本次把质量约束固化为可运行的门禁，接入静态检查与 CI，使每次进化必须先有真实功能与测试，再据实记录。
- 变更内容：
  - `scripts/evolution-gate-core.mjs`：新增纯逻辑校验模块，覆盖标题格式与主题具体度、四要素完整度、文件路径真实性与 diff 一致性、实质性功能改动与配套测试门槛、验证声明与产物核对。
  - `scripts/verify-evolution.mjs`：新增 `npm run check:evolution` 命令行入口，自动采集相对上一次提交的差异与未跟踪文件、实跑测试并解析 JSON 报告、核验静态产物后输出可读诊断并按失败码拦截。
  - `scripts/evolution-gate.test.mjs` 与 `vitest.config.mts`：新增 11 项门禁单元测试并扩展测试匹配规则，覆盖空泛标题、虚构或遗漏文件路径、仅文档改动、测试数虚报与产物缺失等反例。
  - `package.json`、`.github/workflows/ci.yml`：将 `check:evolution` 接入 `check:static` 与 CI，使 GitHub Pages 与持续集成均执行同一套质量门禁。
  - `README.md`、`EVOLUTION.md`：修正标题格式文档（统一为 `YYYY-MM-DD HH:MM CST · <主题>`）并补充门禁验收标准说明。
- 兼容性：无破坏性变更，文章格式、路由、构建模式与现有命令保持兼容；仅新增 `check:evolution` 命令并在静态检查链路末尾追加门禁，历史进化记录不受影响，无需迁移。
- 验证结果：`npm run log:evolution` 生成 `evolution-2027-01-02-02.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（12 个测试文件 / 68 项测试）、`npm run build` 与 `npm run check:static`（含 `check:evolution`）全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2027-01-02-02/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，且 canonical、RSS 与 Sitemap 的 URL 保持一致。

## 2027-01-02 15:16 CST · 进化门禁浅克隆兼容性与 CI 诊断

- 改进点：可靠性与开发者体验。质量门禁接入真实 GitHub Actions 后，部署工作流在默认浅克隆（`fetch-depth: 1`）环境下执行 `check:evolution`，因缺少 `HEAD~1` 导致 `git diff HEAD~1 HEAD` 失败，Pages 部署中断；同时脚本在遇到浅克隆时没有可操作的错误提示，难以定位。
- 变更内容：
  - `.github/workflows/ci.yml`、`.github/workflows/deploy-pages.yml`：为 `actions/checkout@v4` 设置 `fetch-depth: 2`，保证门禁在已提交状态下可读取父提交并完成差异校验。
  - `scripts/evolution-gate-core.mjs`：新增 `resolveDiffRange()`，按工作区是否干净与父提交是否存在决定 diff 基准，并在浅克隆下抛出含 `fetch-depth: 2` 修复建议的明确错误。
  - `scripts/verify-evolution.mjs`：通过 `git rev-parse --verify HEAD~1` 探测父提交并调用 `resolveDiffRange()`，避免直接触发难以理解的 git 报错。
  - `scripts/evolution-gate.test.mjs`：新增 1 项测试覆盖脏工作区、完整克隆与浅克隆三种 diff 基准场景。
  - `README.md`：补充 CI / Pages 工作流 `fetch-depth: 2` 依赖说明。
- 兼容性：无破坏性变更，本地已提交与未提交状态下的 `check:evolution` 行为保持兼容；仅修正 CI 浅克隆环境下父提交缺失的问题，无需迁移。
- 验证结果：`npm run log:evolution` 生成 `evolution-2027-01-02-03.mdx`；`npm run typecheck`、`npm run lint`、`npm run test`（12 个测试文件 / 70 项测试）、`npm run build` 与 `npm run check:static`（含 `check:evolution`）全部通过；静态产物 `out/demo/posts/index.html`、`out/demo/posts/evolution-2027-01-02-03/index.html`、`out/feed.xml`、`out/sitemap.xml` 均已包含新文章，且 canonical、RSS 与 Sitemap 的 URL 保持一致。
