import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";

import { terminateProcessTree } from "../plugins/codex/scripts/lib/process.mjs";

// Claude Code exports these for the plugin's own session hooks; a suite started
// from such a shell must not inherit them or state and runtime tests misresolve.
for (const name of ["CLAUDE_PLUGIN_DATA", "CODEX_COMPANION_SESSION_ID", "CODEX_COMPANION_TRANSCRIPT_PATH"]) {
  delete process.env[name];
}

// Commands under test start detached brokers that outlive them. Each test process
// gets its own temp root, inherited by its children, so everything left in it at
// exit belongs to this process. The name is short because it prefixes socket paths.
const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), "cpt-"));
for (const name of ["TMPDIR", "TMP", "TEMP"]) {
  process.env[name] = TEMP_ROOT;
}

process.on("exit", () => {
  for (const entry of fs.readdirSync(TEMP_ROOT)) {
    const pidFile = path.join(TEMP_ROOT, entry, "broker.pid");
    if (entry.startsWith("cxc-") && fs.existsSync(pidFile)) {
      terminateProcessTree(Number.parseInt(fs.readFileSync(pidFile, "utf8"), 10));
    }
  }
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true, maxRetries: 5 });
});

export function makeTempDir(prefix = "codex-plugin-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

export function writeExecutable(filePath, source) {
  fs.writeFileSync(filePath, source, { encoding: "utf8", mode: 0o755 });
}

export function run(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: options.cwd,
    env: options.env,
    encoding: "utf8",
    input: options.input,
    shell: options.shell ?? (process.platform === "win32" && !path.isAbsolute(command)),
    windowsHide: true
  });
}

export function initGitRepo(cwd) {
  run("git", ["init", "-b", "main"], { cwd });
  run("git", ["config", "user.name", "Codex Plugin Tests"], { cwd });
  run("git", ["config", "user.email", "tests@example.com"], { cwd });
  run("git", ["config", "commit.gpgsign", "false"], { cwd });
  run("git", ["config", "tag.gpgsign", "false"], { cwd });
}
