# 004 Release checks: requirements

## Goal

Nothing broken, unplanned or unsafe reaches `main`, and nothing reaches ookhalmusal.com without passing the same checks again.

## Requirements

Before a change reaches `main`:

- **R1** Every spec is complete, and each of its requirements has a task or a measurement.
- **R2** A pull request that changes the site names the spec it follows.
- **R3** The page is valid HTML, its links work, and it stays light: 2 MB in total, 300 KB for each image.
- **R4** The page works on phone and desktop sizes, without script errors.
- **R5** The page passes automatic accessibility checks (WCAG 2.1 AA).
- **R6** No password or key is in the repository.
- **R7** GitHub blocks merging while any of these fail.

Before and after a change goes live:

- **R8** The checks above run again on the exact version being published, and the launch check passes.
- **R9** After publishing, the live site is compared with that version. A mismatch shows as a failed run.
- **R10** A bad release can be undone from GitHub.
- **R11** Each check is itself tested, so that a check that stops working is noticed.
- **R12** Someone who has visited before gets the new styling, code and photos together with the new page.

## Out of scope

Checking wording and claims, which a person must do, and watching the site between releases.
