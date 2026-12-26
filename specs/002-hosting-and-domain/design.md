# 002 Hosting and domain: design

## Approach (Hostinger chosen by Shaillesh, 25 December 2026)

Host on Hostinger, where the domain already is.

```
pull request -> checks -> merge to main -> launch check and tests -> encrypted FTP -> Hostinger public_html -> ookhalmusal.com
```

`.github/workflows/deploy.yml` does the upload. It stays off until the repository variable `DEPLOY_ENABLED` is `true`.

## Setup

In Hostinger, signed in as the account owner. Collaborators cannot create the website, but can do the FTP step if the hosting plan is shared with them.

1. Use the hosting plan that is already there. It allows more than one website.
2. Under Websites, choose Add website, I need a new site, PHP/HTML website. Enter `ookhalmusal.com` and choose Start empty. This replaces the parked page.
3. On the website's dashboard, turn on SSL and Force HTTPS.
4. Under FTP Access, FTP Accounts, create a new account for GitHub, limited to this site's `public_html`. Do not use the main account, which can reach every site on the plan.
5. Leave the MX and TXT records alone. They carry email.

`site/.htaccess` sends `www` to the main address. Hostinger does not do this by itself.

In GitHub, under Settings, Secrets and variables, Actions:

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

The site is plain files, so moving hosts later means changing `deploy.yml`, `deploy.mjs` and the DNS records, not the page.

## Privacy and security

FTP details live only in GitHub Actions secrets. The upload uses encrypted FTP (FTPS). Hostinger accepts it. The connection is encrypted, but the server's certificate is not checked, because we reach the server by its IP address.

`scripts/deploy.mjs` does the upload with the `basic-ftp` library, pinned to an exact version because it receives the password. We first used the ready-made FTP-Deploy-Action. On a first upload it asks the server for a record file that does not exist yet, and its older copy of the library then drops the connection. We saw the same failure on a local test server, where the script works.

On 25 and 26 December 2026, something copied the whole repository into `public_html` after each push, which left no page at the main address. The `.htaccess` in the top folder of the repository is a safety net for that. It serves `site/` and answers "not found" for everything else. A copied push goes live without the checks, so the copying still has to be turned off (T11).

The script uploads and replaces files, and never deletes any. After removing a file from `site/`, also delete it in Hostinger's File Manager.
