# Specs

Each feature has a folder with four files, written in this order:

| File | Question it answers |
| --- | --- |
| `requirements.md` | What must be true for the visitor and the business? |
| `design.md` | How will we build it, and what did we decide against? |
| `measurement.md` | How will we know that it works? |
| `tasks.md` | What are the steps, and who does each one? |

| Spec | Status |
| --- | --- |
| [001 Landing page](001-landing-page/requirements.md) | Built, waiting for final wording |
| [002 Hosting and domain](002-hosting-and-domain/requirements.md) | Ready to launch, waiting for the first upload |
| [003 Analytics](003-analytics/requirements.md) | ID set, waiting for the check after launch |
| [004 Release checks](004-release-checks/requirements.md) | In use |

To start a new one, copy `_template/` to the next number. `npm run check` fails if one of the four files is missing, or if a requirement has no task or measurement.
