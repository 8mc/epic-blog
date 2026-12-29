import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

if (process.env.STATIC_EXPORT === "1") {
  const out = path.join(root, "out");
  if (!existsSync(out)) {
    console.error("Static export not found. Run npm run build:static first.");
    process.exit(1);
  }
  writeFileSync(path.join(out, ".nojekyll"), "");
  console.log("Static export prepared for GitHub Pages.");
  process.exit(0);
}

const standalone = path.join(root, ".next", "standalone");
const staticSource = path.join(root, ".next", "static");
const staticTarget = path.join(standalone, ".next", "static");
const publicTarget = path.join(standalone, "public");

if (!existsSync(standalone)) {
  console.error("Standalone build not found. Run npm run build first.");
  process.exit(1);
}

mkdirSync(path.dirname(staticTarget), { recursive: true });
if (existsSync(staticSource)) {
  cpSync(staticSource, staticTarget, { recursive: true });
}
if (existsSync(path.join(root, "public"))) {
  cpSync(path.join(root, "public"), publicTarget, { recursive: true });
}

console.log("Standalone assets prepared.");
