# Changelog

## 1.0.6-josiah1.2

- `codex-rescue` and the `codex-cli-runtime` skill return the failing command's stdout, stderr, and exit status instead of nothing when Codex cannot be invoked.
- The test suite scrubs `CLAUDE_PLUGIN_DATA`, `CODEX_COMPANION_SESSION_ID`, and `CODEX_COMPANION_TRANSCRIPT_PATH` from its environment so it passes from a Claude Code shell.

## 1.0.0

- Initial version of the Codex plugin for Claude Code
