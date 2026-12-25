# 002 Hosting and domain: design

## Approach (Hostinger chosen by Shaillesh, 25 December 2026)

Host on Hostinger, where the domain already is.

```
pull request -> checks -> merge to main -> launch check and tests -> encrypted FTP -> Hostinger public_html -> ookhalmusal.com
```

`.github/workflows/deploy.yml` does the upload. It stays off until the repository variable `DEPLOY_ENABLED` is `true`.

## Setup

In Hostinger, signed in as the account owner. Collaborators cannot create the website.

1. Use the hosting plan that is already there. It allows more than one website.
2. Under Websites, choose Add website, I need a new site, PHP/HTML website. Enter `ookhalmusal.com` and choose Start empty. This replaces the parked page.
3. On the website's dashboard, turn on SSL and Force HTTPS.
4. Under Files, FTP Accounts, create a new account for GitHub, limited to this site's `public_html`. Do not use the main account, which can reach every site on the plan.
5. Leave the MX and TXT records alone. They carry email.

`site/.htaccess` sends `www` to the main address. Hostinger does not do this by itself.

In GitHub, signed in as the repository owner, under Settings, Secrets and variables, Actions:

1. Add the secrets `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`. Never send these in a chat or commit them.
2. Add the variable `FTP_SERVER_DIR` with the value `./`, because the new account starts inside `public_html`.
3. At launch, add the variable `DEPLOY_ENABLED` with the value `true`.

To protect `main`, follow [spec 004](../004-release-checks/design.md).

## Decisions

| Option | For | Against |
| --- | --- | --- |
| **Hostinger, uploaded by GitHub Actions** | Domain, email and site in one account. No nameserver change. Tests run before every upload. | Needs a paid hosting plan |
| Hostinger's own Git connection | Simple to set up | Publishes every push to `main` without waiting for the tests |
| Cloudflare Pages | Free, with a preview link for each change | The bare domain needs its nameservers moved to Cloudflare, with the email records copied first |
| AWS | Suits the later ordering app | More to set up and run for a single page |
| GitHub Pages | Free | GitHub's rules do not allow it for running an online business |

The site is plain files, so moving hosts later means changing `deploy.yml` and the DNS records, not the page.

## Privacy and security

FTP details live only in GitHub Actions secrets. The upload uses encrypted FTP (FTPS). Hostinger's guide does not mention FTPS, so the first run must confirm it. If it is refused, switch to SFTP rather than plain FTP. The upload action is pinned to an exact version, because it receives the password.
