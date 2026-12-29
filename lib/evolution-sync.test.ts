import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const postsDirectory = path.join(root, "content", "posts");
const evolutionSource = fs.readFileSync(path.join(root, "EVOLUTION.md"), "utf8");
const sections = evolutionSource.split(/^## /m).slice(1);

const dayCounters = new Map<string, number>();
const cases = sections.map((section) => {
  const rawTitle = section.trimEnd().split("\n")[0].trim();
  const date = rawTitle.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? "1970-01-01";
  const dayIndex = (dayCounters.get(date) ?? 0) + 1;
  dayCounters.set(date, dayIndex);
  const sequence = String(dayIndex).padStart(2, "0");
  return {
    rawTitle,
    section,
    slug: `evolution-${date}-${sequence}`,
    titlePrefix: `进化日志 ${date} #${sequence}：`,
  };
});

describe("evolution posts sync", () => {
  it("has evolution entries in EVOLUTION.md", () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  it.each(cases.map((entry, index) => [index, entry] as const))(
    "publishes entry %i with canonical naming",
    (_index, entry) => {
      const body = entry.section.trimEnd().split("\n").slice(1).join("\n").trim();
      if (!body) return;

      const filePath = path.join(postsDirectory, `${entry.slug}.mdx`);
      expect(fs.existsSync(filePath)).toBe(true);

      const { data, content } = matter(fs.readFileSync(filePath, "utf8"));
      expect(data.title.startsWith(entry.titlePrefix)).toBe(true);
      expect(data.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(data.tags).toContain("进化日志");
      expect(data.featured).toBe(false);
      expect(content).toContain(entry.rawTitle);
      expect(content).toContain(body.split("\n")[0].trim());
    },
  );

  it("keeps only canonically named evolution posts", () => {
    const expected = cases.map((entry) => `${entry.slug}.mdx`).sort();
    const actual = fs
      .readdirSync(postsDirectory)
      .filter((fileName) => fileName.startsWith("evolution-"))
      .sort();
    expect(actual).toEqual(expected);
  });
});
