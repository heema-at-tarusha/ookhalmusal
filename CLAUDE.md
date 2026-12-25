# Working in this repository

Spec first: no change to `site/` without a spec that covers it.

1. Find the feature in `specs/`, or copy `specs/_template/` to `specs/NNN-short-name/`.
2. Agree `requirements.md`, then `design.md` and `measurement.md`, then `tasks.md`, before writing code.
3. Work through `tasks.md` in order and tick each task in the pull request that completes it.
4. If the build shows that a spec is wrong, change the spec in the same pull request.

Rules:

- All changes reach `main` through a pull request with passing checks (`npm run check`, `npm run test:checks` and `npm test`). A pull request that changes `site/` names its spec in the description.
- `site/` is plain HTML, CSS and JavaScript with no build step.
- The look follows the approved Spice counter design. Changes to colours, fonts, logo or layout need Shaillesh's or Heema's approval.
- Never send a visitor's name, phone number or society to analytics.
- Public claims (numbers of societies, reviews, lab tests, cities served) must be true and confirmed by the team before they go on the page.
- This repository is public. No secrets, customer data or private business notes.
- `legacy-site/` is reference only. Do not edit or publish it.
