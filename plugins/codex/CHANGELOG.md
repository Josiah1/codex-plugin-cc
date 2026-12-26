# Changelog

## 1.0.6-josiah1.3

- `/codex:rescue` puts `--` before the request, so a task that starts with a dash is not read as an option, and the task text reaches Codex with its leading and trailing whitespace.
- `codex-rescue` forwards the exact task and no longer loads the GPT-5.4 prompting skill first. That skill now applies only when the user picks that model.
- When Codex is missing or signed out, `/codex:rescue` relays the output and adds one line that points to `/codex:setup`. `/codex:setup` accepts only its documented options.

## 1.0.6-josiah1.2

- `codex-rescue` and the `codex-cli-runtime` skill return the failing command's stdout, stderr, and exit status instead of nothing when Codex cannot be invoked.
- The test suite scrubs `CLAUDE_PLUGIN_DATA`, `CODEX_COMPANION_SESSION_ID`, and `CODEX_COMPANION_TRANSCRIPT_PATH` from its environment so it passes from a Claude Code shell.

## 1.0.0

- Initial version of the Codex plugin for Claude Code
