# 002 Hosting and domain: requirements

## Goal

Anyone who types ookhalmusal.com sees the landing page, and an approved change on GitHub goes live by itself.

## Requirements

- **R1** `https://ookhalmusal.com` shows the site, and `www` leads to the same address.
- **R2** The connection is always secure (HTTPS).
- **R3** A change merged to `main` goes live without manual copying.
- **R4** Nothing goes live unless the checks, tests and launch check pass.
- **R5** Nothing goes live before Shaillesh says so.
- **R6** Email on the domain keeps working.
- **R7** Only `site/` is published.

## Where things stand (checked 25 December 2026)

- The domain works: it is registered at Hostinger until 20 November 2027, and both names answer over HTTPS.
- An empty website has been created for it on an existing Hostinger plan, so it shows "403 Forbidden" until the first upload.
- Mail records point to Hostinger.
- The three earlier deploy runs failed because the FTP login was never added to GitHub.

## Open questions

- Does anyone use email on the domain yet?
