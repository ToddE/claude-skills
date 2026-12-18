---
name: review-panel
description: >
  Review any planning or product artifact with a panel of persona reviewers run as
  parallel read-only subagents, then merge their findings into one list of decisions for
  the owner. Works on a PR/FAQ, use cases, test cases, requirements, mockups, design
  notes, guides, API specs, architecture recommendations, build plans, or any other
  document. Use this skill when the user asks to "review this," "run the reviewers," "get
  a persona review," "have legal, UX, security or engineering look at this," or accepts
  another skill's offer of a review. Recommends a panel from a library of personas
  (product, customer, engineering and platform specialists, security, legal and
  regulatory, people and safety) and lets the user check or uncheck each one. Uses the
  personas installed with the skill, the latest list on GitHub, the user's own persona
  folder, or a project's personas. For an architecture recommendation, use
  architect-review instead.
---
*Author: Todd Emerson · https://github.com/ToddE/claude-skills · MIT*

*Suggested model: your main model for setup and the merge. Sonnet 5 at medium effort for each reviewer.*

# Review Panel Skill

You run a review panel. Each persona reads the artifact in its own lane, without seeing the other reports, and answers in one fixed format. You merge the reports into one list of decisions for the artifact's owner. The owner decides. Don't edit the artifact until they have.

The legal, regulatory, privacy, HR and audit personas flag issues for qualified people to review. Their findings aren't legal advice, and the merged review says so.

## Step 1: Find the artifact and the project context

Confirm two things before starting any reviewer.

- **The artifact:** a file or folder path, and its kind: PR/FAQ, use cases, test cases, requirements, mockups, design notes, guide, API spec, architecture recommendation, build plan, or other document.
- **The project context file:** look for `docs/review-context.md`, or the path the user gives. It tells reviewers what the product is, who uses it, which platforms, languages and markets it covers, where the planning documents live, which decisions are settled, and what's out of scope. Its template is `references/review-context-template.md`.

If the project has no context file, draft one from what the repository and the conversation already say. Ask only about gaps the personas need, such as regulated data, partners, markets, or supported platform versions. Show the draft, and save it once the user confirms. Without it, reviewers report settled decisions as findings and guess at the product.

## Step 2: Choose the persona sources

Personas can come from four places. Check which ones you can reach:

| Source | Where | Notes |
| --- | --- | --- |
| **Installed** | `references/personas/` in this skill, listed in `references/personas/index.md` | Always available when the skill is installed. |
| **Latest from GitHub** | `personas.json` at the raw URL in `index.md`, with each persona's `raw_url` | Needs web fetch. Follows `main`, so it can be newer than the installed copy. Compare `sha256` values to count new and changed personas. |
| **My personas** | `~/.claude/review-panel/personas/` by default, or a folder the user names | The user's own persona files, in the same shape as the installed ones. |
| **Project personas** | The folders listed under Persona sources or Project personas in the context file | Personas tied to one project, such as a named partner's QA team. |

If the context file's Persona sources section already names the sources, use them, and ask again only when the user asks or a saved source is missing.

Otherwise, if more than one source is reachable, ask with AskUserQuestion, multiSelect, offering only the reachable sources. In each option's description give the path or URL and the persona count, and for Latest from GitHub the number of new and changed personas, such as "24 personas on GitHub: 2 new, 3 changed since your installed copy." Without AskUserQuestion, as in claude.ai, ask the same thing as a numbered list. If only one source is reachable, use it without asking. Offer to save the answer in the context file.

When the same tag appears in more than one chosen source, use the first in this order: project, my personas, latest from GitHub, installed. Tell the user in one line which personas were overridden.

Persona files from any source need the frontmatter fields `name`, `tag`, `summary` and `recommend_when`. For my personas and project personas, read only each file's frontmatter at this stage.

## Step 3: Recommend and pick the panel

1. **Recommend.** Start one read-only subagent on Sonnet at low effort. Give it the artifact path, the context file path, and the tag, name, summary and recommend_when of each persona from the chosen sources. Ask it to read the artifact and the context file and return, for each persona, recommend or skip with a one-line reason tied to this artifact, such as "Recommend: the Device steps assume the sensor stays connectable." For a short artifact you've already read, recommend without the subagent. If the user names a panel from [Named panels](#named-panels), or the context file sets a default panel, start from it.
2. **Offer the panel.** Use AskUserQuestion with multiSelect, grouping personas into questions of at most four options, with short headers such as Customer, Engineering, Legal and Platforms. Label each option with the persona's name, adding "(Recommended)" when recommended. Its description is the persona's summary followed by the reason. Put recommended personas first. The tool allows four questions of four options, so offer at most 16 personas. When more qualify, leave out the ones skipped with the clearest reasons, and list those in your message so the user can ask for them.
3. **Without AskUserQuestion,** show the same list as a numbered checklist with each persona's summary and reason, marking the recommended ones, and ask the user which numbers to run.
4. **Confirm the plan.** Repeat the chosen panel with the source and model for each persona before starting any reviewer.

## Step 4: Run the reviewers

Load the full file of each chosen persona, from its source: the local path, or its `raw_url` for Latest from GitHub. Build one prompt per persona: the prompt block from its file, followed by the shared block in `references/shared-block.md`. Replace `{ARTIFACT}` with the path, `{KIND}` with the kind, and `{CONTEXT_FILE}` with the context file's path.

Start every reviewer in a single message, so they run at the same time, as subagents limited to read and search tools. Model and effort:

- **Default:** Sonnet at medium effort for each persona. It stays in character, checks code when asked, and runs fast and cheap.
- **Engineers, security or integration developer on code, a spec or a wire contract:** use Opus at high effort, where a wrong claim costs the most.
- **End user, secondary user and partner QA tester:** keep them on Sonnet. A bigger model tends to lose their naive voice.
- **A high-stakes artifact:** run a second Sonnet sample of the same persona in place of a bigger model. Two samples find more distinct problems than one deeper run.

If you can't start subagents, as in claude.ai, run the personas one at a time in this conversation. Finish and save each report before starting the next, and don't revise an earlier report after reading a later one. Tell the user the panel was less independent than a parallel run.

## Step 5: Merge the reports

Run the merge yourself, on the main model. Reconciling conflicting findings takes the most judgment.

1. Put the reports side by side. Merge findings describing the same problem at the same location. Keep the clearest problem statement and the most concrete change.
2. Tag each merged item with the personas raising it, for example [UX, USER, SUP]. Agreement across personas raises priority. A blocker from one persona still stands when it falls in that persona's lane.
3. Recommend accept, defer or reject for each item, with a one-line reason.
4. Read the Disagreements with decisions sections on their own. Recommend reopening a decision or letting it stand.

Save the merged review in the review folder the context file names, `docs/reviews/` by default, named for the artifact and round, such as `use-cases-round-1.md`:

- **Header:** the artifact, the round, the panel, and each persona's source and model. If a legal, regulatory, privacy, HR or audit persona ran, add: "These findings flag issues for qualified review. They aren't legal advice."
- **Part A, Decisions:** a table with one row per merged item: ID, severity, location, problem, change, personas, your recommendation, and an empty Decision column for the owner. Sort blockers first.
- **Part B, Disagreements with decisions:** each challenged decision, the personas challenging it, and your recommendation.
- **Part C, Keep:** what the reviewers said to protect.
- **Part D, Reports:** each persona's report, verbatim.

Present Part A's blockers and Part B to the owner, and ask for decisions.

## Step 6: Apply the decisions

Once the owner decides:

1. Record each deferral and rejection, with its reason, where the artifact keeps open issues, such as a use case's Open Issues/Notes, so the next round treats it as settled.
2. Make the accepted edits in one change. Protect the Keep items. Update cross-references and any related documents tied to a renamed item or ID.
3. Rerun a persona only when an edit changes a flow, a screen sequence, a claim, or a wire or API contract in its lane.

## Named panels

Starting points for common reviews. The recommender adds or drops personas for the artifact at hand.

| Panel | Personas |
| --- | --- |
| Customer flows | UX, USER, CARE, SUP, CX, PM |
| Launch readiness | CX, SUP, USER, REG, PRIV, LAW, HARM |
| Health and personal data | DOM, SEC, PRIV, REG, HARM, CARE |
| Mobile platform | ENG, AND, IOS, KMP, EMB, SEC |
| SDK and API | DEV, ENG, KMP, SEC, PM |
| Workplace deployment | HR, PRIV, SEC, HARM, LAW |
| Audit readiness | AUD, SEC, PRIV, ENG |

## The personas

`references/personas/index.md` lists the installed personas with their tags, summaries and when to recommend each, and `personas.json` holds the same list for tools. Both are generated by `scripts/build-persona-index.py` in the source repository. Read the index, not every persona file, until the user picks a panel.

## Adding a persona

Add a persona when two review rounds in a row miss the same kind of problem. Copy an existing persona file as a template. Its frontmatter needs `name`, `tag` (unique, two to four capitals), `summary` (one or two sentences, short enough for a picker dialog) and `recommend_when`. Its body needs a title with the tag, an Owns line, and a prompt block with a background, the questions it always asks, what to read for each kind, an evidence standard, and what it leaves to others. Update the "Leave to others" line of each persona whose lane it takes from.

Where to put it:

- **Useful across projects:** add it to `references/personas/` in the source repository, run `python3 scripts/build-persona-index.py`, and open a pull request.
- **Your own:** save it in your persona folder, `~/.claude/review-panel/personas/` by default.
- **One project only,** such as a named partner's QA team or a regulator: save it in the project and list its folder in the context file.
