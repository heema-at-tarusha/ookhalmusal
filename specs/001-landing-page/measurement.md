# 001 Landing page: measurement

## Before release

| Check | Covers | How |
| --- | --- | --- |
| Heading, photos and screen fit on phone and desktop | R1, R7 | `npm test` |
| Missing details are asked for | R4 | `npm test` |
| WhatsApp message has each spice with its packs and grind | R2, R3, R5 | `npm test` |
| No number set means preview only | R6 | `npm test` |
| Wording and claims read by Shaillesh or Heema | R8 | By hand |

## After release

| Measure | Where we read it | Target |
| --- | --- | --- |
| Visitors who add a spice | Analytics, `add_to_cart` | Set after two weeks of data |
| Visitors who open WhatsApp with an order | Analytics, `generate_lead` | Set after two weeks of data |
| Orders received | WhatsApp | Compare with `generate_lead` |
