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
| [001 Landing page](001-landing-page/requirements.md) | Built, waiting for the order number |
| [002 Hosting and domain](002-hosting-and-domain/requirements.md) | Hostinger chosen, waiting for the account setup |
| [003 Analytics](003-analytics/requirements.md) | Built, waiting for the measurement ID |

To start a new one, copy `_template/` to the next number. `npm run check` fails if a folder is missing one of the four files.
