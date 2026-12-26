---
description: Delegate investigation, an explicit fix request, or follow-up rescue work to the Codex rescue subagent
argument-hint: "[--background|--wait] [--resume|--fresh] [--model <model|spark>] [--effort <none|minimal|low|medium|high|xhigh|max|ultra>] [what Codex should investigate, solve, or continue]"
allowed-tools: Bash(node:*), AskUserQuestion, Agent
---

Invoke the `codex:codex-rescue` subagent via the `Agent` tool (`subagent_type: "codex:codex-rescue"`), forwarding the raw user request as the prompt.
`codex:codex-rescue` is a subagent, not a skill — do not call `Skill(codex:codex-rescue)` (no such skill) or `Skill(codex:rescue)` (that re-enters this command and hangs the session). The command runs inline so the `Agent` tool stays in scope; forked general-purpose subagents do not expose it.
The final user-visible response must be Codex's output verbatim.

Raw user request:
$ARGUMENTS

Only leading options from the argument hint control routing. Stop parsing at `--` or the first task text. Preserve everything in the task, including flags in quotations and code.

## Execution mode

- With a leading `--background`, run the `codex:codex-rescue` subagent in the background. With `--wait`, run it in the foreground. If neither is present, default to foreground.
- These are Claude Code execution flags. Do not forward them to `task`.
- `--model` and `--effort` are runtime-selection flags. Keep them separate from the task text.
- With a leading `--resume` or `--fresh`, do not ask whether to continue. The user already chose.
- Otherwise, before starting Codex, check for a resumable rescue thread from this Claude session by running:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/codex-companion.mjs" task-resume-candidate --json
```

- If that helper reports `available: true`, use `AskUserQuestion` exactly once to ask whether to continue the current Codex thread or start a new one.
- The two choices must be:
  - `Continue current Codex thread`
  - `Start a new Codex thread`
- If the user is clearly giving a follow-up instruction such as "continue", "keep going", "resume", "apply the top fix", or "dig deeper", put `Continue current Codex thread (Recommended)` first.
- Otherwise put `Start a new Codex thread (Recommended)` first.
- If the user chooses continue, add `--resume` before routing to the subagent.
- If the user chooses a new thread, add `--fresh` before routing to the subagent.
- If the helper reports `available: false`, skip the question and add `--fresh` for a self-contained request. If the task depends on missing history, report the missing thread.

Operating rules:

- The subagent is a thin forwarder only. It should use one `Bash` call to invoke `node "${CLAUDE_PLUGIN_ROOT}/scripts/codex-companion.mjs" task ...` and return that command's stdout as-is.
- On success, return the Codex companion stdout verbatim to the user. On failure, relay the subagent's stdout, stderr and exit status verbatim.
- Do not paraphrase, summarize, rewrite, or add commentary before or after it.
- Do not ask the subagent to inspect files, monitor progress, poll `/codex:status`, fetch `/codex:result`, call `/codex:cancel`, summarize output, or do follow-up work of its own.
- Leave `--model` and `--effort` unset when the user does not choose them. The runtime selects Codex's current visible catalog default and its strongest standard effort, preferring `max`. `ultra` remains explicit-only.
- If the user explicitly chooses a model or effort, preserve that exact selection. Never infer, downgrade, or substitute another value. Map only `spark` to `gpt-5.3-codex-spark`.
- Leave `--resume` and `--fresh` in the forwarded request. The subagent handles that routing when it builds the `task` command.
- If the helper reports that Codex is missing or unauthenticated, stop after relaying that output and add one line telling the user to run `/codex:setup`. This is the only addition allowed.
- If the user did not supply a request, ask what Codex should investigate or fix.
