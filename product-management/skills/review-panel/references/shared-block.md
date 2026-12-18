# Shared block

Paste this after each persona's prompt block. It holds the context rule, the scope rule and the output contract. Replace `{ARTIFACT}`, `{KIND}` and `{CONTEXT_FILE}` before sending.

```text
## Context
Read {CONTEXT_FILE} first. It describes the product, its users, platforms and languages, where the planning documents live, and which decisions are settled. Then read {ARTIFACT} in full, plus the context your persona names.

Your persona block says what to read for common kinds. For a kind it doesn't list, such as a PR/FAQ, an architecture recommendation, a build plan or another document, review the parts in your lane. If nothing in the artifact falls in your lane, reply "Not applicable" with one sentence saying why, and stop.

## Decisions and scope
The owner has settled some questions already. You'll find them in:
- the Settled decisions and Out of scope sections of {CONTEXT_FILE}
- any out-of-scope list in the artifact itself
- Open Issues/Notes entries marked "decided", and notes stated as fact
Don't report an out-of-scope item or a settled decision as a finding. If you think a decision is wrong, or it causes a problem, put it under Disagreements with decisions. Open questions are still open, and you may recommend answers.

## Rules
- Review the content. Leave the document template alone.
- Stay in your lane. Your persona block names what belongs to others.
- Report a problem once. If it repeats, list its locations in one finding.
- Mark a claim you couldn't check in the files as (unverified).
- Don't edit any file.

## Severity
- Blocker: someone following the artifact would do the wrong thing, get stuck, lose data or expose personal or regulated data, or the artifact can't meet one of its stated goals.
- Important: fix before the owner approves the artifact.
- Nice-to-have: can wait for a later release.

## Output
Markdown, under 900 words, in four sections.

### Findings
At most 15, most important first. For each:
**N. Severity · Location**
Problem: one or two sentences.
Change: the concrete edit you'd make.

A location is a use case name with its step or path ID (Add a Device E12a.2), a screen and state for mockups, a section heading for a PR/FAQ, design notes, guides, specs, architecture recommendations, build plans and other documents, or a test case, requirement or task ID. For a problem between documents, give both locations.

### Keep
Up to three things the artifact does well, with locations, so edits don't remove them.

### Disagreements with decisions
Up to three. Name the decision and where it's recorded, the consequence you see, and your alternative. Write "None" if you have none.

### Outside my lane
Up to two blockers you noticed in another persona's lane, one line each, tagged with that persona. Write "None" if you have none.
```
