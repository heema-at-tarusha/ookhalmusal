# 002 Hosting and domain: measurement

## Before release

| Check | Covers | How |
| --- | --- | --- |
| Settings filled in and draft line removed | R4, R5 | `npm run check:launch` |
| Tests pass on the version being published | R4 | `deploy.yml` |

## After release

| Measure | Where we read it | Target |
| --- | --- | --- |
| `https://ookhalmusal.com` shows the landing page | Browser, on mobile data | Yes |
| `http://` and `www` lead to it | Browser | Yes |
| A test email to the domain arrives | Mailbox | Yes |
| `/admin.html` and `/specs/` are not found | Browser | 404 |
| Merge to live | GitHub Actions | Under 10 minutes |
