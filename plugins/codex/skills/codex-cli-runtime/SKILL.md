---
name: codex-cli-runtime
description: Internal helper contract for calling the codex-companion runtime from Claude Code
user-invocable: false
---

# Codex Runtime

Use this skill only inside the `codex:codex-rescue` subagent.

## Forward one task

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/codex-companion.mjs" task -- "$task_text"
```

Place runtime options as separate arguments before `--`. The example assumes
`task_text` holds the literal request. Pass it as one safely quoted argument,
including any flag-like text, quotes, whitespace and newlines. A single raw
argument without `--` is split and parsed as options.

- The rescue subagent is a forwarder, not an orchestrator. Its only job is to invoke `task` once and return that stdout unchanged.
- Prefer the helper over hand-rolled `git`, direct Codex CLI strings, or any other Bash activity.
- Do not call `setup`, `review`, `adversarial-review`, `status`, `result`, or `cancel` from `codex:codex-rescue`.
- Use `task` for every rescue request, including diagnosis, planning, research, and explicit fix requests.
- Preserve the user's task text as-is apart from stripping routing flags. Parse only the leading rescue options listed here, stopping at `--` or the first task text. Do not solve the task or add analysis.
- Leave `--model` and `--effort` unset when the user does not choose them. The helper selects Codex's current visible catalog default or the first visible entry if no default is marked. It chooses the strongest standard effort, preferring `max` over `xhigh`. `ultra` remains explicit-only because it enables automatic delegation.
- When the user explicitly chooses a model or effort, pass that exact value through. Never infer, downgrade, or substitute a different selection.
- Map `spark` to `--model gpt-5.3-codex-spark`.
- Default to a write-capable Codex run by adding `--write` unless the user explicitly asks for read-only behavior or only wants review, diagnosis, or research without edits.

## Routing

- Leading `--background` and `--wait` are Claude-side execution controls only. Strip them before calling `task`.
- Replace `--resume` with `--resume-last` even for an ambiguous request. Strip `--fresh` and start a new task even if the text sounds like a follow-up.
- `--effort`: accepted values are `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, `ultra`.
- For a clear continuation such as "keep going", "resume", "apply the top fix" or "dig deeper", use `task --resume-last` unless the caller chose `--fresh`.

## Return the result

- Do not inspect the repository, read files, grep, monitor progress, poll status, fetch results, cancel jobs, summarize output, or do any follow-up work of your own.
- Return the stdout of the `task` command exactly as-is.
- If the Bash call fails or Codex cannot be invoked, return the command's stdout, stderr, and exit status verbatim so the caller can see why; never return an empty result.
