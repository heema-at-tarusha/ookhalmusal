// Guardrails that run on every pull request. With --launch, also checks that the site is ready for the public.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const problems = [];

// 1. Every feature folder in specs/ has the four spec files.
const specFiles = ['requirements.md', 'design.md', 'measurement.md', 'tasks.md'];
for (const entry of readdirSync(join(root, 'specs'), { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const file of specFiles) {
    if (!existsSync(join(root, 'specs', entry.name, file))) problems.push(`specs/${entry.name}/${file} is missing`);
  }
}

// 2. Every local file that a page points to exists, and images stay under 300 KB.
const siteFiles = readdirSync(join(root, 'site'), { recursive: true }).map((file) => join('site', file));
for (const file of siteFiles) {
  if (/\.(jpe?g|png|webp|svg)$/i.test(file) && statSync(join(root, file)).size > 300 * 1024) {
    problems.push(`${file} is over 300 KB`);
  }
  if (!file.endsWith('.html')) continue;
  const html = read(file);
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

// 4. Launch only: the page can be found on Google.
if (launch && /name="robots"[^>]*noindex/.test(read('site/index.html'))) {
  problems.push('site/index.html still has the noindex draft line');
}

if (problems.length) {
  console.error(problems.map((problem) => '✗ ' + problem).join('\n'));
  process.exit(1);
}
console.log(launch ? 'Ready to launch.' : 'All checks passed.');
