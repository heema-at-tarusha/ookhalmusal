# 001 Landing page: design

## Approach

One static page in `site/`: `index.html`, one stylesheet, three small scripts and separate photo files. No framework and no build step.

- `config.js` holds the public settings.
- `order.js` keeps the basket in memory and builds the WhatsApp message.
- `analytics.js` is covered by spec 003.

## Decisions

| Decision | Why | Not chosen |
| --- | --- | --- |
| Plain HTML | One page, loads fast, runs on any host | Next.js now. The ordering app can bring it in later. |
| Photos as files | The browser can cache them and load them as the visitor scrolls | Photos embedded in the page, as in the design file (1.5 MB of HTML) |
| Orders through WhatsApp | No server and no stored customer data | A form with a database |
| Start from the approved design | The November site has different branding, a placeholder phone number, and reviews and visit counts that need confirming | Restyling the November site |

## Privacy and security

The page stores nothing. Name, phone and society go only into the WhatsApp message that the visitor sends.
