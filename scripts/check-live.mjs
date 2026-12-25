// Checks the published site after an upload. Usage: npm run check:live [-- https://ookhalmusal.com]
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const origin = (process.argv[2] ?? 'https://ookhalmusal.com').replace(/\/$/, '');
const { host } = new URL(origin);
const attempts = Number(process.env.LIVE_ATTEMPTS ?? 10);
const local = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');
const get = (url) => fetch(url, { signal: AbortSignal.timeout(15_000), headers: { 'Cache-Control': 'no-cache' } });

async function findProblems() {
  const problems = [];
  const check = async (name, test) => {
    try {
      if (!(await test())) problems.push(name);
    } catch (error) {
      problems.push(`${name} (${error.cause?.code ?? error.message})`);
    }
  };
  const isHome = async (url) => {
    const page = await get(url);
    return page.ok && page.url === `${origin}/` && (await page.text()) === local('index.html');
  };
  const checks = [
    check('the home page is not the version in this commit', () => isHome(`${origin}/`)),
    ...['assets/js/config.js', 'assets/js/order.js', 'assets/js/analytics.js', 'assets/css/site.css'].map((path) =>
      check(`${path} is not the version in this commit`, async () => (await (await get(`${origin}/${path}`)).text()) === local(path))),
    ...['admin.html', 'specs/README.md', 'package.json'].map((path) =>
      check(`${path} can be opened, but should not be published`, async () => (await get(`${origin}/${path}`)).status === 404)),
  ];
  if (origin.startsWith('https:')) {
    checks.push(check('http:// does not lead to the secure site', () => isHome(`http://${host}/`)));
    checks.push(check('www does not lead to the main address', () => isHome(`https://www.${host}/`)));
  }
  await Promise.all(checks);
  return problems;
}

// New files can take a few minutes to reach every server, so try again before failing.
for (let attempt = 1; ; attempt++) {
  const problems = await findProblems();
  if (!problems.length) break;
  if (attempt >= attempts) {
    console.error(problems.map((problem) => '✗ ' + problem).join('\n'));
    process.exit(1);
  }
  await wait(30_000);
}
console.log(`${origin} is live and correct.`);
