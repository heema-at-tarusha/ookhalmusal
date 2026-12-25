# 002 Hosting and domain: tasks

- [x] **T1** Check the domain, its DNS and why earlier deploys failed
- [x] **T2** Deploy workflow that tests first and stays off until launch (R3, R4, R5, R7)
- [x] **T3** Choose the host: Hostinger, 25 December 2026
- [ ] **T4** Set up hosting, SSL and the FTP account in Hostinger (R1, R2). Owner: Heema, as Hostinger account owner
- [ ] **T5** Add the FTP secrets and protect `main` in GitHub (R3). Owner: Heema, as repository owner
- [ ] **T6** Remove the `noindex` draft line from `site/index.html`, once Shaillesh approves the launch (R5)
- [ ] **T7** Set `DEPLOY_ENABLED`, deploy, and run the checks in `measurement.md` (R1 to R6)
- [ ] **T8** Redirect `www` to the bare domain if the host does not do it already (R1)
