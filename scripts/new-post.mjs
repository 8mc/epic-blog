import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("Usage: npm run post -- <kebab-case-slug>");
  process.exit(1);
}

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).formatToParts(new Date());
const date = `${parts.find((part) => part.type === "year").value}-${
  parts.find((part) => part.type === "month").value
}-${parts.find((part) => part.type === "day").value}`;
const filePath = path.join(process.cwd(), "content", "posts", `${slug}.mdx`);
if (fs.existsSync(filePath)) {
  console.error(`Post already exists: ${filePath}`);
  process.exit(1);
}

const template = `---\ntitle: "未命名文章"\nsummary: "在这里写一段简洁的摘要。"\ndate: "${date}"\ntags: ["随笔"]\nfeatured: false\n---\n\n从这里开始写作。\n`;
fs.writeFileSync(filePath, template, "utf8");
console.log(`Created ${filePath}`);
