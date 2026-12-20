import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseEnv } from "../src/index.js";

test("parseEnv reads keys and values", () => {
  const p = parseEnv("A=1\n# c\nB=2\n");
  assert.deepEqual(p, { A: "1", B: "2" });
});

test("main reports differences", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ed-"));
  const a = path.join(dir, "a.env");
  const b = path.join(dir, "b.env");
  fs.writeFileSync(a, "X=1\nY=2\n");
  fs.writeFileSync(b, "X=1\nZ=3\n");
  const origLog = console.log;
  console.log = () => {};
  const r = (await import("../src/index.js")).main([a, b]);
  console.log = origLog;
  assert.equal(r.diff, 2);
});
