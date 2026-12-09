// Enforces the site's rules: templates in src/ hold no content and no styling.
// Run with: npm run check   (also the first step of npm run build)
// Usage: node scripts/check-templates.mjs [srcDir]   (default: src)
//
// Named exceptions live in scripts/template-exceptions.json:
//   [{ "file": "src/pages/index.astro", "rule": "literal-text", "reason": "Mockup sample rows, not editable copy" }]
// An exception without a reason is itself an error.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = process.argv[2] ?? 'src';
const here = dirname(fileURLToPath(import.meta.url));
const exceptionsFile = join(here, 'template-exceptions.json');

const problems = [];
const exceptions = existsSync(exceptionsFile) ? JSON.parse(readFileSync(exceptionsFile, 'utf8')) : [];
for (const e of exceptions) {
  if (!e.file || !e.rule || !e.reason?.trim()) problems.push(`template-exceptions.json: entry needs file, rule and reason: ${JSON.stringify(e)}`);
}
const excepted = (file, rule) => exceptions.some((e) => e.reason?.trim() && e.rule === rule && relative('.', file) === e.file);

const files = [];
const otherCss = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.astro')) files.push(p);
    else if (/\.(css|scss|sass|less)$/.test(p) && !p.includes(join('styles', 'themes'))) otherCss.push(p);
  }
})(srcDir);

for (const p of otherCss) problems.push(`${p} [stray-stylesheet]: stylesheets belong in src/styles/themes/<theme>.css`);

// Removes {expressions} at any nesting depth, keeping line breaks so line-based checks still work.
function stripExpressions(s) {
  let depth = 0, out = '';
  for (const ch of s) {
    if (ch === '{') depth++;
    else if (ch === '}') depth = Math.max(0, depth - 1);
    else if (depth === 0) out += ch;
    else if (ch === '\n') out += '\n';
  }
  return out;
}

const FONT_CDN = /fonts\.(googleapis|gstatic)\.com|use\.typekit\.net|fonts\.bunny\.net|use\.fontawesome\.com|kit\.fontawesome\.com/;
const TEXT_ATTRS = /\s(alt|title|placeholder|aria-label|aria-description|label)\s*=\s*"([^"]*[A-Za-z][^"]*)"/g;

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const script = fm ? fm[1] : '';
  const markup = fm ? src.slice(fm[0].length) : src;
  const flag = (rule, msg) => { if (!excepted(file, rule)) problems.push(`${file} [${rule}]: ${msg}`); };

  // Styling
  if (/<style[\s>]/i.test(markup)) flag('style-block', '<style> block (styles belong in the theme stylesheet)');
  if (/\sstyle\s*=/.test(markup)) flag('inline-style', 'style attribute');
  if (/\bis:global\b/.test(markup)) flag('inline-style', 'is:global styling');
  for (const m of script.matchAll(/import\s+['"]([^'"]+\.(css|scss|sass|less))['"]/g)) {
    if (m[1] !== '@theme/site.css') flag('css-import', `imports ${m[1]} (only the layout imports '@theme/site.css')`);
  }
  if (/(?<!&)#[0-9a-fA-F]{3,8}\b/.test(markup.replace(/href=["'][^"']*["']/g, ''))) flag('hard-coded-color', 'hex color in markup (use a token in the stylesheet, or a settings field for <meta name="theme-color">)');
  if (FONT_CDN.test(src)) flag('font-cdn', 'font or icon CDN (self-host fonts; icons are SVG files)');

  // Icons
  if (/<svg[\s>]/i.test(markup)) flag('inline-svg', 'inline <svg> (put the file in public/images/icons/ and reference it from frontmatter)');

  // Content: literal text in attributes a visitor reads or hears
  for (const m of markup.matchAll(TEXT_ATTRS)) flag('literal-text', `${m[1]}="${m[2].slice(0, 40)}" (move it to content/)`);

  // Content: text between tags that is not whitespace or a {expression}.
  // Known gap: words inside JSX within an expression ({x && <p>Hello</p>}) are not checked.
  const text = stripExpressions(markup
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, ''))
    .replace(/<[^>]+>/g, '\n');                                           // tags
  for (const line of text.split('\n')) {
    const t = line.trim();
    // Leftover pieces of multi-line {expressions} contain code tokens; visible words do not.
    const isCode = /[{}]|=>|&&|\|\||\?|===|^\)+$/.test(t);
    const isEntity = /^(&[a-z#0-9]+;\s*)+$/i.test(t);
    if (t && !isCode && !isEntity && !/^[()\s:;,.&|?·•\-–—/]*$/.test(t)) flag('literal-text', `"${t.slice(0, 60)}" (move it to content/)`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s). See CLAUDE.md for the rules and how to record a named exception.`);
  process.exit(1);
}
console.log(`ok: ${files.length} templates, no literal text, styling or inline icons`);
