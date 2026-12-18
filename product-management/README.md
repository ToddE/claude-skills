# Product Management Pipeline (Claude Code plugin)

Eight skills covering an initiative's lifecycle end to end: from a rough idea, through a
Working Backwards PR/FAQ, broken into use cases, written up in full, reviewed by persona panels at any stage, turned into test cases
and trackable requirements, into a persona-driven architecture recommendation, and finally into an implementation plan that [claude-build](https://github.com/ToddE/claude-build) can run.
They're bundled as one plugin because they hand off to each other; installing one without
the others still works, but the value is in the chain.

See the [repo root README](../README.md) for the other skill here (Clean Style) and the
general install options. This file covers what's specific to this plugin.

## Install

### In a terminal (Claude Code CLI)

Update Claude Code first. Single-command plugin installs need version 2.1.275 or later.

```
claude update
claude plugin install product-management --marketplace ToddE/claude-skills
```

This installs all eight skills. To install only some, use the skill's own plugin name in the same command:

| Plugin | Skill |
| --- | --- |
| `working-backwards-prfaq` | Working Backwards PR/FAQ |
| `use-case-discovery` | Use Case Discovery |
| `use-case-uml` | Use Case UML |
| `review-panel` | Review Panel |
| `use-case-test-cases` | Use Case Test Cases |
| `use-case-requirements` | Use Case Requirements |
| `architect-review` | Architect Review |
| `build-plan` | Build Plan |

For example, `claude plugin install build-plan --marketplace ToddE/claude-skills`. Choose the bundle or the individual plugins. The bundle already contains all eight skills. Run `claude plugin marketplace update` later to pull new versions.

Each skill is namespaced by the plugin it came from: `/product-management:working-backwards-prfaq`
from the bundle, or `/working-backwards-prfaq:working-backwards-prfaq` from the single-skill
plugin. Skills still trigger automatically from a matching request. The namespace only
matters if you want to invoke one by name directly.

> **Name collision risk**: "working-backwards-prfaq" isn't a unique skill name. A live test
> found that in a session where another skill of the same name is also installed (in that
> test, a personal custom skill synced to that account, unrelated to this repo), calling
> the bare name (`Skill(skill: "working-backwards-prfaq")`) silently ran the other one, with
> no error and no indication a different implementation answered. Only the fully-qualified
> name (`product-management:working-backwards-prfaq`) is guaranteed to run this repo's
> version, and fails cleanly with `Unknown skill` if it isn't installed. If you have another
> skill by this name in your account (custom or from another plugin), invoke this one by
> its qualified name to be sure which one runs. See
> `test/output/2026-09-22-classpods-cold-run/README.md` for the full writeup.

**Testing a local checkout before it's pushed**, or working on the skills themselves: point
the marketplace at your local path instead of the GitHub repo:

```
claude plugin install product-management --marketplace /path/to/your/claude-skills
```

Claude Code re-reads the local path each time, so edits to `SKILL.md` or `references/`
files take effect without reinstalling.

### In VS Code or VSCodium

Install the Claude Code extension first: from the VS Code Marketplace in VS Code, or from
[Open VSX](https://open-vsx.org/extension/Anthropic/claude-code) in VSCodium and other VS
Code forks (this is Anthropic's documented, supported path for forks, not a workaround).

Once installed, type `/plugins` in the chat panel to open **Manage plugins**:
1. **Marketplaces** tab &rarr; add a marketplace &rarr; enter `ToddE/claude-skills` (or a
   local path if you're working from a checkout).
2. **Plugins** tab &rarr; find `product-management` for all eight skills, or any single-skill
   plugin from the table above &rarr; **Install**. `clean-style` is a separate plugin in the
   same marketplace.

This is a graphical dialog, not the typed `/plugin marketplace add` command; the extension
exposes plugin management this way instead. Once installed, skills trigger automatically
from a matching request exactly as they do in the terminal.

Two extension limitations worth knowing about here: the `!` bash-shortcut and tab
completion in prompts aren't supported inside the extension, and only a subset of CLI
commands are available (type `/` to see what's exposed in your version). Neither affects
how these skills trigger or run once installed.

**Per-skill installs** (skip the plugin, install just one): each skill is also packaged as
its own `.skill` file and a plain folder, exactly like Clean Style. See the root README's
"How to Use These Skills" for Options 0-4 (fetch-once, plugin, `.skill` file, folder-drop,
or rule). The folder path for these eight is `product-management/skills/<skill-name>/`, not
the repo root.

## The pipeline

```
Working Backwards PR/FAQ
        |
        v
Use Case Discovery  (scope: what use cases does this need?)
        |
        v
Use Case UML  (write each one out in full)
       / \
      v   v
Test Cases   Requirements  (CSV / GitHub Issues)
        |
        v
Architect Review  (persona recommendation, optional debate between two)
        |
        v
Build Plan  (milestones, task table with model and effort, for claude-build)
```

Review Panel sits beside the chain: point it at the output of any stage.

Each stage works standalone; none of them require you to have run the one before. A skill
only ever *offers* to hand off to the next one, checking first whether that skill is
actually available in your current session, and pointing you at this repo to install it if
it isn't. Partial input is fine everywhere downstream: Architect Review will run off just a
one-line description if that's all that exists yet, and say plainly that the
recommendation is less grounded as a result.

## The skills

### Working Backwards PR/FAQ

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/working-backwards-prfaq.skill) · **Using Gemini?** [Try this similar Gemini Gem](https://gemini.google.com/gem/1STzL1kLVqmZ1-UugsA_6QYbRAQNiKQYw?usp=sharing)

Generates Amazon-style Working Backwards PR/FAQ documents for new products, partnerships, or initiatives.

**Triggers when you mention:** PR/FAQ, press release FAQ, Working Backwards, product announcement draft, launch announcement, product vision document, or narrative product proposal in the Amazon style.

**What it does:**
- Interviews you for context before generating anything
- Produces a full PR/FAQ with press release, stakeholder quotes, external FAQ, and internal FAQ
- Follows Amazon's Working Backwards methodology: write the press release before you build the product
- Defers to the Clean Style skill for general prose quality, keeping only PR/FAQ-specific structural rules (tense, word limits, "the customer" framing) of its own
- Covers internal rigor: market size, unit economics, risks, success metrics, and business case

**Example prompts:**
- "I want to write a PR/FAQ for a new developer tool we're launching"
- "Help me do a Working Backwards document for this partnership"
- "Draft a press release FAQ for our Q3 product initiative"

### Use Case Discovery

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/use-case-discovery.skill)

Interviews you about a feature or initiative at a high level and decomposes it into a candidate list of use cases before any of them get fully written up. Feeds into Use Case UML below.

**Triggers when you mention:** figuring out what use cases you need, breaking a feature down, or scoping out use cases before writing them.

**What it does:**
- Gathers the initiative's goals, rough actors, and explicit out-of-scope items
- Decomposes the initiative into a candidate list (Name, Summary, Rough Actors, Rough Trigger) at the same granularity Use Case UML expects
- Flags likely merge/split candidates and actor-naming inconsistencies before drafting starts
- Hands off confirmed candidates to Use Case UML, carrying forward the Name/Summary/Actors so its interview can focus on the flow itself

**Example prompts:**
- "What use cases do we need for this feature?"
- "Help me break this initiative down into use cases"
- "Scope out the use cases before we write them"

**Sample output** (from the DispatchIQ run, a dispatch tool for small home-service businesses; [full file](test/output/2026-09-22-dispatchiq/02-use-case-candidates.md)):

| Name | Summary | Rough Actors | Rough Trigger |
| --- | --- | --- | --- |
| Auto-Route a New Job | The system assigns a newly created job to the technician who can reach it soonest. | Dispatcher, DispatchIQ, Technician | Dispatcher creates a new job. |
| Notify Customer of Technician ETA | The system texts the customer a live ETA once a technician is en route. | DispatchIQ, Technician, Customer | Technician starts traveling to a job. |
| Re-Route on Technician Delay | The system detects a technician is running behind and updates the customer's ETA automatically. | DispatchIQ, Technician, Customer | |
| Technician Views Daily Route | A technician opens the mobile view to see their assigned jobs in order. | Technician, DispatchIQ | Technician starts their shift. |
| Onboard a Shop to DispatchIQ | A new customer's technicians, service area, and SMS settings get configured before their first job. | Dispatcher, DispatchIQ | Shop signs up for the pilot or a paid plan. |
| Dispatcher Reassigns a Job Manually | A dispatcher overrides the automatic routing to assign a job to a specific technician. | Dispatcher, DispatchIQ, Technician | Dispatcher disagrees with the automatic assignment. |

The skill adds review notes under the table. Two from this run:
- "Re-Route on Technician Delay" has no trigger of its own because it continues an earlier flow. Confirm it should stand alone and not fold into "Auto-Route a New Job" or "Notify Customer of Technician ETA".
- "Auto-Route a New Job" and "Dispatcher Reassigns a Job Manually" are closely related. Confirm they stay separate, since automatic and manual assignment have different actors driving the decision.

### Use Case UML

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/use-case-uml.skill)

Writes integration and user-flow use cases (actors, basic path, alternate paths, exception paths) in one fixed, repeatable format.

**Triggers when you mention:** use case, integration use case, user flow, or documenting a system/actor interaction with a basic path plus alternate and exception branches.

**What it does:**
- Gathers assumptions, actors, trigger, and the happy path before drafting
- Produces Assumptions, Actors, Trigger(s), Basic Path (table), Alternate Paths, Exception Paths, Post-Condition(s), and Open Issues/Notes, in that exact order
- Keeps actor names and cross-links consistent across multiple use cases in the same document
- Uses `TBD` for failure modes that are known but not yet worked out, instead of skipping them

**Example prompts:**
- "Write a use case for how a new device gets linked to a user account"
- "Add an alternate path to this use case for when the webhook fails"
- "Document the integration flow between our app and [PARTNER_NAME]'s API"

### Review Panel

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/review-panel.skill)

Reviews any artifact from the pipeline, or any other document, with a panel of persona reviewers: a PR/FAQ, use cases, test cases, requirements, mockups, design notes, guides, API specs, an architecture recommendation or a build plan. It recommends a panel, you check or uncheck each persona, and the reviewers run in parallel as read-only subagents. Their findings come back merged into one list of decisions for you.

**Triggers when you mention:** reviewing an artifact, running the reviewers, a persona review, or having legal, UX, security or engineering look at something.

**What it does:**
- Reads a short review context file in your project (`docs/review-context.md`), and drafts one with you if it's missing, so reviewers know the product, platforms, markets and settled decisions
- Draws personas from the copy installed with the skill, the latest list on GitHub, your own persona folder, or the project's personas, asking which to use
- Recommends personas for this artifact, with a reason for each, and lets you pick in a checklist dialog, or start from a named panel such as Launch readiness or Mobile platform
- Ships with 22 personas: product manager, UX specialist, end user, secondary user or caregiver, customer experience executive, customer support agent, domain expert, partner QA tester, engineer, integration developer, senior Android, iOS, Kotlin Multiplatform, Flutter and embedded systems engineers, security and privacy, harm and misuse, human resources, regulatory affairs, privacy counsel, commercial and product counsel, and compliance auditor
- Holds each reviewer to one output contract: severity, location, problem and change, plus what to keep and which settled decisions it disagrees with
- Merges the reports into a decisions table sorted blockers first, and records deferred and rejected items once you decide

The legal, regulatory, privacy, HR and audit personas flag issues for qualified people to review. Their findings aren't legal advice.

**Adding personas:** one Markdown file per persona, with frontmatter. Add a shared one under `references/personas/` and run `scripts/build-persona-index.py` to rebuild the index, or keep your own in `~/.claude/review-panel/personas/`.

**Example prompts:**
- "Review these use cases"
- "Run the launch readiness panel on the PR/FAQ"
- "Have the iOS and embedded engineers look at the background capture flow"

### Use Case Test Cases

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/use-case-test-cases.skill)

Generates test cases directly from a Use Case UML document: one per Basic Path, Alternate Path, and Exception Path, with expected results pulled from the use case's Post-Condition(s). Pairs with Use Case UML above.

**Triggers when you mention:** writing test cases, generating tests, or turning a use case into test cases.

**What it does:**
- Reads a completed use case (Basic Path, Alternate Paths, Exception Paths, Post-Condition(s)) and references it by name and step label rather than restating it
- With no use case yet, writes one first in the Use Case UML format and confirms it with you
- Produces one test case per path with a Test Case ID, Preconditions, Steps, and an Expected Result traced directly back to the use case's Post-Condition(s), never invented
- Flags it, and refuses to guess, if the source use case's Post-Condition(s) aren't written as checkable states yet

**Example prompts:**
- "Write test cases for this use case"
- "Generate tests from the Chef Input use case"
- "Turn the alternate and exception paths into test cases too"

### Use Case Requirements

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/use-case-requirements.skill)

Derives trackable functional requirements two ways: from a completed Use Case UML document, or from a short interview when no use case exists yet. It traces each requirement to a specific source, a Basic Path step, an Alternate/Exception Path, a Post-Condition, or an interview answer, and exports the list as a generic CSV (Jira-importable) or GitHub Issues-ready markdown.

**Triggers when you mention:** turning a use case into requirements, generating functional requirements, creating issues from a use case, exporting to Jira/GitHub, or wanting requirements for something that has no use case yet.

**What it does:**
- From a use case: derives one requirement per distinct system behavior, splitting on owning component and on distinct effects (calculate, decide, persist, notify), each citing the exact Basic/Alternate/Exception Path step(s) it came from
- Without a use case: runs a short interview modeled on Working Backwards PR/FAQ's intake, then derives requirements from the answers instead of asking you to write a use case first
- Reuses a use case's Post-Condition(s) wording directly as Acceptance Criteria where they map; asks you directly for it in interview mode instead of inventing one
- Refuses to guess Priority or invent tracker-specific fields (epic key, sprint) it wasn't given
- Exports a Jira-importable CSV and/or GitHub Issues markdown blocks ready for `gh issue create`

**Example prompts:**
- "Turn this use case into functional requirements"
- "Generate issues from the Client Update use case for GitHub"
- "I have an idea for a feature, no use case yet, help me turn it into requirements"

### Architect Review

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/architect-review.skill)

Gives a structured architectural recommendation from a specific Sr. Architect persona's point of view, using whatever pipeline artifacts exist: PR/FAQ, use cases, requirements, or just a description. Ships with two personas: The Pragmatic Modulith Architect (modulith-first, contract-first APIs, privacy and compliance by design, cost-conscious infrastructure), and The Assembler (buys over builds, composes best-in-class vendor services, treats velocity as the primary risk to manage). Built to hold more.

**Triggers when you mention:** wanting an architecture review, a technical recommendation, "how should we build this," or a specific persona's take (e.g. "what would the Pragmatic Modulith Architect say" or "what would the Assembler do").

**What it does:**
- Reads whatever's available in the pipeline; works with a partial set or just a description if that's all there is
- Applies a persona's actual philosophy and tradeoff-handling pattern, not just its preferred tech stack
- Produces a fixed-format recommendation: Recommended Approach, Key Tradeoffs, Risks/Open Questions, Alternatives Considered
- Traces every recommendation back to an input artifact or the persona's stated philosophy; flags anything it had to ask about instead of guessing
- Can run two personas against the same input, each producing its own separate recommendation, so you can compare two different approaches, not the same advice in a different voice
- Can run an opt-in debate between two personas on request, grounded in a short product-manager intake (budget, operational appetite, failure visibility, risk tolerance, timeline), ending in a "take this approach if..." rule for each

**Example prompts:**
- "Give me an architecture review of this"
- "What would the Pragmatic Modulith Architect say about this approach"
- "Have the Pragmatic Modulith Architect and the Assembler debate this one"

### Build Plan

[Download (.skill)](https://github.com/ToddE/claude-skills/releases/latest/download/build-plan.skill)

Turns the pipeline's output into an implementation plan [claude-build](https://github.com/ToddE/claude-build) can run unattended. It plans from whatever exists (use cases, requirements, test cases, an architecture review, a PR/FAQ, or a description) and asks only about what is missing: the stack, the check commands, the protected areas, the credentials, and the gates. It does not write code, and it does not start the build.

**Triggers when you mention:** an implementation plan, a build plan, an engineering prompt, "break this into tasks," "plan the build," or setting up claude-build.

**What it does:**
- Orders milestones by dependency and risk: tooling, a risk spike with a gate, a thin end-to-end path, features, then hardening
- Breaks each milestone into tasks a fresh session can finish and verify, each with a pointer to the requirement and a check proving it is done
- Assigns a model and an effort level to every task and groups same-model tasks together
- Ends each milestone with a task writing its automated tests from your test cases, then a review point. `GATE` is a review point, and `GATE!` stops the build in every mode, for decisions later work depends on
- Asks whether you want to review at each milestone or let the build run to the end. In run-to-the-end mode, claude-build runs your check commands itself at each review point and sends failures to a fix session
- Checks each Must requirement and each use case against the task list, and shows you the coverage list
- Lists unresolved questions under "Open questions" and sets the build to blocked, the same way claude-build's own `--init` does
- Writes the files claude-build reads: `BUILD_STATE.md`, `CLAUDE.md`, and `claude-build.conf` (every setting, with your check commands as `GATE_CHECKS` and in the allowed commands), plus a dated build plan and engineering prompt

**Example prompts:**
- "Turn these requirements into a build plan for claude-build"
- "Break this into tasks and pick a model for each"
- "Write the engineering prompt and BUILD_STATE.md for this project"

## See it run end to end

`test/output/` has full pipeline runs kept in the repo as reviewable evidence, each
including the actual intake dialogue, not just the final documents: a meta run (Claude
Skills announcing itself), a non-commercial city-department program (PlotShare), a
for-profit small-business tool (DispatchIQ), a physical-manufacturing run (Continental
Circuits), a physical-retail RFID run that reuses this repo's own historical worked-example
use case as real content (Ebisu Kaiten IQ), and a cold run that deliberately didn't invoke
every skill directly, to test whether each one offers its own handoff unprompted (it
surfaced a real skill-naming collision instead; see that run's README).
`test/GENERATE-EXAMPLE.md` documents the repeatable process behind these, for generating a
new one.

**[Watch one play back &rarr;](../examples.html)** — the root of this repo's GitHub Pages
site has a page that replays a run's dialogue turn by turn, or jumps straight to what it
produced.

## License

MIT, same as the rest of this repo. See [LICENSE](LICENSE).
