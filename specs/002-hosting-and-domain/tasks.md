# 002 Hosting and domain: tasks

- [x] **T1** Check the domain, its DNS and why earlier deploys failed
- [x] **T2** Deploy workflow that tests first and stays off until launch (R3, R4, R5, R7)
- [x] **T3** Choose the host: Hostinger, 25 December 2026
- [ ] **T4** Set up hosting, SSL and the FTP account in Hostinger (R1, R2). Owner: Heema, as Hostinger account owner
- [x] **T5** Add the FTP secrets and protect `main` in GitHub (R3)
- [x] **T6** Remove the `noindex` draft line from `site/index.html` (R5). Merging this change is the launch approval
- [ ] **T7** Set `DEPLOY_ENABLED`, deploy, and run the checks in `measurement.md` (R1 to R6)
- [x] **T8** Redirect `www` to the main address with `site/.htaccess` (R1)
- [x] **T9** Replace the upload action, which lost its connection to Hostinger, with `scripts/deploy.mjs` (R3, R7)
- [x] **T10** Keep the site up, and the rest of the repository closed, if the whole repository is copied to the server (R1, R7)
- [ ] **T11** Find and turn off what copies the whole repository to `public_html` after each push (R4, R5, R7). Owner: Heema
