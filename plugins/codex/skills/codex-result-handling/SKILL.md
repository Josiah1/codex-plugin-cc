---
name: codex-result-handling
description: Internal guidance for presenting Codex helper output back to the user
user-invocable: false
---

# Codex Result Handling

Follow the invoking command's output rules. For verbatim responses,
preserve the order and all output, including failure details.

When a summary is allowed, lead with review findings in severity order.
Preserve the verdict, summary, requested sections and next steps. Keep
exact paths, line numbers and the distinction between evidence, inference
and open questions. If there are no findings, say so and note residual
risk briefly. If Codex made edits, say so and list any reported files.

- For `codex:codex-rescue`, do not turn a failed or incomplete Codex run into a Claude-side implementation attempt. Report the failure and stop.
- For `codex:codex-rescue`, if Codex was never successfully invoked, do not generate a substitute answer at all.
- Stop after a review. Before making edits, explicitly ask which issues
  the user wants fixed and obtain authorization. For a verbatim response,
  defer the question to a separate follow-up.
- On malformed output or a failed run, stop without guessing. If a summary
  is allowed, include the most actionable stderr lines.
- For setup or authentication errors, direct the user to `/codex:setup`
  when the output rules permit. Do not improvise another auth flow.
