#!/bin/sh
set -eu

repo_root=$(git rev-parse --show-toplevel)
cd "$repo_root"

if [ "$(git branch --show-current)" != "main" ]; then
  printf '%s\n' "sync-upstream must run on main" >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  printf '%s\n' "sync-upstream requires a clean worktree" >&2
  exit 1
fi

if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream https://github.com/openai/codex-plugin-cc.git
fi

if [ "$(git remote get-url upstream)" != "https://github.com/openai/codex-plugin-cc.git" ]; then
  printf '%s\n' "upstream must point to https://github.com/openai/codex-plugin-cc.git" >&2
  exit 1
fi

git fetch upstream main
git merge --no-edit upstream/main
npm test
git push origin main
