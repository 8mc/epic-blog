import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  resolveDiffRange,
  validateLatestEntry,
  validateSubstantiveDiff,
  validateVerificationClaims,
} from "./evolution-gate-core.mjs";

const root = process.cwd();
const evolutionPath = path.join(root, "EVOLUTION.md");

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}

function shanghaiDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  return `${parts.find((part) => part.type === "year").value}-${
    parts.find((part) => part.type === "month").value
  }-${parts.find((part) => part.type === "day").value}`;
}

function hasParentCommit() {
  try {
    git(["rev-parse", "--verify", "HEAD~1"]);
    return true;
  } catch {
    return false;
  }
}

function collectDiff() {
  const dirty = git(["status", "--porcelain"]).trim().length > 0;
  const range = resolveDiffRange({ dirty, hasParentCommit: hasParentCommit() });
  const changedFiles = git(["diff", "--name-only", ...range])
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const diffText = git(["diff", "--unified=0", ...range]);

  const untrackedPaths = dirty
    ? git(["ls-files", "--others", "--exclude-standard"])
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
  const untrackedFiles = untrackedPaths.map((file) => {
    let added = 1;
    try {
      added = fs
        .readFileSync(path.join(root, file), "utf8")
        .split("\n")
        .filter((line) => line.trim().length > 0).length;
    } catch {
      // 二进制或不可读文件按 1 行计入
    }
    return { file, added };
  });
  return { changedFiles, diffText, untrackedFiles };
}

function readTestReport() {
  const outputFile = path.join(os.tmpdir(), `epic-blog-vitest-${process.pid}.json`);
  try {
    execFileSync("npm", ["run", "test", "--", "--reporter=json", `--outputFile=${outputFile}`], {
      cwd: root,
      encoding: "utf8",
      stdio: "pipe",
    });
    const report = JSON.parse(fs.readFileSync(outputFile, "utf8"));
    return {
      numTestFiles: report.testResults?.length ?? 0,
      numTotalTests: report.numTotalTests,
      numFailedTests: report.numFailedTests,
    };
  } finally {
    fs.rmSync(outputFile, { force: true });
  }
}

function collectArtifacts(slug) {
  if (!slug) return [];
  const canonicalUrl = `https://8mc.github.io/epic-blog/demo/posts/${slug}/`;
  const read = (relativePath) => {
    const fullPath = path.join(root, relativePath);
    return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf8") : null;
  };
  const index = read("out/demo/posts/index.html");
  const post = read(`out/demo/posts/${slug}/index.html`);
  const feed = read("out/feed.xml");
  const sitemap = read("out/sitemap.xml");
  return [
    ["out/demo/posts/index.html", index !== null, index?.includes(slug) ?? false],
    [
      `out/demo/posts/${slug}/index.html`,
      post !== null,
      (post?.includes(canonicalUrl) ?? false) && (post?.includes("进化日志") ?? false),
    ],
    ["out/feed.xml", feed !== null, feed?.includes(canonicalUrl) ?? false],
    ["out/sitemap.xml", sitemap !== null, sitemap?.includes(canonicalUrl) ?? false],
  ];
}

function main() {
  if (!fs.existsSync(evolutionPath)) {
    console.error("EVOLUTION.md 不存在");
    process.exit(1);
  }

  const source = fs.readFileSync(evolutionPath, "utf8");
  const { changedFiles, diffText, untrackedFiles } = collectDiff();
  const allChangedFiles = [...new Set([...changedFiles, ...untrackedFiles])];
  const fileExists = (filePath) => fs.existsSync(path.join(root, filePath));

  const entryCheck = validateLatestEntry({
    source,
    today: shanghaiDate(),
    changedFiles: allChangedFiles,
    fileExists,
  });
  const diffCheck = validateSubstantiveDiff({
    changedFiles: allChangedFiles,
    diffText,
    untrackedFiles,
  });
  const testReport = readTestReport();
  const verificationCheck = validateVerificationClaims({
    body: entryCheck.latest?.body ?? "",
    testReport,
    artifacts: collectArtifacts(entryCheck.latest?.slug),
  });

  const errors = [...entryCheck.errors, ...diffCheck.errors, ...verificationCheck.errors];

  if (errors.length > 0) {
    console.error("自动进化质量门禁未通过：");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.log(
    `自动进化质量门禁通过：${entryCheck.latest.title} | ` +
      `${diffCheck.functionalFiles.length} 个功能文件 / ${diffCheck.totalLines} 行变更 | ` +
      `${diffCheck.testFiles.length} 个测试文件 | ${testReport.numTotalTests} 项测试 | ` +
      `静态产物齐全`,
  );
}

main();
