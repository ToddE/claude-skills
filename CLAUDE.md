# claude-skills

This repo is public. Everything in it ships: SKILL.md files, `references/`, templates, READMEs, test output under `product-management/test/`, and the GitHub Pages files (`index.html`, `examples.html`). Release zips are built from these files and stay downloadable after the files change.

## No real companies or people in examples

Worked examples, personas, sample use cases, test inputs and test output must not name a real company, client, employer, product or person.

- Use a generic role in place of the name: Carrier, Retailer, Hospital, Bank, Supplier. Use a placeholder such as `[PARTNER_NAME]` where the name would be filled in later.
- Remove fingerprints too. Internal system names, acronyms, project code names and product names can identify a real engagement without naming the company. Rename them to describe what the system does (for example, "Subscriber Profile Service", not the system's internal acronym).
- Invent a fictional company when an example needs a name. Search the name first to make sure it isn't a real company in the same field.

Allowed:

- The repo author's name in author lines, LICENSE files, plugin manifests, and skills that describe the author's own preferences.
- Tools, platforms and methods a skill actually uses or cites: GitHub, Jira, Slack, Cloudflare, Astro, Amazon's Working Backwards method, Anthropic and Claude.

### Before every commit

Read the diff for names that break this rule, including ones that are only implied. If a name is found that was already pushed, stop and tell Todd. Editing the file doesn't remove it from git history or from the release zips. Taking it out of the repo means a history rewrite, a force-push and rebuilt release assets.
