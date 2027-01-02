import assert from "node:assert/strict";
import { closeSync, mkdtempDisposableSync, openSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { WASI } from "node:wasi";
import { precompile } from "run-blood/build";
import { examples } from "../src/playground/examples.ts";

// Only run the checked-in examples here. The editor uses run-blood's browser workers.
async function run(source: string) {
  const { bytes } = await precompile(source);
  using dir = mkdtempDisposableSync(join(tmpdir(), "playground-"));
  const file = join(dir.path, "stdout");
  const stdout = openSync(file, "w");
  try {
    const wasi = new WASI({ version: "preview1", stdout, returnOnExit: true });
    const { instance } = await WebAssembly.instantiate(new Uint8Array(bytes), { wasi_snapshot_preview1: wasi.wasiImport });
    assert.equal(wasi.start(instance), 0);
    return readFileSync(file, "utf8");
  } finally {
    closeSync(stdout);
  }
}

test("the cheatsheet greeting and browser comparisons run as published", async () => {
  const examples = [
    ["documents/cheatsheet", "Hello, world!\n"],
    ["comparisons/blood-vs-javascript", "1"],
    ["comparisons/blood-vs-typescript", "Intro / Overture"],
  ];
  for (const [path, expected] of examples) {
    const markdown = readFileSync(`src/${path}.md`, "utf8");
    const program = markdown.match(/```blood\n([\s\S]+?)\n```/)?.[1];
    assert.ok(program, path);
    assert.equal(await run(program), expected, path);
  }
});

test("playground runs the examples and reports the intentional error", async () => {
  assert.equal(await run(examples["Hello, Blood"]), "Hello, Blood!");
  assert.equal(await run(examples["Score bonus"]), "Score 20\n");
  assert.equal(await run(examples.Fibonacci), "The tenth Fibonacci number is 55");
  assert.equal(await run(examples["Vectors and ownership"]), "9");
  await assert.rejects(run(examples["Find the type error"]), /type_mismatch/);
});

test("edits run in fresh instances and return source diagnostics and signed values", async () => {
  assert.equal(await run(examples["Score bonus"].replace("points(5)", "points(4)")), "Score 8\n");
  await assert.rejects(run("namespace bad\npub fn main() {"), /main\.blood:2:\d+.*unclosed_delimiter/s);
  assert.equal(await run("namespace check\npub fn main() -> i32 { -92 }"), "-92");
  assert.equal(await run('namespace greeting\npub fn main() -> str { "Hi!" }'), "Hi!");
});
