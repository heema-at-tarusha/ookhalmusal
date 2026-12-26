# 004 Release checks: measurement

## Before release

| Check | Covers | How |
| --- | --- | --- |
| Each check fails on a deliberately broken copy | R1, R2, R3, R6, R8, R9, R11, R12 | `npm run test:checks` |
| Browser and accessibility tests pass | R4, R5 | `npm test` |
| A pull request with a failing check cannot be merged | R7 | By hand, once the ruleset is on |

## After release

| Measure | Where we read it | Target |
| --- | --- | --- |
| Releases where the live check fails | GitHub Actions | None |
| Time from pull request to check result | GitHub Actions | Under 5 minutes |
