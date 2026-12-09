# CLAUDE.md: <Site name>

Astro static site for <domain>. Built under the astro-content-site house rules. Step-by-step guides for editing content are in `docs/`.

## The three rules

1. **All content lives in markdown.** Page text, the header, the footer, nav labels, button labels, alt text, aria labels, the skip link and the 404 page. Content files are in `content/`, written as markdown with frontmatter.
2. **One stylesheet per theme.** All styling is in `src/styles/themes/<theme>.css`. No `<style>` blocks, no `style=` attributes, no CSS modules, no Tailwind, no per-page CSS.
3. **Astro files are templates only.** Files in `src/` hold structure and logic. They contain no words a visitor reads, no colors, no inline `<svg>` and no styling.

`npm run check` enforces these, and `npm run build` runs it first. When a template needs new text, add a frontmatter field to the content file, add it to the schema in `src/content.config.ts`, then render it.

## Exceptions

None. Exceptions need Todd's approval, an entry in `scripts/template-exceptions.json` and a row here.

| File | Rule | Reason |
|---|---|---|

## Layout

<Fill in from references/structure.md: collections, routes, templates.>

## Styling

<Theme name(s), how to switch (`SITE_THEME=<name> npm run build`), fonts and where they come from, design notes.>

## URLs and redirects

<URLs that must not change and why: printed links, comment threads keyed by path, inbound links.> Any moved page gets a 301 in `content/site/redirects.md` first.

## Dependencies

`astro`, `js-yaml`. <Each added package and the reason for it.>

## Deployment

<Cloudflare project, build command `npm run build`, output `dist`, branch previews.>
