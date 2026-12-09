// Builds dist/_redirects from content/site/redirects.md. Cloudflare (Workers static assets and Pages)
// reads _redirects before serving any page, so these are true 301s, not meta-refresh pages.
// `npm run dev` doesn't apply them; `npx wrangler dev` after a build does.
//
// content/site/redirects.md:
//   ---
//   redirects:
//     - { from: /posts/OldName/, to: /posts/old-name/, status: 301 }
//   ---
// The build fails on a malformed entry or a path listed twice.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import yaml from 'js-yaml';

export function buildRedirects(file = 'content/site/redirects.md') {
  const lines = ['# Generated from content/site/redirects.md. Edit that file, not this one.'];
  if (!existsSync(file)) return lines.join('\n') + '\n';
  const m = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const entries = (m && yaml.load(m[1])?.redirects) || [];
  const seen = new Set();
  for (const r of entries) {
    const status = r.status ?? 301;
    if (typeof r.from !== 'string' || !r.from.startsWith('/')) throw new Error(`${file}: "from" must start with /: ${JSON.stringify(r)}`);
    if (typeof r.to !== 'string' || !/^(\/|https:\/\/)/.test(r.to)) throw new Error(`${file}: "to" must start with / or https://: ${JSON.stringify(r)}`);
    if (![301, 302].includes(status)) throw new Error(`${file}: status must be 301 or 302: ${JSON.stringify(r)}`);
    if (seen.has(r.from)) throw new Error(`${file}: "${r.from}" is listed twice`);
    seen.add(r.from);
    lines.push(`${r.from}  ${r.to}  ${status}`);
  }
  return lines.join('\n') + '\n';
}

// Astro integration: writes dist/_redirects after each build.
export default function redirects() {
  return {
    name: 'content-redirects',
    hooks: { 'astro:build:done': ({ dir }) => writeFileSync(new URL('_redirects', dir), buildRedirects()) },
  };
}
