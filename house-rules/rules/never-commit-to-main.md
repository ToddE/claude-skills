# Don't commit to the default branch

Changes reach `main`, `master` or a repository's default branch through a pull request that the user merges.

- Before any `git commit`, check the current branch. If it's the default branch, ask the user before committing. Use the AskUserQuestion tool when it's available, with these options:
  1. Create branch `<name>` and commit there (Recommended). Suggest a name that describes the work, such as `docs/fix-api-mismatches`.
  2. Commit to `<default branch>` this once.
  3. Don't commit.
- Don't push to the default branch, and never force-push to it.
- A yes covers that one commit. Ask again next time, unless the user says this repository allows direct commits. Suggest recording that in the repository's `CLAUDE.md` or `AGENTS.md`.
- The house-rules plugin also asks for confirmation when a `git commit` or `git push` command targets the default branch. That prompt is a backstop. Ask first anyway.
