// Boost-X entry: validate POSTS.json and emit a deterministic summary.
// Stdlib only, no network. Runs the same on every invocation.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length > 4) {
  throw new Error("posts must be an array of at most 4 entries");
}

const pattern = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const rows: string[] = [];
let placeholders = 0;
for (const entry of posts) {
  if (typeof entry !== "string") throw new Error("each post must be a string");
  if (pattern.test(entry)) {
    rows.push(`post ${entry}`);
  } else if (entry.startsWith("PLACEHOLDER")) {
    placeholders += 1;
    rows.push(`placeholder ${placeholders}`);
  } else {
    throw new Error(`unrecognised post entry: ${entry}`);
  }
}

const summary = [
  "boost-x-daily-20261216-2000",
  `entries ${posts.length}`,
  `placeholders ${placeholders}`,
  ...rows,
  "",
].join("\n");

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw.endsWith("\n") ? raw : raw + "\n");
writeFileSync(join(outDir, "summary.txt"), summary);
process.stdout.write(summary);
