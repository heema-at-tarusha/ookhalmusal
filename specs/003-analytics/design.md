# 003 Analytics: design

## Approach

`site/assets/js/analytics.js` loads Google's tag when `gaMeasurementId` is set in `config.js`. Other scripts call `track(event, details)`.

| Event | When | Details sent |
| --- | --- | --- |
| `page_view` | The page opens (automatic) | Google's defaults |
| `add_to_cart` | A pack is added | Spice name, quantity 1 |
| `generate_lead` | WhatsApp opens with an order | Spice names and quantities |

## Setup

1. In Google Analytics, open Admin, then Create, then Property. Use India time and rupees.
2. Add a web data stream for `https://ookhalmusal.com`.
3. Copy the measurement ID, which starts with `G-`, into `config.js`.
4. After launch, mark `generate_lead` as a key event.

## Decisions

| Decision | Why | Not chosen |
| --- | --- | --- |
| Google's tag directly | Two events do not need more | Tag Manager, which lets code change outside review |
| `generate_lead`, not `purchase` | Opening WhatsApp is not a paid order | Counting it as a sale |

## Privacy and security

Google signals and ad personalisation are off. A test fails if a name, phone number or society reaches an event.
