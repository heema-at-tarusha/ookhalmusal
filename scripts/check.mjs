// Guardrails that run on every pull request (specs/004-release-checks).
// --launch also checks that the site is ready for the public. --root=<folder> checks another copy, for tests.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stampLinks } from './fingerprint.mjs';

const rootArg = process.argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length);
const root = rootArg ?? fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const problems = [];

// 1. Every feature folder in specs/ has the four spec files.
const specFiles = ['requirements.md', 'design.md', 'measurement.md', 'tasks.md'];
for (const entry of readdirSync(join(root, 'specs'), { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const file of specFiles) {
    if (!existsSync(join(root, 'specs', entry.name, file))) problems.push(`specs/${entry.name}/${file} is missing`);
  }
  if (entry.name !== '_template') checkCoverage(entry.name);
}

// Every requirement (R1, R2...) has a task or a measurement, and neither names a requirement that doesn't exist.
function checkCoverage(spec) {
  const text = (file) => (existsSync(join(root, 'specs', spec, file)) ? read(`specs/${spec}/${file}`) : '');
  const required = new Set([...text('requirements.md').matchAll(/^- \*\*R(\d+)\*\*/gm)].map(([, n]) => Number(n)));
  if (!required.size) problems.push(`specs/${spec}/requirements.md lists no requirements (- **R1** ...)`);
  const covered = new Set();
  for (const [, from, to] of (text('tasks.md') + text('measurement.md')).matchAll(/\bR(\d+)(?: to R(\d+))?/g)) {
    for (let n = Number(from); n <= Number(to ?? from); n++) covered.add(n);
  }
  for (const n of required) if (!covered.has(n)) problems.push(`specs/${spec}: R${n} has no task or measurement`);
  for (const n of covered) if (!required.has(n)) problems.push(`specs/${spec}: R${n} is used but not in requirements.md`);
}

// 2. Every local file that a page points to exists, and images stay under 300 KB.
const siteFiles = readdirSync(join(root, 'site'), { recursive: true }).map((file) => join('site', file));
let siteBytes = 0;
for (const file of siteFiles) {
  if (statSync(join(root, file)).isDirectory()) continue;
  if (/\.(jpe?g|png|webp|svg)$/i.test(file) && statSync(join(root, file)).size > 300 * 1024) {
    problems.push(`${file} is over 300 KB`);
  }
  siteBytes += statSync(join(root, file)).size;
  if (!file.endsWith('.html')) continue;
  const html = read(file);
  if (stampLinks(html, join(root, 'site')) !== html) problems.push(`${file}: a linked file changed. Run npm run stamp`);
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
    if (url.startsWith('#')) {
      if (!html.includes(`id="${url.slice(1)}"`)) problems.push(`${file}: no element for ${url}`);
      continue;
    }
    const path = url.split(/[?#]/)[0];
    const target = path.startsWith('/') ? join('site', path) : join(dirname(file), path);
    if (!existsSync(join(root, target))) problems.push(`${file}: ${url} does not exist`);
  }
}

if (siteBytes > 2 * 1024 * 1024) problems.push(`site/ is ${(siteBytes / 1024 / 1024).toFixed(1)} MB, over the 2 MB limit`);

// 3. Settings are empty or well formed.
const config = read('site/assets/js/config.js');
const setting = (name) => config.match(new RegExp(`^\\s*${name}:\\s*'([^']*)'`, 'm'))?.[1];
const formats = { gaMeasurementId: /^G-[A-Z0-9]{6,}$/, orderWhatsApp: /^\d{11,15}$/ };
const launch = process.argv.includes('--launch');
for (const [name, format] of Object.entries(formats)) {
  const value = setting(name);
  if (value === undefined) problems.push(`config.js: ${name} is missing`);
  else if (value && !format.test(value)) problems.push(`config.js: ${name} is not in the right format`);
  else if (!value && launch) problems.push(`config.js: ${name} is not set yet`);
}

// 4. No passwords or keys in any file that git tracks or would add.
const secrets = {
  'private key': /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  'GitHub token': /\bgh[pousr]_[A-Za-z0-9]{36,}|\bgithub_pat_[A-Za-z0-9_]{50,}/,
  'AWS key': /\bAKIA[A-Z0-9]{16}\b/,
  'Google API key': /\bAIza[A-Za-z0-9_-]{35}/,
  'FTP password': /FTP_PASSWORD\s*[:=]\s*['"]?(?!\$\{\{)[^\s'"`]{6,}/,
};
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
for (const file of new Set(files.split('\n').filter(Boolean))) {
  if (!existsSync(join(root, file)) || /\.(jpe?g|png|webp|woff2?)$/i.test(file)) continue;
  const text = read(file);
  for (const [name, pattern] of Object.entries(secrets)) {
    if (pattern.test(text)) problems.push(`${file} seems to contain a ${name}. Remove it and change it at the source.`);
  }
}

// 5. Launch only: the page can be found on Google.
if (launch && /name="robots"[^>]*noindex/.test(read('site/index.html'))) {
  problems.push('site/index.html still has the noindex draft line');
}

if (problems.length) {
  console.error(problems.map((problem) => '✗ ' + problem).join('\n'));
  process.exit(1);
}
console.log(launch ? 'Ready to launch.' : 'All checks passed.');
