import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const evolutionPath = path.join(root, "EVOLUTION.md");
const postsDirectory = path.join(root, "content", "posts");
const GENERATED_POST_PATTERN =
  /^evolution-\d{4}-\d{2}-\d{2}-(?:\d{2}|(?:\d{4}-)?[0-9a-f]{8})\.mdx$/;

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

function parseEntry(section, dayIndex) {
  const [headingLine, ...rest] = section.trimEnd().split("\n");
  const body = rest.join("\n").trim();
  const rawTitle = headingLine.trim();
  const date = rawTitle.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? shanghaiDate();
  const sequence = String(dayIndex).padStart(2, "0");
  const withoutDate =
    rawTitle
      .replace(/^\d{4}-\d{2}-\d{2}(?:\s+\d{1,2}:\d{2}(?:\s+[A-Z]+)?)?\s*[·•:：\-–—]\s*/, "")
      .trim() || rawTitle;
  const topic = withoutDate.replace(/^进化日志\s*[·:：\-–—]\s*/, "").trim() || withoutDate;

  const firstBullet = body.split("\n").find((line) => /^-\s+\S/.test(line));
  const plainSummary = (firstBullet ?? body)
    .replace(/^-\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
  const summary =
    plainSummary.length > 90 ? `${plainSummary.slice(0, 90).trimEnd()}…` : plainSummary;

  return {
    rawTitle,
    title: `进化日志 ${date} #${sequence}：${topic}`,
    summary: summary || "记录 Epic Blog 的一次自动进化。",
    date,
    slug: `evolution-${date}-${sequence}`,
    body,
  };
}

function renderPost(entry) {
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(entry.title)}`,
    `summary: ${JSON.stringify(entry.summary)}`,
    `date: ${JSON.stringify(entry.date)}`,
    'tags: ["进化日志", "项目进展"]',
    "featured: false",
    "---",
    "",
  ].join("\n");

  const content = [
    "> 本文由自动进化流程从 `EVOLUTION.md` 同步生成，记录 Epic Blog 的一次真实演进。",
    "",
    `## ${entry.rawTitle}`,
    "",
    entry.body,
    "",
    "完整历史见仓库根目录的 `EVOLUTION.md`，每次进化的代码变更都会同步到这里。",
    "",
  ].join("\n");

  return `${frontmatter}\n${content}`;
}

function main() {
  if (!fs.existsSync(evolutionPath)) {
    console.error("EVOLUTION.md not found");
    process.exit(1);
  }
  fs.mkdirSync(postsDirectory, { recursive: true });

  const source = fs.readFileSync(evolutionPath, "utf8");
  const dayCounters = new Map();
  const entries = source
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const date = section.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? shanghaiDate();
      const dayIndex = (dayCounters.get(date) ?? 0) + 1;
      dayCounters.set(date, dayIndex);
      return parseEntry(section, dayIndex);
    })
    .filter((entry) => entry.body.length > 0);

  const expectedFiles = new Set(entries.map((entry) => `${entry.slug}.mdx`));
  let created = 0;
  let updated = 0;
  let removed = 0;

  for (const fileName of fs.readdirSync(postsDirectory)) {
    if (GENERATED_POST_PATTERN.test(fileName) && !expectedFiles.has(fileName)) {
      fs.unlinkSync(path.join(postsDirectory, fileName));
      removed += 1;
      console.log(`removed ${fileName}`);
    }
  }

  for (const entry of entries) {
    const target = path.join(postsDirectory, `${entry.slug}.mdx`);
    const rendered = renderPost(entry);
    const previous = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : null;
    if (previous === rendered) continue;

    fs.writeFileSync(target, rendered, "utf8");
    if (previous === null) created += 1;
    else updated += 1;
    console.log(`${previous === null ? "created" : "updated"} ${entry.slug}.mdx`);
  }

  console.log(
    `Evolution posts synced: ${created} created, ${updated} updated, ${removed} removed, ${entries.length} total`,
  );
}

main();
