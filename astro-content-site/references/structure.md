# Structure and patterns

Starting layout for an Astro content site under the astro-content-site rules. Adapt names to the site; keep the split between `content/` (words), `src/` (templates) and `src/styles/themes/` (look).

## Folders

```
<site>/
  CLAUDE.md                      rules, exceptions, reasons (from templates/CLAUDE.md)
  astro.config.mjs               static output, theme alias, redirects integration
  package.json                   check runs first in build
  content/                       every word a visitor reads
    site/
      settings.md                title, description, lang, url, themeColor, analytics, social, shared labels
      header.md                  nav links, menu button labels
      footer.md                  footer links, legal links, footer text
      redirects.md               old path -> new path
    pages/                       file path = URL; served by src/pages/[...slug].astro
      index.md
      about.md
      404.md
    posts/                       a collection with its own route and folder
  public/
    fonts/                       woff2 files + license (if not using @fontsource)
    images/                      stable names; uploads as WebP
    images/icons/                one-color SVGs use fill="currentColor"
    scripts/                     plain JS, loaded with defer (nav.js, analytics.js)
    favicon.svg, favicon.ico, apple-touch-icon.png
  src/
    content.config.ts            collections and schemas
    layouts/Base.astro           html shell, head, skip link, header, footer
    components/                  SiteHeader, SiteFooter, PostList, ...
    pages/
      [...slug].astro            renders content/pages
      404.astro                  renders content/pages/404.md
      posts/[...slug].astro      renders content/posts
      rss.xml.ts                 if the site has posts
    lib/                         helpers: icons.ts, paths.ts, redirects.mjs, external-links.mjs
    styles/themes/
      default.css                the one stylesheet for this theme
  scripts/
    check-templates.mjs
    template-exceptions.json
  tests/                         node --test: URL inventory, redirects, no font CDN
  docs/                          content.md, design.md, deployment.md (for the editor)
```

A single-theme site still keeps its stylesheet at `src/styles/themes/default.css`, so adding a second theme later changes no paths.

## package.json scripts

```json
{
  "scripts": {
    "dev": "astro dev",
    "check": "node scripts/check-templates.mjs",
    "build": "node scripts/check-templates.mjs && astro build",
    "preview": "astro preview",
    "test": "npm run build && node --test \"tests/*.test.mjs\""
  }
}
```

## astro.config.mjs

```js
// @ts-check
import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import redirects from './src/lib/redirects.mjs';

// SITE_THEME picks src/styles/themes/<name>.css. Base.astro imports '@theme/site.css',
// which this alias points at, so each build bundles one theme and only its fonts.
const theme = process.env.SITE_THEME || 'default';
const themeFile = fileURLToPath(new URL(`./src/styles/themes/${theme}.css`, import.meta.url));
if (!/^[a-z0-9-]+$/.test(theme) || !existsSync(themeFile)) {
  throw new Error(`SITE_THEME="${theme}": no stylesheet at src/styles/themes/${theme}.css`);
}

export default defineConfig({
  site: 'https://example.com',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [redirects()],
  vite: { resolve: { alias: { '@theme/site.css': themeFile } } },
});
```

## content.config.ts

```ts
// Content lives in /content as markdown with frontmatter. Templates in src/ hold no content of their own.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const link = z.object({ label: z.string(), href: z.string() });
// An image always carries alt text; "" marks it decorative.
const image = z.object({ src: z.string(), alt: z.string() });

// Site-wide pieces: settings.md, header.md, footer.md, redirects.md.
const site = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/site' }),
  schema: z.object({
    // settings.md
    siteTitle: z.string().optional(),
    description: z.string().optional(),
    lang: z.string().default('en'),
    themeColor: z.string().optional(),        // <meta name="theme-color">; browsers can't read CSS tokens here
    skipLink: z.string().optional(),
    social: z.array(link.extend({ icon: z.string() })).optional(),   // icon: /images/icons/<name>.svg
    labels: z.record(z.string(), z.string()).optional(),            // shared UI strings: readMore, newer, older...
    analytics: z.object({
      host: z.string().url(),
      websiteId: z.string(),
      domains: z.array(z.string()).default([]),
    }).optional(),                            // leave out to load no analytics
    // header.md
    nav: z.array(link).optional(),
    menuLabel: z.string().optional(),
    closeLabel: z.string().optional(),
    // footer.md
    links: z.array(link).optional(),
    legal: z.array(link).optional(),
    // redirects.md
    redirects: z.array(z.object({
      from: z.string().startsWith('/'),
      to: z.string(),
      status: z.union([z.literal(301), z.literal(302)]).default(301),
    })).optional(),
  }),
});

// Every page. The file path is the URL: pages/about.md -> /about/.
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),       // meta description and lede
    template: z.enum(['page', 'home', 'list']).default('page'),
    hero: image.optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { site, pages };
```

## Base.astro head

```astro
---
// Page shell. Every word comes from content/site/*.md or the page's own markdown.
import '@theme/site.css';
import { getEntry } from 'astro:content';
import SiteHeader from '../components/SiteHeader.astro';
import SiteFooter from '../components/SiteFooter.astro';

interface Props { title: string; description?: string }
const { title, description } = Astro.props;
const s = (await getEntry('site', 'settings'))?.data ?? {};
const fullTitle = s.siteTitle && s.siteTitle !== title ? `${title} | ${s.siteTitle}` : title;
---
<!doctype html>
<html lang={s.lang}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{fullTitle}</title>
    {(description ?? s.description) && <meta name="description" content={description ?? s.description} />}
    <link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    {s.themeColor && <meta name="theme-color" content={s.themeColor} />}
    <script is:inline src="/scripts/nav.js" defer></script>
    {import.meta.env.PROD && s.analytics?.websiteId && (
      <script src="/scripts/analytics.js" defer
              data-host={s.analytics.host} data-website-id={s.analytics.websiteId}
              data-domains={s.analytics.domains.join(',')}></script>
    )}
  </head>
  <body>
    {s.skipLink && <a class="skip-link" href="#main">{s.skipLink}</a>}
    <SiteHeader />
    <main id="main" class="site-main"><slot /></main>
    <SiteFooter />
  </body>
</html>
```

`public/scripts/analytics.js` reads the data attributes, returns early when `navigator.globalPrivacyControl` is true, when the visitor has opted out (a localStorage flag set by an opt-out link) or when `location.hostname` is not in `domains`, and otherwise appends the Umami script.

## Icons

```ts
// src/lib/icons.ts: reads an SVG named in frontmatter so templates render it without inline <svg>.
// Resolve from the project root: import.meta.url points into dist/ once the build bundles this file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function icon(path: string): string {
  if (!/^\/images\/icons\/[a-z0-9-]+\.svg$/.test(path)) throw new Error(`icon path must be /images/icons/<name>.svg: ${path}`);
  return readFileSync(join(process.cwd(), 'public', path), 'utf8');
}
```

```astro
{s.social?.map((l) => (
  <a class="social-link" href={l.href} {...linkAttrs(l.href, Astro.site)} aria-label={l.label}>
    <span class="icon" aria-hidden="true" set:html={icon(l.icon)} />
  </a>
))}
```

The stylesheet sizes `.icon svg` and sets its `color`; the SVG uses `fill="currentColor"`.

## External links (Astro 7)

Links to other sites open in a new tab, in markdown and in templates. Keep the host check in one file. Astro 7's default Markdown processor is Sätteri: `markdown.rehypePlugins` and `markdown.remarkPlugins` no longer run unless you install `@astrojs/markdown-remark`. Write a Sätteri hast plugin instead, and list `@astrojs/markdown-satteri` in `package.json` since the config imports it:

```js
// src/lib/external-links.mjs
/** True when href points to another site. `site` is the site's own URL (string or URL). */
export function isExternal(href, site) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return false;
  const ownHost = site ? new URL(site).host : undefined;
  return new URL(href).host !== ownHost;
}

/** Attributes for a template link: <a href={x} {...linkAttrs(x, Astro.site)}>. */
export function linkAttrs(href, site) {
  return isExternal(href, site) ? { target: '_blank', rel: 'noopener' } : {};
}

// Sätteri plugin: class "external-link" (the stylesheet adds an icon) and a new tab for markdown links.
export default function externalLinks({ site } = {}) {
  return {
    name: 'external-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties?.href;
        if (!isExternal(href, site)) return;
        const cls = node.properties.className ?? [];
        ctx.setProperty(node, 'className', [...(Array.isArray(cls) ? cls : [cls]), 'external-link']);
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', ['noopener']);
      },
    },
  };
}
```

```js
// astro.config.mjs
import { satteri } from '@astrojs/markdown-satteri';
import externalLinks from './src/lib/external-links.mjs';
// ...
markdown: { processor: satteri({ hastPlugins: [externalLinks({ site })] }) },
```

```astro
---
import { linkAttrs } from '../lib/external-links.mjs';
---
{h.nav?.map((link) => <a href={link.href} {...linkAttrs(link.href, Astro.site)}>{link.label}</a>)}
```

A test in `tests/` walks `dist/` and fails on any `<a href="http...">` to another host without `target="_blank"`.

`astro preview` in Astro 7 starts a background server; stop it with `astro preview stop`.

## Stylesheet order

```css
/* <Site>: the one stylesheet for the <theme> theme. Templates carry class names only. */
/* 1. Fonts (@font-face or @import of @fontsource-variable packages) */
/* 2. Tokens (:root custom properties: colors, type, spacing, measure, radius, shadow) */
/* 3. Section themes (.theme-<name> overriding a few tokens) */
/* 4. Base (reset, body, links, focus rings, .skip-link) */
/* 5. Layout (header, nav, main, footer) */
/* 6. Components */
/* 7. Pages and templates */
/* 8. Prose (.prose descendants: markdown output) */
/* 9. Utilities (.visually-hidden) */
```
