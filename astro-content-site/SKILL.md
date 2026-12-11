---
name: astro-content-site
description: Todd's house architecture for Astro content sites (personal, marketing, publishing, documentation). Use when creating a new Astro site, migrating a site to Astro (from Hugo, WordPress, static HTML or another framework), or changing templates, styles, content collections, navigation, icons, themes or redirects in an existing Astro content site. Keeps every word in markdown with frontmatter, every style in one stylesheet per theme, and .astro files as templates only, enforced by a checker script. Not for app-like Astro projects with server output, auth or a database.
---
*Author: Todd Emerson · https://github.com/ToddE/claude-skills · MIT*

# Astro Content Site

Build Astro sites so a non-developer can change any word through markdown, and the look can change through one stylesheet. Templates hold structure and logic only.

The three core rules:

1. **Content lives in markdown.** Page text, nav, footer, button labels, alt text, aria labels, the skip link and the 404 page all come from `.md` files with frontmatter in the top-level `content/` folder.
2. **One stylesheet per theme.** All styling for a theme lives in `src/styles/themes/<theme>.css`. No `<style>` blocks, `style=` attributes, CSS modules, scoped styles or Tailwind.
3. **Astro files are templates only.** Files in `src/` contain no words a visitor reads, no colors, no icons and no styling. They render what the markdown supplies and carry class names for the stylesheet.

A checker script enforces these (see Rule 1). Rules nobody checks drift: in Todd's projects without a checker, 8 of 9 sites ended up with `style=` attributes in their templates.

## When this applies

Use it for sites that are mostly content: a personal site, a company or product marketing site, a publisher's catalog, a documentation site. Static output, edited by one person or a small team, possibly through a git-based CMS.

Skip it for app-like Astro projects with server output, sign-in, a database or heavy client interactivity. Those need component-scoped styles and a framework, and these rules get in the way. If a content site later gains one app-like feature (a form handler, a search endpoint), keep the site under these rules and put the feature's server code in a Worker under `/api/*`.

These rules are Todd's preferences, not Astro's defaults. Astro's documentation recommends component-scoped `<style>` blocks, and most Astro sites keep UI labels in templates. This house style gives up scoping in exchange for one flat stylesheet you can audit, and gives up convenience so an editor can change any word without opening code.

## Exceptions

Default to none. When a rule can't hold for a specific piece of markup, record a named exception instead of quietly breaking the rule:

- Add an entry to `scripts/template-exceptions.json` with the file, the rule it breaks and the reason. The checker skips only that file and rule.
- List the exception in the project's CLAUDE.md with the same reason.
- Ask Todd before adding one. Example of an accepted exception: illustrative mockup content in a marketing page (fake invoice rows, dashboard sample data) hard-coded in the template, because it is example UI rather than editable copy.

## The rules

### Enforcement

1. **Ship the checker in every site.** Copy `templates/check-templates.mjs` to `scripts/` and `templates/template-exceptions.json` beside it. Run it as `npm run check` and as the first step of `npm run build`, so a violation fails the deploy. It fails on `<style>` blocks, `style=` attributes, stylesheets outside `src/styles/themes/`, CSS imports other than the theme, inline `<svg>`, hex colors, font CDNs, literal visible text and literal text in `alt`, `title`, `placeholder` and `aria-label`.

### Content

2. **Put every visible string in markdown.** This covers UI labels as well as page copy: "Read more," pagination labels, the menu button's aria label, form labels and messages, the skip link, the 404 heading. Labels shared across pages go in `content/site/settings.md`. Labels for one page go in that page's frontmatter.
3. **Keep site-wide pieces in a `site` collection.** `content/site/settings.md` (title, description, language, URL, analytics, social links, shared labels), `header.md` (nav), `footer.md` (footer links, legal links, footer text), `redirects.md`.
4. **Give every collection a schema** in `src/content.config.ts`, using the `glob` loader with `base: './content/<collection>'`. Comment each field with what it does and where it renders. To add text to a template: add the field to the content file, then to the schema, then render it. An empty optional field renders nothing, so templates never need fallback copy.
5. **Route content through one catch-all page.** `src/pages/[...slug].astro` renders the `pages` collection, so the file path is the URL (`content/pages/about.md` serves `/about/`). A `template:` field in frontmatter picks the layout. Collections with their own URL scheme (posts, case studies) get their own route file and their own content folder.
6. **Pair every image with alt text.** The schema makes `alt` required whenever an image field is set; use `""` for a decorative image. Store uploads as WebP at most 1600px on the long side, under stable file names.
7. **Style markdown output with `.prose` selectors.** Put the rendered body inside `<div class="prose">` and style `.prose h2`, `.prose blockquote` and so on in the stylesheet. Don't add HTML or classes to content files to get a look.

### Styles and icons

8. **Keep icons as SVG files.** Store them in `public/images/icons/` and reference them by path from frontmatter (`icon: /images/icons/linkedin.svg`). For a one-color icon, have a helper in `src/lib/` read the file at build time and render it with `set:html`, with `fill="currentColor"` in the SVG so it takes the stylesheet's color. Render multicolor logos with `<img>`. A fixed brand mark the stylesheet always shows can be a CSS `mask-image` taking a color token. Templates never contain `<svg>`, and no icon font (Font Awesome and similar).
9. **Write plain CSS with custom properties.** No Tailwind, CSS modules, `is:global`, Sass or PostCSS plugins. Organize the stylesheet as: fonts, tokens in `:root`, base, layout, components, pages, utilities. Change the look by editing tokens first. Add a class to the stylesheet before adding markup that uses it.
10. **Rename one of two colliding class names.** When two pages use one class name for two different looks, give one a specific, descriptive name. Don't scope, prefix by page or duplicate the rule.
11. **Make themes interchangeable stylesheets.** Each theme is one complete file in `src/styles/themes/`, styling the same class names. The layout imports `@theme/site.css`, and `astro.config.mjs` aliases that path to the theme named by `SITE_THEME` (with a default), so each build bundles one theme and only that theme's fonts. See `references/structure.md` for the config. A per-section color variation (a book's cover colors, a product line) is a `.theme-<name>` class in the same stylesheet that overrides a few tokens, picked by a frontmatter field.

### Privacy and analytics

12. **Self-host fonts.** Use `@fontsource-variable/*` packages imported from the theme stylesheet, or woff2 files in `public/fonts/` with the license beside them. No Google Fonts or other font CDN, so a visit sends nothing to a third party.
13. **Load analytics from settings, in production only.** Self-hosted Umami, configured in `content/site/settings.md` (host, website ID, domains). Leaving the website ID out loads no analytics. A small script in `public/scripts/` loads it only on the listed domains, and never when the visitor sends Global Privacy Control or has opted out.

### Hosting and URLs

14. **Build static and host on Cloudflare.** `output: 'static'`, `build: { format: 'directory' }`, deployed to Cloudflare (Workers static assets or Pages) from git. Server code, when needed, lives in a Worker under `/api/*`.
15. **Keep old URLs working.** Redirects live in `content/site/redirects.md`, and an integration writes them to `dist/_redirects` as 301s (`templates/redirects.mjs`). Before migrating a site, inventory every live URL (sitemap, then a crawl) and make each one either resolve or redirect. Comment systems keyed by path (giscus, Disqus) lose a page's comments when its URL changes.
16. **Cover accessibility basics.** A skip link to `#main`, `aria-current="page"` on the active nav link, visible focus rings, real alt text from frontmatter, one `<h1>` per page, `lang` from settings.
17. **Open links to other sites in a new tab.** A link is external when it starts with `http(s)://` and its host differs from the site's own URL in settings. One helper in `src/lib/external-links.mjs` decides this for both kinds of link: a Sätteri plugin adds `target="_blank"`, `rel="noopener"` and an `external-link` class (for the stylesheet's icon) to markdown links, and templates spread `linkAttrs(href, Astro.site)` into every `<a>` whose `href` comes from content (nav, footer, social links). A content test fails the build on any external link in `dist/` without `target="_blank"`.

### Housekeeping

18. **Add few dependencies.** Start with `astro`, plus `js-yaml` if a build script reads frontmatter. Add a package only when a feature needs it, and note the reason in CLAUDE.md. Client JavaScript is plain scripts in `public/scripts/` loaded with `defer`; no React, Vue or Svelte islands unless a feature can't work without them.
19. **Write two kinds of docs.** The project's `CLAUDE.md` states these rules, the exceptions and the reasons (start from `templates/CLAUDE.md`). `docs/` holds step-by-step guides for the person editing content: `content.md` (adding a page, a post, a nav link), `design.md` (tokens, themes), `deployment.md`.

## Workflow

### Starting a new site

1. Read `references/structure.md` and create the folders and files it lists.
2. Copy the templates: `check-templates.mjs` and `template-exceptions.json` to `scripts/`, `redirects.mjs` to `src/lib/`, `CLAUDE.md` to the project root, filling in the site-specific parts.
3. Write the schemas before the templates, then the content files, then the templates, then the stylesheet.
4. Run `npm run check` and `npm run build` before each commit.

### Migrating a site to Astro

1. Inventory every live URL, including feeds, tag pages and asset paths, before writing any code. Save it as a test fixture.
2. Move existing content with `git mv` so file history follows it. Convert frontmatter field names to the new schema in the same commit as the move, or in the commit right after it.
3. Map each old URL to its new home. Anything that can't keep its path gets a 301 in `redirects.md`.
4. Add a test asserting each URL in the inventory resolves or redirects in `dist/`.
5. Port the look into the theme stylesheet from the old site's rendered CSS, not from its theme source, so the result matches what visitors saw.

### Changing an existing site

- New text in a template: content file, then schema, then template.
- New visual treatment: class in the stylesheet first, then markup.
- New icon: SVG file in `public/images/icons/`, path in frontmatter.
- New link in a template whose `href` comes from content: spread `linkAttrs(href, Astro.site)` into it.
- Before finishing: `npm run check`, `npm run build`, and a look at the changed pages in `npm run dev`.

## Reference

- `references/structure.md`: folder layout, `content.config.ts` pattern, theme alias config, layout head, icon helper.
- `templates/check-templates.mjs`: the rules checker.
- `templates/template-exceptions.json`: empty exceptions list with the entry format.
- `templates/redirects.mjs`: builds `dist/_redirects` from `content/site/redirects.md`.
- `templates/CLAUDE.md`: starting point for a project's CLAUDE.md.
