# Claude Skills

A collection of skills for [Claude AI](https://claude.ai). Each one adds a specific workflow, and Claude triggers it automatically once your message matches its description.

**[todde.github.io/claude-skills](https://todde.github.io/claude-skills/)** — the GitHub Pages site for this repo, including [a page that plays back a full example run turn by turn](https://todde.github.io/claude-skills/examples.html).

**[Get started in claude.ai &rarr;](https://claude.ai/new?q=I%20have%20a%20product%20idea%20and%20want%20to%20work%20through%20the%20full%20planning%20flow%20from%20the%20Claude%20Skills%20repo%20%28https%3A//github.com/ToddE/claude-skills%29%20in%20this%20chat%2C%20fetching%20each%20skill%27s%20SKILL.md%20from%20raw.githubusercontent.com%20as%20we%20reach%20that%20stage.%20All%20six%20pipeline%20skills%20live%20under%20product-management/skills/%3Cname%3E/SKILL.md%20in%20that%20repo.%20Start%20by%20fetching%20https%3A//raw.githubusercontent.com/ToddE/claude-skills/main/product-management/skills/working-backwards-prfaq/SKILL.md%20and%20follow%20it%20to%20help%20me%20write%20a%20Working%20Backwards%20PR/FAQ.%20Once%20that%27s%20done%2C%20offer%20to%20continue%20into%20use%20case%20discovery%20%28product-management/skills/use-case-discovery/SKILL.md%29%2C%20writing%20each%20use%20case%20%28product-management/skills/use-case-uml/SKILL.md%29%2C%20test%20cases%20%28product-management/skills/use-case-test-cases/SKILL.md%29%2C%20and%20functional%20requirements%20%28product-management/skills/use-case-requirements/SKILL.md%29%2C%20fetching%20each%20one%20from%20that%20repo%20when%20we%20get%20there.%20Start%20with%20your%20first%20question%20for%20the%20PR/FAQ.)** opens a new claude.ai chat pre-loaded with the whole planning flow. It requires a plan with web fetching enabled; see Option 0 below if it doesn't work.


## Skills at a Glance

| Skill / Plugin | What it does | Suggested model |
| --- | --- | --- |
| [Clean Style](#clean-style) | Applies a strict anti-AI-slop checklist to external-facing prose. The baseline every other skill's output defers to. | Sonnet 5, medium |
| [Use Case Builder](#use-case-builder) | Scopes a feature into candidate use cases, then writes each one in full. Standalone; no other skills needed. | Sonnet 5, medium |
| [House Rules](#house-rules) (plugin, rules and hooks) | Standing rules for coding sessions: read a repository's own rules before writing code, and ask before committing to the default branch. Loads every session; no trigger needed. | Any |
| [Product Management Pipeline](product-management/README.md) (plugin, 7 skills) | This set of skills is meant to give your ideas a kickstart towards becoming a product. <br/>Working Backwards PR/FAQ &rarr; Use Case Discovery &rarr; Use Case UML &rarr; {Test Cases, Requirements} &rarr; Architect Review &rarr; Build Plan (for [claude-build](https://github.com/ToddE/claude-build)). <br/>See full detail, triggers, and example prompts for each: [product-management/README.md](product-management/README.md). | Varies per skill; see that file |

## How to Use These Skills

This repo holds two kinds of things: Clean Style, a general-purpose writing skill, and a
product-management pipeline (Working Backwards PR/FAQ through Build Plan) bundled
together as one plugin, since those seven skills can hand off to each other across an
initiative's lifecycle rather than working alone. Each of these seven skills is also packaged
individually as a `.skill` file and attached to [GitHub Releases](https://github.com/ToddE/claude-skills/releases). 

If you want to try one before committing to it, start with Option 0.
For persistent use, pick from Options 1-4.

### Option 0: Try it for one session, no install

This repo is public. Give Claude a skill's `SKILL.md` URL, either paste it or ask Claude to fetch it, and ask it to follow those instructions for the conversation. This works in claude.ai chat and in Claude Code, as long as the surface can fetch the URL or you paste the file's contents directly.

This works well to kick the tires. Nothing persists between sessions, and it won't trigger automatically on a later message the way an installed skill does. Once you know you want a skill, install it with one of the options below.

### Option 1: Install as a plugin (Claude Code)

Update Claude Code first. Single-command plugin installs need version 2.1.275 or later.

```
claude update
claude plugin install product-management --marketplace ToddE/claude-skills
```

The first install adds this repo as a marketplace named `claude-skills`. Later installs can leave out `--marketplace`:

```
claude plugin install clean-style
```

You can install any skill on its own. Put its plugin name from this table where `product-management` is in the command above.

| Plugin | Installs |
| --- | --- |
| `clean-style` | Clean Style |
| `use-cases` | Use Case Builder (discovery and UML in one skill) |
| `product-management` | All seven Product Management Pipeline skills |
| `working-backwards-prfaq` | Working Backwards PR/FAQ |
| `use-case-discovery` | Use Case Discovery |
| `use-case-uml` | Use Case UML |
| `use-case-test-cases` | Use Case Test Cases |
| `use-case-requirements` | Use Case Requirements |
| `architect-review` | Architect Review |
| `build-plan` | Build Plan (for [claude-build](https://github.com/ToddE/claude-build)) |

Pick the `product-management` bundle or the individual pipeline skills. The bundle already includes all seven, so installing both loads each skill twice. The pipeline skills hand off to each other when more than one is installed, and each one works alone.

Installs come straight from this repo and update when it does. Run `claude plugin marketplace update` to pull the latest. The same commands work inside a session as `/plugin install ...`. Each skill is namespaced by the plugin it came from, for example `/product-management:build-plan` from the bundle or `/build-plan:build-plan` from the single-skill plugin. Skills still trigger automatically from a matching request.

**In VS Code or VSCodium**, plugin install is a graphical dialog (`/plugins` in the chat panel) instead of typed commands. See [product-management/README.md](product-management/README.md#in-vs-code-or-vscodium) for the steps, including VSCodium's Open VSX install path for the extension itself.

### Option 2: Install from file (any Claude Code host)

1. Download the `.skill` file for the skill you want. Clean Style's and Use Case Builder's links are below; the seven Product Management Pipeline skills' links are in [product-management/README.md](product-management/README.md). All of them point to the latest release.
2. Open Claude Code settings and go to **Skills**.
3. Click **Install from file** and select the `.skill` file, or drag and drop it.

### Option 3: Drop the folder into `.claude/skills`

These skills are all plain folders too: `SKILL.md`, a `references/` directory, and a `LICENSE` file. Skip the `.skill` packaging and use the folder directly. Clean Style lives at the repo root (`clean-style/`), Use Case Builder at `use-cases/skills/use-case-builder/`, and the other six under `product-management/skills/<skill-name>/`.

- **Project-level** (scoped to one repo): clone this repo, then copy the folder you want into `<your-project>/.claude/skills/<skill-name>/`.
- **User-level** (available in every Claude Code session on your machine): copy the folder into `~/.claude/skills/<skill-name>/`.

Claude Code picks up either location automatically. There's no install step and no restart. This is the fastest option if you plan to edit the skill for your own use, like custom actor names or a different export format, since you're working directly against the source folder.

After install, the skill activates automatically when your message matches its trigger conditions. No slash command needed. You can also invoke a skill directly by describing what you want in its own terms, like "let's do a PR/FAQ" or "write a use case for...".

### Option 4: Use the content as a rule instead of a skill

A skill is a triggered, multi-step workflow: interview, draft, handoff. A rule is a standing constraint with no trigger of its own; it loads every time. Not everything here needs the full skill treatment. The Clean Style skill below is a standing style constraint. Most people should install it as a rule instead.

To use content this way:
- **Project-level**: paste the relevant section into your project's `CLAUDE.md`.
- **User-level**: save it as its own file under `~/.claude/rules/`, like `~/.claude/rules/writing-style.md`. Any `.md` file there loads into every session automatically. The Clean Style skill's `references/rules.md` file is written to drop in as-is.

One question decides which fits: would you say "do this when I ask for X," or "always write like this"? The first is a skill. The second is a rule.

## Available Skills

### Clean Style

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/clean-style.skill)

A strict anti-AI-slop checklist applied to any external-facing prose, and the shared baseline every other skill's output defers to. Works as a triggered skill or, better for most people, as an always-on rule (see Option 4 above). Developed independently of, and before, [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop). The two converge on nearly the same guidance.

**Triggers when you mention:** drafting anything external-facing (emails, customer-facing docs, decks, blog posts), or ask to "clean this up," "make this sound less like AI wrote it," or "tighten this."

**What it does:**
- Applies the checklist while drafting, not as a bolted-on proofread pass
- Cuts em-dashes, hedging, contrastive constructions, filler transitions, and passive/inanimate-subject sentences
- Fixes violations directly rather than just flagging them
- Defers to another skill's own writing rules when that skill already governs the output (e.g. Working Backwards PR/FAQ, in the [Product Management Pipeline](product-management/README.md))

**Example prompts:**
- "Clean this email up so it doesn't sound like AI wrote it"
- "Tighten this customer-facing doc"
- "Rewrite this blog post draft to read naturally"

### Use Case Builder

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/use-case-builder.skill)

One skill that runs use case discovery and then writes each use case in full. It uses the same format as the Use Case Discovery and Use Case UML skills in the Product Management Pipeline, packaged on its own for anyone who only needs use cases. Install it as the `use-cases` plugin, or use the `use-cases/skills/use-case-builder/` folder directly.

**Triggers when you mention:** "what use cases do we need for this," "break this down into use cases," "write a use case for X," or adding an alternate or exception path to an existing use case.

**What it does:**
- Interviews you briefly about the feature, then proposes a candidate list of use cases for you to confirm
- Writes each confirmed use case with Assumptions, Actors, Trigger(s), a numbered Basic Path, labeled Alternate and Exception Paths, Post-Condition(s), and Open Issues/Notes
- Lists only the actors that act in each use case, and keeps actor names consistent across the set
- Self-checks each draft against the format before showing it to you

**Example prompts:**
- "What use cases do we need for a volunteer shift-scheduling tool?"
- "Write a use case for how a returned online order gets restocked"
- "Add an exception path to this use case for when the payment service times out"

### House Rules

A plugin of standing rules for Claude Code sessions. Unlike a skill, it has no trigger. A SessionStart hook loads the rules into every session, so the same rules follow you to every account and machine that installs the plugin.

Install: `/plugin marketplace add ToddE/claude-skills`, then `/plugin install house-rules`. The guard hook needs `python3` on the path; without it the hook lets commands through and the rule text still applies.

**Rules it loads:**
- **Read a repo's own rules first.** Before writing code, find and follow the repository's `AGENTS.md` and `CLAUDE.md` files (nested ones too), agent rule folders, contributing and design documents, linter and CI configuration, and the nearest similar module.
- **Don't commit to the default branch.** Before a commit on `main`, `master` or the default branch, Claude asks with three choices: create a branch and commit there, commit to the default branch this once, or don't commit.

**Guard hook:** a PreToolUse hook checks each `git commit` and `git push` command. When one commits on, or pushes to, the default branch, Claude Code asks you to confirm, even in auto mode. It never blocks a command outright.

To add a rule of your own, put a Markdown file in `house-rules/rules/` in your fork. Every `.md` file there loads at session start.

### Product Management Pipeline (plugin, 7 skills)

Working Backwards PR/FAQ &rarr; Use Case Discovery &rarr; Use Case UML &rarr; {Use Case Test Cases, Use Case Requirements} &rarr; Architect Review &rarr; Build Plan. Seven skills covering an initiative's lifecycle from a rough idea through a structured architecture recommendation and an implementation plan that [claude-build](https://github.com/ToddE/claude-build) can run, bundled as one plugin since they hand off to each other. Each is also available as its own `.skill` file or folder if you only want one.

Full detail for each skill, triggers, example prompts, and the pipeline diagram: **[product-management/README.md](product-management/README.md)**. See it run end to end with real, saved example runs in [product-management/test/output/](product-management/test/output/), or watch one play back turn by turn on the [GitHub Pages site](https://todde.github.io/claude-skills/examples.html).

## License

MIT. See [LICENSE](LICENSE).
