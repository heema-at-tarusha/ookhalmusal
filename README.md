# Ookhal Musal

The website for [ookhalmusal.com](https://ookhalmusal.com), built spec first.

| Folder | What it holds |
| --- | --- |
| `specs/` | What we are building and why. Start with [specs/README.md](specs/README.md). |
| `site/` | The landing page. This folder, and nothing else, is published. |
| `tests/`, `scripts/` | Checks that run on every pull request. |
| `legacy-site/` | The November 2026 version of the site, kept for reference. It is not published. |

## Run it

You need Node 22 or newer.

```sh
npm ci
npm run serve         # preview at http://localhost:4173
npm run check         # specs, links, image sizes, settings
npx playwright install chromium   # once, before the first test run
npm test              # browser tests on phone and desktop sizes
npm run check:launch  # what is still missing before going live
```

## Settings

The Google Analytics ID and the WhatsApp order number go in `site/assets/js/config.js`. Both are public by nature. Passwords and API keys never go in this repository, because it is public.
