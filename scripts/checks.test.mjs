// Breaks a copy of the repository in one way at a time, and expects the matching check to fail.
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { stampLinks } from './fingerprint.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const copies = [];
after(() => copies.forEach((copy) => rmSync(copy, { recursive: true, force: true })));

function copyRepo() {
  const copy = mkdtempSync(join(tmpdir(), 'om-checks-'));
  copies.push(copy);
  for (const path of ['specs', 'site']) cpSync(join(repo, path), join(copy, path), { recursive: true });
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], { cwd: copy });
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'start');
  return { copy, git };
}
const edit = (copy, file, change) => writeFileSync(join(copy, file), change(readFileSync(join(copy, file), 'utf8')));
const run = (script, args, options) => {
  const { status, stdout, stderr } = spawnSync('node', [join(repo, 'scripts', script), ...args], { encoding: 'utf8', ...options });
  return { status, output: stdout + stderr };
};

test('an unchanged copy passes', () => {
  const { copy } = copyRepo();
  assert.deepEqual(run('check.mjs', [`--root=${copy}`]), { status: 0, output: 'All checks passed.\n' });
});

const breaks = {
  'a missing spec file': [/tasks\.md is missing/, (copy) => rmSync(join(copy, 'specs/001-landing-page/tasks.md'))],
  'a requirement nobody covers': [/001-landing-page: R99 has no task or measurement/, (copy) =>
    edit(copy, 'specs/001-landing-page/requirements.md', (text) => text + '\n- **R99** New rule\n')],
  'a task for a requirement that does not exist': [/001-landing-page: R98 is used/, (copy) =>
    edit(copy, 'specs/001-landing-page/tasks.md', (text) => text + '\n- [ ] **T99** Step (R98)\n')],
  'a broken link': [/missing\.jpg does not exist/, (copy) =>
    edit(copy, 'site/index.html', (text) => text.replace(/assets\/img\/haldi\.jpg[^"]*/, 'assets/img/missing.jpg'))],
  'a changed file whose link was not updated': [/Run npm run stamp/, (copy) =>
    edit(copy, 'site/assets/css/site.css', (text) => text + '\n')],
  'a huge image': [/huge\.jpg is over 300 KB/, (copy) => writeFileSync(join(copy, 'site/assets/img/huge.jpg'), Buffer.alloc(301 * 1024))],
  'a site that is too heavy': [/over the 2 MB limit/, (copy) => writeFileSync(join(copy, 'site/video.bin'), Buffer.alloc(2 * 1024 * 1024))],
  'a badly formed setting': [/orderWhatsApp is not in the right format/, (copy) =>
    edit(copy, 'site/assets/js/config.js', (text) => text.replace(/orderWhatsApp: '[^']*'/, "orderWhatsApp: '+91 90000'"))],
  'a password in the code': [/seems to contain a FTP password/, (copy) =>
    writeFileSync(join(copy, 'notes.txt'), ['FTP', 'PASSWORD=not-a-real-one'].join('_'))],
};
for (const [name, [expected, breakIt]] of Object.entries(breaks)) {
  test(`fails on ${name}`, () => {
    const { copy } = copyRepo();
    breakIt(copy);
    const { status, output } = run('check.mjs', [`--root=${copy}`]);
    assert.equal(status, 1);
    assert.match(output, expected);
  });
}

test('launch check blocks the draft line and empty settings, and passes without them', () => {
  const { copy } = copyRepo();
  edit(copy, 'site/index.html', (text) => text.replace(/<meta name="robots"[^>]*>\n/, '').replace('</head>', '<meta name="robots" content="noindex">\n</head>'));
  edit(copy, 'site/assets/js/config.js', (text) => text.replace(/(gaMeasurementId|orderWhatsApp): '[^']*'/g, "$1: ''"));
  const draft = run('check.mjs', [`--root=${copy}`, '--launch']);
  assert.equal(draft.status, 1);
  assert.match(draft.output, /gaMeasurementId is not set[^]*orderWhatsApp is not set[^]*noindex/);

  edit(copy, 'site/index.html', (text) => text.replace('<meta name="robots" content="noindex">\n', ''));
  edit(copy, 'site/assets/js/config.js', (text) => text.replace("gaMeasurementId: ''", "gaMeasurementId: 'G-TEST000000'").replace("orderWhatsApp: ''", "orderWhatsApp: '910000000000'"));
  edit(copy, 'site/index.html', (text) => stampLinks(text, join(copy, 'site')));
  assert.deepEqual(run('check.mjs', [`--root=${copy}`, '--launch']), { status: 0, output: 'Ready to launch.\n' });
});

test('a pull request that changes site/ must name a real spec', () => {
  const { copy, git } = copyRepo();
  const pr = (body) => run('check-pr.mjs', ['HEAD~1'], { cwd: copy, env: { ...process.env, PR_BODY: body } }).status;
  edit(copy, 'site/robots.txt', (text) => text + '\n');
  git('commit', '-qam', 'change site');
  assert.equal(pr('Small fix'), 1);
  assert.equal(pr('Spec: specs/999-nothing'), 1);
  assert.equal(pr('Spec: `specs/001-landing-page/`'), 0);
  edit(copy, 'specs/README.md', (text) => text + '\n');
  git('commit', '-qam', 'change specs');
  assert.equal(pr('Only words'), 0);
});

test('live check passes on this version and fails on another', async () => {
  let page = readFileSync(join(repo, 'site/index.html'));
  const server = createServer((req, res) => {
    try {
      res.end(req.url === '/' ? page : readFileSync(join(repo, 'site', req.url)));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const live = () => new Promise((done) => {
    const child = spawn('node', [join(repo, 'scripts/check-live.mjs'), `http://127.0.0.1:${server.address().port}`], { env: { ...process.env, LIVE_ATTEMPTS: '1' } });
    let output = '';
    child.stdout.on('data', (data) => { output += data; });
    child.stderr.on('data', (data) => { output += data; });
    child.on('close', (status) => done({ status, output }));
  });
  try {
    assert.equal((await live()).status, 0);
    page = 'Parked Domain';
    const parked = await live();
    assert.equal(parked.status, 1);
    assert.match(parked.output, /home page is not the version/);
  } finally {
    server.close();
  }
});
