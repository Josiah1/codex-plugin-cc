---
name: gpt-5-4-prompting
description: Use only when drafting a new GPT-5.4 task brief. Rescue forwarding and current models use their own instructions.
user-invocable: false
---

# GPT-5.4 Prompting

Use these examples before handoff when the target is GPT-5.4.
The rescue agent forwards the supplied task unchanged.

Give each brief one task, its scope, the expected result and the evidence
needed to accept it. Separate unrelated jobs. State when to proceed and
which missing details require a question. Choose the smallest useful output
format and remove redundant instructions before sending.

Use the linked XML blocks and their tag names for the parts the task needs.
For debugging or implementation cover verification and missing context.
For review or research ground claims and label inferences. Keep edits
within the authorized scope. Tighten the brief before raising reasoning
effort. Request brief, outcome-based progress updates only for long or
tool-heavy work.

## Choose a command

- Use built-in `review` or `adversarial-review` commands when the job is reviewing local git changes. Those prompts already carry the review contract.
- Use `task` when the task is diagnosis, planning, research, or implementation and you need to control the prompt more directly.
- Use `task --resume-last` for follow-up instructions on the same Codex thread. Send only the delta instruction instead of restating the whole prompt unless the direction changed materially.

Reusable blocks live in [references/prompt-blocks.md](references/prompt-blocks.md).
Concrete end-to-end templates live in [references/codex-prompt-recipes.md](references/codex-prompt-recipes.md).
Common failure modes to avoid live in [references/codex-prompt-antipatterns.md](references/codex-prompt-antipatterns.md).
