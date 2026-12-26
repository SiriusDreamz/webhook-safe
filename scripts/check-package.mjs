import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const consumer = mkdtempSync(join(tmpdir(), "webhook-safe-consumer-"));
const fromRoot = relative(root, consumer);
const npm = (...args) => execFileSync("npm", args, { cwd: consumer, stdio: "inherit" });
const runNode = (...args) => execFileSync(process.execPath, args, { cwd: consumer, encoding: "utf8" });

try {
  assert.ok(isAbsolute(fromRoot) || fromRoot.startsWith(`..${sep}`),
    "The consumer must be outside the repository so it cannot see repository dependencies");
  const [pack] = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", consumer], {
    cwd: root,
    encoding: "utf8",
  }));
  writeFileSync(join(consumer, "package.json"), JSON.stringify({ private: true, type: "module" }));
  const installFlags = ["--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock"];
  npm("install", ...installFlags, "--omit=optional", join(consumer, pack.filename));
  for (const peer of ["pg", "redis"]) {
    assert.ok(!existsSync(join(consumer, "node_modules", peer)), `Unexpected optional peer ${peer}`);
  }

  const quickstart = readFileSync(join(root, "docs/quickstart.md"), "utf8");
  const demo = /^## Try it locally in two minutes\r?\n[\s\S]*?^```js\r?\n([\s\S]*?)^```/m.exec(quickstart)?.[1];
  assert.ok(demo, "The runnable JavaScript demo is missing from the quick start");
  writeFileSync(join(consumer, "demo.mjs"), demo);
  assert.equal(runNode("demo.mjs").trim().replaceAll("\r\n", "\n"),
    "Handling: demo.created\nprocessed\nduplicate");
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const readmeDemo = /^### Node\.js\r?\n[\s\S]*?^```js\r?\n([\s\S]*?)^```/m.exec(readme)?.[1];
  assert.equal(readmeDemo, demo, "The npm README and quick-start demos must match");
  console.log("Installed tarball ran the quick start without Redis or PostgreSQL clients.");

  const { packages } = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
  const pinned = (...names) => names.map(name => `${name}@${packages[`node_modules/${name}`].version}`);
  const typecheck = file => runNode(join(consumer, "node_modules/typescript/bin/tsc"), "--noEmit", "--strict",
    "--target", "ES2022", "--module", "NodeNext", file);

  npm("install", ...installFlags, "--omit=optional", ...pinned("typescript", "@types/node"));
  for (const peer of ["pg", "redis"]) {
    assert.ok(!existsSync(join(consumer, "node_modules", peer)), `Unexpected optional peer ${peer}`);
  }
  writeFileSync(join(consumer, "memory.mts"), `
import { handleWebhook, handleWebhookWithOutcome, MemoryStore, type WebhookProcessingOutcome } from "webhook-safe";

const result: Promise<"processed" | "duplicate"> = handleWebhook({ id: "demo" }, {
  store: new MemoryStore(),
  getKey: event => event.id,
  handler: async () => {},
});
void result;
const outcome: Promise<WebhookProcessingOutcome> = handleWebhookWithOutcome({ id: "demo" }, {
  store: new MemoryStore(),
  getKey: event => event.id,
  handler: async () => {},
});
void outcome;
`);
  typecheck("memory.mts");
  console.log("Installed tarball typechecked in a strict NodeNext consumer without store clients.");

  npm("install", ...installFlags, ...pinned("pg", "@types/pg", "redis"));
  writeFileSync(join(consumer, "consumer.mts"), `
import { Pool } from "pg";
import { createClient } from "redis";
import { handleWebhook, MemoryStore, PostgresStore, RedisStore, type IdempotencyStore } from "webhook-safe";

const stores: IdempotencyStore[] = [
  new MemoryStore(),
  new RedisStore(createClient()),
  new PostgresStore(new Pool()),
];
const result: Promise<"processed" | "duplicate"> = handleWebhook({ id: "demo" }, {
  store: stores[0],
  getKey: event => event.id,
  handler: async () => {},
});
void result;
`);
  typecheck("consumer.mts");
  console.log("Installed tarball typechecked in a strict NodeNext consumer with both store clients.");
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
