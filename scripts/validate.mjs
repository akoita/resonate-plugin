#!/usr/bin/env node
// Validates the Resonate plugin: both manifests, the marketplace files, the
// MCP server reference and every skill. No dependencies; run with Node 20+.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const errors = [];
const fail = (message) => errors.push(message);
const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(join(root, path), "utf8"));
  } catch (error) {
    fail(`${path}: ${error.message}`);
    return null;
  }
};

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Tools that take payment live on Resonate's producer endpoint and must never
// be referenced by this plugin (free actions only).
const PAID_TOOLS = ["stem.quote", "stem.download"];
const SECRET = /(api[_-]?key|secret|token|password|bearer)\s*[:=]\s*["']?[A-Za-z0-9_\-]{12,}/i;

const claudeMarket = readJson(".claude-plugin/marketplace.json");
const codexMarket = readJson(".agents/plugins/marketplace.json");
const entries = [];
if (claudeMarket) {
  if (!NAME.test(claudeMarket.name ?? "")) fail(".claude-plugin/marketplace.json: bad name");
  if (!claudeMarket.owner?.name) fail(".claude-plugin/marketplace.json: owner.name is required");
  for (const p of claudeMarket.plugins ?? []) entries.push({ name: p.name, path: p.source, file: ".claude-plugin/marketplace.json" });
}
if (codexMarket) {
  for (const p of codexMarket.plugins ?? []) {
    const path = typeof p.source === "string" ? p.source : p.source?.path;
    if (!p.policy?.installation || !p.policy?.authentication) fail(`.agents/plugins/marketplace.json: ${p.name} needs policy.installation and policy.authentication`);
    if (!p.category) fail(`.agents/plugins/marketplace.json: ${p.name} needs a category`);
    entries.push({ name: p.name, path, file: ".agents/plugins/marketplace.json" });
  }
}
if (!entries.length) fail("no plugin is listed in a marketplace file");

for (const entry of entries) {
  if (typeof entry.path !== "string" || !entry.path.startsWith("./") || entry.path.includes("..")) {
    fail(`${entry.file}: ${entry.name} source must be a ./ path inside the repository`);
    continue;
  }
  const dir = join(root, entry.path);
  if (!existsSync(dir)) {
    fail(`${entry.file}: ${entry.path} does not exist`);
    continue;
  }
  checkPlugin(entry, dir);
}

function checkPlugin(entry, dir) {
  const rel = relative(root, dir);
  const claude = readJson(join(rel, ".claude-plugin/plugin.json"));
  const codex = readJson(join(rel, ".codex-plugin/plugin.json"));
  for (const [label, manifest] of [["Claude", claude], ["Codex", codex]]) {
    if (!manifest) continue;
    if (manifest.name !== entry.name) fail(`${rel}: ${label} manifest name "${manifest.name}" differs from the marketplace entry "${entry.name}"`);
    if (!NAME.test(manifest.name ?? "")) fail(`${rel}: ${label} manifest name must be kebab-case`);
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) fail(`${rel}: ${label} manifest needs a semver version`);
    if (!manifest.description) fail(`${rel}: ${label} manifest needs a description`);
    if (!manifest.author?.name) fail(`${rel}: ${label} manifest needs author.name`);
    if (!manifest.license && !existsSync(join(dir, "LICENSE"))) fail(`${rel}: ${label} needs a licence`);
  }
  if (claude && codex && claude.version !== codex.version) fail(`${rel}: the two manifests have different versions`);
  if (codex) {
    const ui = codex.interface ?? {};
    for (const key of ["displayName", "shortDescription", "longDescription", "developerName", "category", "composerIcon", "logo"]) {
      if (!ui[key]) fail(`${rel}: Codex interface.${key} is required`);
    }
    if (!Array.isArray(ui.capabilities)) fail(`${rel}: Codex interface.capabilities must be an array`);
    for (const key of ["composerIcon", "logo"]) {
      if (ui[key] && !existsSync(join(dir, ui[key]))) fail(`${rel}: ${ui[key]} does not exist`);
    }
    if ((codex.keywords ?? []).length > 25) fail(`${rel}: at most 25 keywords`);
  }

  const mcp = readJson(join(rel, ".mcp.json"));
  const servers = Object.entries(mcp?.mcpServers ?? {});
  if (servers.length !== 1) fail(`${rel}: .mcp.json must reference exactly one server`);
  for (const [name, server] of servers) {
    if (server.type !== "http") fail(`${rel}: server ${name} must be type "http" (remote)`);
    let url;
    try {
      url = new URL(server.url);
    } catch {
      fail(`${rel}: server ${name} has no valid url`);
      continue;
    }
    if (url.protocol !== "https:") fail(`${rel}: server ${name} must use https`);
    if (!url.pathname.endsWith("/mcp")) fail(`${rel}: server ${name} must point at the listener endpoint /mcp, never /mcp/pro`);
    if (url.username || url.password || url.search) fail(`${rel}: server ${name} url must carry no credentials or query`);
    if (server.headers || server.env) fail(`${rel}: server ${name} must not carry headers or env (secrets)`);
  }

  const readme = existsSync(join(dir, "README.md")) ? readFileSync(join(dir, "README.md"), "utf8") : "";
  const words = readme.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
  if (words < 40) fail(`${rel}: README.md needs at least 40 words`);

  const skillsDir = join(dir, "skills");
  const skills = existsSync(skillsDir) ? readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory()) : [];
  if (!skills.length) fail(`${rel}: at least one skill is expected`);
  for (const skill of skills) {
    const file = join(skillsDir, skill, "SKILL.md");
    if (!existsSync(file)) {
      fail(`${rel}/skills/${skill}: SKILL.md is missing`);
      continue;
    }
    const text = readFileSync(file, "utf8");
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
    if (!front) {
      fail(`${rel}/skills/${skill}: SKILL.md needs YAML frontmatter`);
      continue;
    }
    const field = (key) => new RegExp(`^${key}:\\s*(.+)$`, "m").exec(front[1])?.[1]?.trim();
    if (field("name") !== skill) fail(`${rel}/skills/${skill}: frontmatter name must equal the folder name`);
    const description = field("description") ?? "";
    if (!description || description.length > 1024) fail(`${rel}/skills/${skill}: description is required, at most 1024 characters`);
  }

  for (const file of walk(dir)) {
    if (/\.(png|jpe?g|gif|webp|ico)$/i.test(file)) continue;
    const text = readFileSync(file, "utf8");
    for (const tool of PAID_TOOLS) if (text.includes(tool)) fail(`${relative(root, file)}: references the paid tool ${tool}`);
    if (SECRET.test(text)) fail(`${relative(root, file)}: looks like it holds a secret`);
  }
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem${errors.length === 1 ? "" : "s"}:`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`✓ ${entries.length} marketplace entr${entries.length === 1 ? "y" : "ies"} and their plugin are valid`);
