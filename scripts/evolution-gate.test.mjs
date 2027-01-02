import { describe, expect, it } from "vitest";
import {
  bulletContent,
  parseEvolutionEntries,
  resolveDiffRange,
  validateLatestEntry,
  validateSubstantiveDiff,
  validateVerificationClaims,
} from "./evolution-gate-core.mjs";

const existingFiles = new Set([
  "lib/mdx.tsx",
  "lib/mdx.test.tsx",
  "scripts/verify-evolution.mjs",
  "scripts/evolution-gate-core.mjs",
  "scripts/evolution-gate.test.mjs",
  "package.json",
  "README.md",
  "EVOLUTION.md",
  ".github/workflows/ci.yml",
]);
const fileExists = (file) => existingFiles.has(file);

const baseBody = [
  "- 改进点：修复标题锚点误判为外链并补充可机械校验的进化验收门禁。",
  "- 变更内容：`lib/mdx.tsx` 区分链接语义；`lib/mdx.test.tsx` 与 `scripts/evolution-gate-core.mjs` 增加校验逻辑；`package.json` 接入 `check:evolution`。",
  "- 兼容性：无破坏性变更，原有路由、文章格式与构建模式保持不变，无需迁移。",
  "- 验证结果：`npm run typecheck`、`npm run lint`、`npm run test`（11 个测试文件 / 56 项测试）、`npm run build` 与 `npm run check:static` 全部通过。",
].join("\n");

const baseChangedFiles = [
  "lib/mdx.tsx",
  "lib/mdx.test.tsx",
  "scripts/evolution-gate-core.mjs",
  "package.json",
  "EVOLUTION.md",
  "content/posts/evolution-2027-01-02-02.mdx",
];

const baseDiff = [
  "diff --git a/lib/mdx.tsx b/lib/mdx.tsx",
  "--- a/lib/mdx.tsx",
  "+++ b/lib/mdx.tsx",
  "+export function classifyHref() {}",
  "+export function createMDXComponents() {}",
  "+export function isExternal() {}",
  "+export function isUnsafe() {}",
  "-return null;",
  "diff --git a/lib/mdx.test.tsx b/lib/mdx.test.tsx",
  "--- a/lib/mdx.test.tsx",
  "+++ b/lib/mdx.test.tsx",
  "+it('works', () => {});",
  "+it('handles anchors', () => {});",
  "+it('blocks unsafe protocols', () => {});",
  "+",
].join("\n");

const artifacts = [
  ["out/demo/posts/index.html", true, true],
  ["out/demo/posts/evolution-2027-01-02-02/index.html", true, true],
  ["out/feed.xml", true, true],
  ["out/sitemap.xml", true, true],
];

function runLatestEntry(overrides = {}) {
  return validateLatestEntry({
    source: `## 2027-01-02 15:05 CST · MDX 链接语义与进化验收门禁\n\n${baseBody}`,
    today: "2027-01-02",
    changedFiles: baseChangedFiles,
    fileExists,
    ...overrides,
  });
}

describe("evolution gate core", () => {
  it("resolves diff range for dirty tree, full clone and shallow clone", () => {
    expect(resolveDiffRange({ dirty: true, hasParentCommit: false })).toEqual(["HEAD"]);
    expect(resolveDiffRange({ dirty: false, hasParentCommit: true })).toEqual(["HEAD~1", "HEAD"]);
    expect(() => resolveDiffRange({ dirty: false, hasParentCommit: false })).toThrow(
      "fetch-depth: 2",
    );
  });

  it("parses chronological entries with per-day sequence", () => {
    const entries = parseEvolutionEntries(
      "## 2027-01-02 02:33 CST · 第一项改进\n\n正文\n\n## 2027-01-02 15:05 CST · 第二项改进\n\n正文",
    );
    expect(entries).toHaveLength(2);
    expect(entries[0].slug).toBe("evolution-2027-01-02-01");
    expect(entries[1].slug).toBe("evolution-2027-01-02-02");
    expect(entries[1].topic).toBe("第二项改进");
  });

  it("accepts a concrete, consistent evolution record", () => {
    expect(runLatestEntry().errors).toEqual([]);
  });

  it("reads multi-line sub-bullets inside a section", () => {
    const body =
      "- 变更内容：\n  - `lib/mdx.tsx` 区分链接语义。\n  - `lib/mdx.test.tsx` 补充测试。\n- 兼容性：无破坏性变更。";
    expect(bulletContent(body, "变更内容")).toContain("`lib/mdx.tsx`");
    expect(bulletContent(body, "变更内容")).toContain("`lib/mdx.test.tsx`");
    expect(bulletContent(body, "变更内容")).not.toContain("兼容性");
  });

  it("rejects vague or non-standard titles", () => {
    expect(
      runLatestEntry({
        source: `## 2027-01-02 进化日志\n\n${baseBody}`,
      }).errors,
    ).toContain('条目标题不符合 "YYYY-MM-DD HH:MM CST · <主题>" 格式：2027-01-02 进化日志');
    expect(
      runLatestEntry({ source: `## 2027-01-02 15:05 CST · v0.3.4\n\n${baseBody}` }).errors,
    ).toContain("主题不能只写版本号");
    expect(
      runLatestEntry({ source: `## 2027-01-02 15:05 CST · 进化日志 001\n\n${baseBody}` }).errors,
    ).toContain("主题不能以「进化日志」开头");
    expect(
      runLatestEntry({ source: `## 2027-01-02 15:05 CST · 优化\n\n${baseBody}` }).errors,
    ).toContain("主题过短，缺少具体信息");
  });

  it("requires all four detailed sections", () => {
    const result = runLatestEntry({
      source: "## 2027-01-02 15:05 CST · 具体的功能改进\n\n- 改进点：随便写写",
    });
    expect(result.errors.some((error) => error.includes("「变更内容」"))).toBe(true);
    expect(result.errors.some((error) => error.includes("「兼容性」"))).toBe(true);
    expect(result.errors.some((error) => error.includes("「验证结果」"))).toBe(true);
  });

  it("rejects fabricated or non-existent file references", () => {
    const result = runLatestEntry({
      source: `## 2027-01-02 15:05 CST · 具体的功能改进\n\n${baseBody.replace(
        "`package.json`",
        "`lib/figma-sync.ts`",
      )}`,
    });
    expect(result.errors).toContain("「变更内容」引用了不存在的文件：lib/figma-sync.ts");

    const unchanged = runLatestEntry({
      changedFiles: baseChangedFiles.filter((f) => f !== "package.json"),
    });
    expect(unchanged.errors).toContain("「变更内容」声称修改了本次未变更的文件：package.json");
  });

  it("rejects undocumented functional changes", () => {
    const result = runLatestEntry({
      changedFiles: [...baseChangedFiles, ".github/workflows/ci.yml"],
    });
    expect(result.errors).toContain("本次变更了 .github/workflows/ci.yml，但「变更内容」未提及");
  });

  it("requires substantive functional changes and accompanying tests", () => {
    const docOnly = validateSubstantiveDiff({
      changedFiles: ["README.md", "EVOLUTION.md", "content/posts/evolution-2027-01-02-02.mdx"],
      diffText: "",
      untrackedFiles: [],
    });
    expect(docOnly.errors.some((error) => error.includes("缺少实质性功能改动"))).toBe(true);
    expect(docOnly.errors.some((error) => error.includes("缺少配套测试"))).toBe(true);

    const noTests = validateSubstantiveDiff({
      changedFiles: ["lib/mdx.tsx"],
      diffText: baseDiff.split("diff --git a/lib/mdx.test.tsx")[0],
      untrackedFiles: [],
    });
    expect(noTests.errors.some((error) => error.includes("缺少配套测试"))).toBe(true);

    const valid = validateSubstantiveDiff({
      changedFiles: ["lib/mdx.tsx", "lib/mdx.test.tsx"],
      diffText: baseDiff,
      untrackedFiles: [],
    });
    expect(valid.errors).toEqual([]);
    expect(valid.totalLines).toBe(5);
  });

  it("accepts untracked file descriptors in entry consistency checks", () => {
    const result = runLatestEntry({
      changedFiles: baseChangedFiles.map((file) => ({ file, added: 10 })),
    });
    expect(result.errors).toEqual([]);
  });

  it("counts real added lines in newly created files", () => {
    const result = validateSubstantiveDiff({
      changedFiles: ["scripts/evolution-gate-core.mjs", "scripts/evolution-gate.test.mjs"],
      diffText: "",
      untrackedFiles: [
        { file: "scripts/evolution-gate-core.mjs", added: 20 },
        { file: "scripts/evolution-gate.test.mjs", added: 15 },
      ],
    });
    expect(result.errors).toEqual([]);
    expect(result.totalLines).toBe(20);
  });

  it("cross-checks claimed test counts and generated static artifacts", () => {
    const report = { numTestFiles: 11, numTotalTests: 56, numFailedTests: 0 };
    expect(
      validateVerificationClaims({ body: baseBody, testReport: report, artifacts }).errors,
    ).toEqual([]);

    const inflated = validateVerificationClaims({
      body: baseBody.replace("56 项测试", "99 项测试"),
      testReport: report,
      artifacts,
    });
    expect(inflated.errors).toContain("「验证结果」声称 99 项测试，实际为 56");

    const missing = validateVerificationClaims({
      body: baseBody,
      testReport: report,
      artifacts: artifacts.map(([label, exists, contains], index) =>
        index === 2 ? [label, false, false] : [label, exists, contains],
      ),
    });
    expect(missing.errors).toContain("静态产物未生成：out/feed.xml");
  });
});
