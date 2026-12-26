import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import { buildEnv, installFakeCodex } from "./fake-codex-fixture.mjs";
import { makeTempDir, run } from "./helpers.mjs";

const TESTS = path.dirname(fileURLToPath(import.meta.url));

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

test("a test process stops its brokers and removes its temp files on exit", async () => {
  const binDir = makeTempDir();
  installFakeCodex(binDir);
  const script = `
    import { makeTempDir } from ${JSON.stringify(new URL("./helpers.mjs", import.meta.url).href)};
    import { ensureBrokerSession } from ${JSON.stringify(new URL("../plugins/codex/scripts/lib/broker-lifecycle.mjs", import.meta.url).href)};
    const workspace = makeTempDir();
    const session = await ensureBrokerSession(workspace);
    console.log(JSON.stringify({ workspace, pid: session.pid, sessionDir: session.sessionDir }));
    process.exit(0);
  `;
  const child = run(process.execPath, ["--input-type=module", "--eval", script], { cwd: TESTS, env: buildEnv(binDir) });
  assert.equal(child.status, 0, child.stderr);
  const { workspace, pid, sessionDir } = JSON.parse(child.stdout);

  try {
    for (let attempt = 0; attempt < 100 && isAlive(pid); attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.equal(isAlive(pid), false, `broker ${pid} outlived its test process`);
    assert.equal(fs.existsSync(sessionDir), false);
    assert.equal(fs.existsSync(workspace), false);
  } finally {
    if (isAlive(pid)) {
      process.kill(pid, "SIGTERM");
    }
  }
});
