# 002 Hosting and domain: design

## Approach (recommended, waiting for a decision)

Host on Hostinger, where the domain already is.

```
pull request -> checks -> merge to main -> launch check and tests -> encrypted FTP -> Hostinger public_html -> ookhalmusal.com
```

`.github/workflows/deploy.yml` does the upload. It stays off until the repository variable `DEPLOY_ENABLED` is `true`.

## Setup

In Hostinger (hPanel):

1. Add a web hosting plan if there is none, and add ookhalmusal.com to it as a website. This replaces the parked page.
2. Back up anything already in `public_html`.
3. Turn on the SSL certificate and Force HTTPS.
4. Create an FTP account. Note its host, username, password and starting folder.
5. Leave the MX and TXT records alone. They carry email.

In GitHub, signed in as the repository owner, under Settings, Secrets and variables, Actions:

1. Add the secrets `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`. Never send these in a chat or commit them.
2. If the FTP account starts inside `public_html`, add the variable `FTP_SERVER_DIR` with the value `./`.
3. At launch, add the variable `DEPLOY_ENABLED` with the value `true`.

To protect `main`, the owner also adds a ruleset that requires a pull request and the check "Specs, links and browser tests".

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

FTP details live only in GitHub Actions secrets. The upload action is pinned to an exact version, because it receives the password.
