// A pull request that changes site/ must name the spec it follows, for example specs/001-landing-page.
// Usage: PR_BODY="..." node scripts/check-pr.mjs <base commit>
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const base = process.argv[2];
if (!base) throw new Error('Give the base commit, for example: npm run check:pr -- origin/main');

const changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean);
const named = [...(process.env.PR_BODY ?? '').matchAll(/specs\/(\d{3}-[a-z0-9-]+)/g)].map(([, name]) => name);
const specs = named.filter((name) => existsSync(`specs/${name}`));

if (changed.some((file) => file.startsWith('site/')) && !specs.length) {
  console.error('✗ This pull request changes site/. Name its spec in the description, for example specs/001-landing-page.');
  process.exit(1);
}
console.log('Pull request follows the spec rule.');
