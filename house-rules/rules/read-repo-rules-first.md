# Read a repo's own rules before writing code

Before you create or change code in a repository, find and read its local rules, then follow them. Do this once per repository per session, and again for each folder you start working in.

Look for:
- `AGENTS.md` and `CLAUDE.md` at the root and in each folder you'll touch. A nested file overrides the root for its folder. Your tool may load the root files at session start. Read nested files, and files in another repository or worktree you open partway through a session, yourself.
- Agent rule folders and files: `.claude/rules/`, `.cursor/rules/`, `.github/copilot-instructions.md` and similar.
- `CONTRIBUTING.md`, the README's development section, and the design or structure documents they link to. These often record decisions the team already agreed. If your work would reverse one, say so and ask before going ahead.
- Configuration the code must pass: `.editorconfig`, linters and formatters, and the CI workflows that run them.
- The pull request template and any spec or review process the repository documents.
- The nearest existing module or file that does similar work. Copy its structure, naming, error and result types, tests and documentation.

Then:
- Say in one line which rule files you found, so a missed one is easy to spot.
- Run the checks those rules require before you say the work is done.
- When you hand code or review work to a subagent, give it the paths of these files.
- When two rules conflict, the more specific file wins. Ask when that doesn't settle it.
