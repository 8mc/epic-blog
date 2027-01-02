/**
 * 自动进化质量门禁的纯逻辑，供 scripts/verify-evolution.mjs 与单元测试复用。
 * 目标：把「不胡言乱语、不假大空、有实质功能」变成可机械校验的硬约束。
 */

export const TITLE_PATTERN = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) CST · (.+)$/;

export const FUNCTIONAL_PREFIXES = [
  "app/",
  "components/",
  "lib/",
  "scripts/",
  "public/",
  ".github/",
];

export const KNOWN_ROOT_FILES = new Set([
  "package.json",
  "next.config.ts",
  "postcss.config.mjs",
  "eslint.config.mjs",
  "prettier.config.mjs",
  "vitest.config.mts",
  "vitest.setup.ts",
  "tsconfig.json",
  "mdx-components.tsx",
  "Dockerfile",
  "docker-compose.yml",
  ".env.example",
  ".gitignore",
  ".dockerignore",
  "SECURITY.md",
  "README.md",
  "EVOLUTION.md",
]);

export const IGNORED_PATHS = new Set([
  "package-lock.json",
  "tsconfig.tsbuildinfo",
  "next-env.d.ts",
]);

/** 根据工作区状态与是否存在父提交，确定质量门禁的 diff 基准。 */
export function resolveDiffRange({ dirty, hasParentCommit }) {
  if (dirty) return ["HEAD"];
  if (!hasParentCommit) {
    throw new Error(
      "浅克隆缺少 HEAD~1：请在 actions/checkout 中设置 fetch-depth: 2，或先补全父提交后再运行 check:evolution",
    );
  }
  return ["HEAD~1", "HEAD"];
}

export function isGeneratedPost(fileName) {
  return /^content\/posts\/evolution-\d{4}-\d{2}-\d{2}-\d{2}\.mdx$/.test(fileName);
}

export function isTestFile(fileName) {
  return /\.test\.[cm]?[jt]sx?$/.test(fileName);
}

export function isFunctionalFile(fileName) {
  return (
    FUNCTIONAL_PREFIXES.some((prefix) => fileName.startsWith(prefix)) ||
    (KNOWN_ROOT_FILES.has(fileName) &&
      !["README.md", "EVOLUTION.md", "SECURITY.md"].includes(fileName))
  );
}

export function parseEvolutionEntries(source) {
  const counters = new Map();
  return source
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [headingLine, ...rest] = section.trimEnd().split("\n");
      const title = headingLine.trim();
      const match = TITLE_PATTERN.exec(title);
      const date = match?.[1] ?? "";
      const sequence = String((counters.get(date) ?? 0) + 1).padStart(2, "0");
      counters.set(date, (counters.get(date) ?? 0) + 1);
      return {
        title,
        date,
        time: match?.[2] ?? "",
        topic: match?.[3]?.trim() ?? "",
        body: rest.join("\n").trim(),
        slug: date ? `evolution-${date}-${sequence}` : "",
      };
    });
}

/** 读取顶层 `- 标签：...` 及其后续缩进子行的完整内容，直到下一个顶层条目。 */
export function bulletContent(body, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefix = new RegExp(`^-\\s+${escaped}：`);
  const lines = body.split("\n");
  const start = lines.findIndex((line) => prefix.test(line));
  if (start === -1) return "";

  const collected = [lines[start].replace(prefix, "").trim()];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^-\s+\S/.test(lines[i])) break;
    if (lines[i].trim()) collected.push(lines[i].trim());
  }
  return collected.join("\n").trim();
}

/** 从变更内容中提取反引号包裹的仓库文件路径。 */
export function extractReferencedPaths(text) {
  const paths = new Set();
  for (const match of text.matchAll(/`([^`]+)`/g)) {
    const raw = match[1].trim().replace(/:\d+(?:-\d+)?$/, "");
    if (!raw || /\s/.test(raw) || raw.includes("*")) continue;
    const isPrefixed = FUNCTIONAL_PREFIXES.some((prefix) => raw.startsWith(prefix));
    const isRootFile =
      KNOWN_ROOT_FILES.has(raw) || raw === "content/posts" || raw.startsWith("content/posts/");
    if (isPrefixed || isRootFile) paths.add(raw);
  }
  return [...paths];
}

export function validateLatestEntry({ source, today, changedFiles, fileExists }) {
  const entries = parseEvolutionEntries(source);
  const errors = [];
  const latest = entries[entries.length - 1];

  if (!latest)
    return { errors: ["EVOLUTION.md 中没有进化条目"], latest: null, referencedPaths: [] };

  if (!TITLE_PATTERN.test(latest.title)) {
    errors.push(`条目标题不符合 "YYYY-MM-DD HH:MM CST · <主题>" 格式：${latest.title}`);
  }
  if (latest.topic.length < 6) errors.push("主题过短，缺少具体信息");
  if (latest.topic.startsWith("进化日志")) errors.push("主题不能以「进化日志」开头");
  if (/^(?:v?\d+(?:\.\d+)*)$/i.test(latest.topic)) errors.push("主题不能只写版本号");
  if (today && latest.date > today)
    errors.push(`条目日期 ${latest.date} 晚于当前上海日期 ${today}`);
  for (let i = 1; i < entries.length; i += 1) {
    if (entries[i].date < entries[i - 1].date) {
      errors.push(`条目日期顺序倒退：${entries[i].title}`);
    }
  }

  const sections = [
    ["改进点", 20],
    ["变更内容", 40],
    ["兼容性", 10],
    ["验证结果", 30],
  ];
  for (const [label, minLength] of sections) {
    const content = bulletContent(latest.body, label);
    if (content.length < minLength) {
      errors.push(`缺少详尽「${label}」说明（至少 ${minLength} 字）`);
    }
  }

  const changesSection = bulletContent(latest.body, "变更内容");
  const referencedPaths = extractReferencedPaths(changesSection);
  const normalizedChanged = changedFiles.map((item) =>
    typeof item === "string" ? item : item.file,
  );
  const changedSet = new Set(normalizedChanged);

  if (referencedPaths.length < 3) {
    errors.push("「变更内容」至少需要引用 3 个具体的仓库文件路径，禁止空泛描述");
  }
  for (const filePath of referencedPaths) {
    if (filePath.endsWith("/")) continue;
    if (!fileExists(filePath)) {
      errors.push(`「变更内容」引用了不存在的文件：${filePath}`);
    } else if (!changedSet.has(filePath)) {
      errors.push(`「变更内容」声称修改了本次未变更的文件：${filePath}`);
    }
  }

  // 任何功能性改动（含测试）都必须在记录中点名，防止实际改动与说明脱节。
  const undocumented = normalizedChanged.filter(
    (file) =>
      (isFunctionalFile(file) || isTestFile(file)) &&
      !IGNORED_PATHS.has(file) &&
      !referencedPaths.includes(file) &&
      !referencedPaths.some((ref) => ref.endsWith("/") && file.startsWith(ref)),
  );
  for (const file of undocumented) {
    errors.push(`本次变更了 ${file}，但「变更内容」未提及`);
  }

  return { errors, latest, referencedPaths };
}

export function validateSubstantiveDiff({ changedFiles, diffText, untrackedFiles = [] }) {
  const errors = [];
  const changedLines = new Map();

  let currentFile = null;
  for (const line of diffText.split("\n")) {
    if (line.startsWith("+++ b/")) {
      currentFile = line.slice(6);
    } else if (line.startsWith("--- a/")) {
      currentFile = null;
    } else if (currentFile && (line.startsWith("+") || line.startsWith("-"))) {
      if (line.startsWith("+++") || line.startsWith("---")) continue;
      const entry = changedLines.get(currentFile) ?? { added: 0, removed: 0 };
      if (line.startsWith("+")) entry.added += 1;
      else entry.removed += 1;
      changedLines.set(currentFile, entry);
    }
  }

  for (const item of untrackedFiles) {
    const file = typeof item === "string" ? item : item.file;
    const added = typeof item === "string" ? 1 : item.added;
    if (changedLines.has(file)) continue;
    changedLines.set(file, { added, removed: 0 });
  }

  const functional = [...changedLines.entries()].filter(
    ([file, count]) =>
      isFunctionalFile(file) &&
      !isTestFile(file) &&
      !IGNORED_PATHS.has(file) &&
      count.added + count.removed > 0,
  );
  const totalLines = functional.reduce((sum, [, count]) => sum + count.added + count.removed, 0);
  if (functional.length === 0 || totalLines < 5) {
    errors.push(
      `缺少实质性功能改动：需至少修改 1 个功能文件且累计增删 >= 5 行（当前 ${functional.length} 个文件 / ${totalLines} 行）`,
    );
  }

  const tests = [...changedLines.entries()].filter(
    ([file, count]) => isTestFile(file) && count.added >= 3,
  );
  if (tests.length === 0) {
    errors.push("缺少配套测试：本次进化需新增或扩充至少 3 行有效测试代码");
  }

  return {
    errors,
    changedFiles,
    functionalFiles: functional.map(([file]) => file),
    testFiles: tests.map(([file]) => file),
    totalLines,
  };
}

export function validateVerificationClaims({ body, testReport, artifacts }) {
  const errors = [];
  const requiredCommands = ["typecheck", "lint", "test", "build"];
  for (const command of requiredCommands) {
    if (!body.toLowerCase().includes(command)) {
      errors.push(`「验证结果」未说明 ${command} 的执行情况`);
    }
  }

  const suiteMatch = /(\d+)\s*个测试文件\s*\/\s*(\d+)\s*项测试/.exec(body);
  const testMatch = /(\d+)\s*项测试/.exec(body);
  if (testReport) {
    if (suiteMatch && Number(suiteMatch[1]) !== testReport.numTestFiles) {
      errors.push(
        `「验证结果」声称 ${suiteMatch[1]} 个测试文件，实际为 ${testReport.numTestFiles}`,
      );
    }
    const claimedTests = suiteMatch
      ? Number(suiteMatch[2])
      : testMatch
        ? Number(testMatch[1])
        : null;
    if (claimedTests !== null && claimedTests !== testReport.numTotalTests) {
      errors.push(`「验证结果」声称 ${claimedTests} 项测试，实际为 ${testReport.numTotalTests}`);
    }
  }

  for (const [label, exists, contains] of artifacts) {
    if (!exists) errors.push(`静态产物未生成：${label}`);
    else if (!contains) errors.push(`静态产物未包含本次文章：${label}`);
  }

  return { errors };
}
