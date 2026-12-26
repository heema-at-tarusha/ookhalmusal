# 004 Release checks: design

## Approach

```
pull request -> Validate + Browser tests -> merge to main
main         -> Validate + Browser tests -> launch check -> upload -> live check
```

| Check | Command | What it covers |
| --- | --- | --- |
| Specs, links, weight, fingerprints, settings, secrets, HTML | `npm run check` | R1, R3, R6, R12 |
| Tests of the checks | `npm run test:checks` | R11 |
| Pull request names its spec | `npm run check:pr` | R2 |
| Browser and accessibility tests | `npm test` | R4, R5 |
| Ready for the public | `npm run check:launch` | R8 |
| Live site matches | `npm run check:live` | R9 |

`ci.yml` runs on pull requests. `deploy.yml` runs the same jobs on `main`, then publishes if `DEPLOY_ENABLED` is `true`.

## Protecting main

The rule that blocks merging is a repository setting, so only the repository owner can add it:

1. Open Settings, Rules, Rulesets, New ruleset, Import a ruleset.
2. Choose `.github/rulesets/main.json` from this repository, then Create.

It requires a pull request and the checks "Validate" and "Browser tests", and blocks deleting `main` or rewriting its history. It does not require an approval from a second person. To add that, set required approvals to 1.

## Files that browsers keep

Hostinger tells browsers to keep styling, code and photos for seven days, but not the page. After the release of 26 December 2026, returning visitors got the new page with the old styling and order code. Each link in the page now carries a fingerprint of its file, such as `site.css?v=1a2b3c4d`, so a changed file has a new address. Run `npm run stamp` after changing anything in `site/assets/`. `npm run check` fails if a fingerprint is out of date.

## Undoing a release

Open the merged pull request on GitHub, choose Revert, and merge the new pull request. The previous version is then checked and published.

## Decisions

| Decision | Why | Not chosen |
| --- | --- | --- |
| Same jobs for pull requests and for publishing | The published version is always the tested version | Trusting the earlier run |
| Name the spec in the pull request | A typing fix should not need a spec edit | Requiring a spec change every time |
| No second approval yet | One person merges today, and GitHub does not count approval of your own pull request | Requiring one approval |

## Privacy and security

Workflows have read access only. The secret check looks for common formats and can miss others, so GitHub's own secret scanning should stay on.
