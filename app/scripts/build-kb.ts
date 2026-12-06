/**
 * Compiles app/src/data/kb/halden-rocher/*.md (YAML frontmatter + body) into app/src/data/kb/kb.json.
 * Run from app/: npx tsx scripts/build-kb.ts
 * The frontmatter is a tiny flat subset of YAML (key: value, inline lists, trailing # comments): no package needed.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { KbDoc } from "../src/lib/kb";

const SRC_DIR = join(__dirname, "..", "src", "data", "kb", "halden-rocher");
const OUT_FILE = join(__dirname, "..", "src", "data", "kb", "kb.json");
const BASIS = ["dataset", "estimate", "mixed"] as const;

function stripComment(value: string): string {
  return value.replace(/\s+#.*$/, "").trim();
}

function parseList(value: string): string[] {
  const inner = value.replace(/^\[/, "").replace(/\]$/, "");
  return inner
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function parseFrontmatter(raw: string, file: string): { meta: Record<string, string>; body: string } {
  const match = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = stripComment(kv[2]);
  }
  return { meta, body: match[2].trim() };
}

/** Every .md under SRC_DIR, relative paths (subfolders such as corpus/ included), index.md excluded. */
function listMarkdown(dir = ""): string[] {
  return readdirSync(join(SRC_DIR, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) return listMarkdown(rel);
    return e.name.endsWith(".md") && rel !== "index.md" ? [rel] : [];
  });
}

function toDoc(file: string): KbDoc {
  const { meta, body } = parseFrontmatter(readFileSync(join(SRC_DIR, file), "utf8"), file);
  for (const key of ["id", "title", "department", "tags", "roles", "basis", "updated"]) {
    if (meta[key] === undefined) throw new Error(`${file}: missing "${key}"`);
  }
  const basis = BASIS.find((b) => b === meta.basis);
  if (!basis) throw new Error(`${file}: invalid basis "${meta.basis}"`);
  return {
    id: meta.id,
    title: meta.title.replace(/^["']|["']$/g, ""),
    department: meta.department,
    tags: parseList(meta.tags),
    roles: parseList(meta.roles),
    basis,
    updated: meta.updated,
    body,
  };
}

const files = listMarkdown().sort();
const docs = files.map(toDoc);
const ids = new Set<string>();
for (const d of docs) {
  if (ids.has(d.id)) throw new Error(`duplicate id ${d.id}`);
  ids.add(d.id);
}
writeFileSync(OUT_FILE, JSON.stringify(docs, null, 2) + "\n", "utf8");
console.log(`kb.json: ${docs.length} docs, ${docs.reduce((n, d) => n + d.body.length, 0)} chars`);
