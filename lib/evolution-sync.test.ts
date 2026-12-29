import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const evolutionSource = fs.readFileSync(path.join(root, "EVOLUTION.md"), "utf8");
const sections = evolutionSource.split(/^## /m).slice(1);

function expectedSlug(rawTitle: string, date: string) {
  const hash = crypto.createHash("sha256").update(rawTitle).digest("hex").slice(0, 8);
  const timeMatch = rawTitle.match(/\b(\d{1,2}):(\d{2})\b/);
  const time = timeMatch ? `${timeMatch[1].padStart(2, "0")}${timeMatch[2]}` : "0000";
  return `evolution-${date}-${time}-${hash}`;
}

describe("evolution posts sync", () => {
  it("has evolution entries in EVOLUTION.md", () => {
    expect(sections.length).toBeGreaterThan(0);
  });

  it.each(sections.map((section, index) => [index, section] as const))(
    "publishes entry %i as a demo blog post",
    (_index, section) => {
      const [headingLine, ...rest] = section.trimEnd().split("\n");
      const rawTitle = headingLine.trim();
      const body = rest.join("\n").trim();
      if (!body) return;

      const date = rawTitle.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? "1970-01-01";
      const filePath = path.join(root, "content", "posts", `${expectedSlug(rawTitle, date)}.mdx`);
      expect(fs.existsSync(filePath)).toBe(true);

      const { data, content } = matter(fs.readFileSync(filePath, "utf8"));
      expect(data.title).toMatch(/^进化日志：/);
      expect(data.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(data.tags).toContain("进化日志");
      expect(data.featured).toBe(false);
      expect(content).toContain(rawTitle);
      expect(content).toContain(body.split("\n")[0].trim());
    },
  );
});
